/* ========== 共用模板 ========== */
/* 球球遠征：球自動彈跳揮武器打怪，過關開寶箱換裝，四職業各三招，六個時代 */
const BKEY='puzzlebox.ball';
const BTIER=[['木','#a08a6c'],['銅','#d08a4a'],['銀','#c9d4e0'],['金','#ffd166'],['翠','#8ac926'],['藍晶','#4cc9f0'],['紫晶','#b388ff'],['紅玉','#ff6f61'],['星光','#fff3b0'],['天穹','#ff9fd2']];
const BSLOT=['武器','護甲','護符'];
const BCLS=[
  {k:'劍士',f:'#ff9f5a',need:0,sk:[['旋風',8,'揮劍範圍變大、轉更快'],['怒吼',12,'攻擊力 ×1.6'],['劍氣',9,'向八方射出劍氣']]},
  {k:'射手',f:'#8ac926',need:10,sk:[['箭雨',10,'所有敵人受到傷害'],['連射',12,'射速 ×3'],['散射',7,'扇形穿透箭']]},
  {k:'刺客',f:'#b388ff',need:20,sk:[['分身',14,'多一顆球一起打'],['毒霧',10,'留下毒霧持續傷害'],['隱身',12,'無敵而且必定暴擊']]},
  {k:'法師',f:'#4cc9f0',need:30,sk:[['爆裂',9,'大範圍爆炸'],['引力',12,'把敵人吸到一起'],['法球',12,'三顆法球環繞']]}];
const BERA=[['石器','#2a2216','#3a3020','#c9a46a'],['青銅','#14261f','#1f3a2e','#d08a4a'],['鐵甲','#141c2c','#20304a','#9fb4d0'],['城堡','#1e1430','#2e2048','#b388ff'],['蒸汽','#2a1a12','#40281a','#f8961e'],['星際','#0a0e2a','#161c48','#4cc9f0']];
const bLoad=()=>{let s=null;try{s=JSON.parse(localStorage.getItem(BKEY))}catch(e){}if(!s||typeof s!=='object')s={};
  return Object.assign({gold:0,cls:0,auto:true,max:0,up:[0,0,0],gear:[{t:0,p:4},{t:0,p:22},null],cx:[0,0,0,0]},s)};
/* 原作的職業等級：用某個職業過關就累積經驗，每 2 關升 1 級，攻擊、生命各 +5%（最多 10 級） */
const bClv=(s,i)=>Math.min(10,Math.floor(((s.cx||[])[i]|0)/2));
const bSave=s=>{try{localStorage.setItem(BKEY,JSON.stringify(s))}catch(e){}};
const bItemP=(sl,t,r)=>Math.round([4,22,3][sl]*Math.pow(1.42,t)*(0.85+r*0.3));
const bStat=s=>{const g=s.gear;let atk=g[0]?g[0].p:2,hp=g[1]?g[1].p:15;if(g[2]){atk+=g[2].p*0.5;hp+=g[2].p*2}
  const cl=1+.05*bClv(s,s.cls|0);return{atk:Math.round(atk*(1+0.12*s.up[0])*cl),hp:Math.round(hp*(1+0.12*s.up[1])*cl)}};
const bScore=(sl,it)=>it?(sl===0?it.p*5:sl===1?it.p:it.p*4.5):0;
const bCost=lv=>Math.round(20*Math.pow(1.38,lv));
const ballx={id:'ballx',cat:'act',name:'球球遠征',color:'#ff9f5a',chap:BERA.map(e=>e[0]+'時代'),
  desc:'你的球會自己在場上彈來彈去，揮武器打倒一波波敵人。點場地可以讓球衝過去，下方三個技能可以自己按或交給「自動」。過關開寶箱換更好的裝備（偶爾出現可以多敲幾下的幸運寶箱），用金幣升級，慢慢解鎖射手、刺客、法師；同一職業打越多關，職業等級越高。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><circle cx="36" cy="40" r="12" fill="#ff9f5a"/><path d="M44 32L60 16" stroke="#c9d4e0" stroke-width="5" stroke-linecap="round"/><circle cx="18" cy="20" r="6" fill="#ff6f61"/><circle cx="58" cy="56" r="6" fill="#ff6f61"/><circle cx="16" cy="58" r="5" fill="#ff6f61"/>',
  start(n,el,ui){const XA={},fc=FREE.run('ballx'),S=bLoad();if(fc)n=fc.st;
    let nB,ch,k,boss,era,eh,ea,nW,MEC,W=[];
    const setup=()=>{nB=n<60?n:59+(n-59)*.12;ch=Math.min(5,Math.floor(n/10));k=n%10;boss=k===9;era=BERA[Math.floor(n/10)%BERA.length];
    eh=5*Math.pow(1.079,nB);ea=1.5*Math.pow(1.066,nB)*(fc&&n<5?.75:1);nW=boss?3:3+Math.floor(k/3)+Math.floor(ch/2);if(fc)nW=Math.min(4,nW);W=[];
    for(let w=0;w<nW;w++){const c=Math.min(14,3+Math.floor(k/2)+ch+w),L=[];
      for(let i=0;i<c;i++){const ranged=ch>=1&&Math.random()<0.12+ch*0.04,big=Math.random()<0.08+nB*0.004;
        L.push({hp:eh*(big?3:1)*(ranged?0.7:1),atk:ea*(big?1.6:1),sp:(big?34:44+Math.random()*16)+ch*2,r:big?17:11,ranged})}
      if(boss&&w===nW-1)L.push({hp:eh*28,atk:ea*2.2,sp:30,r:30,boss:true,ranged:false});W.push(L)}
    /* v21 企劃②：場地機關（第 2 章起）：恢復聖泉＋加速彈簧（撞到觸發全場斬擊） */
    MEC=n>=10?{fx:110,fy:440,sx:300,sy:200,scd:0}:null};setup();
    if(BCLS[S.cls].need>S.max)S.cls=0;
    const X0=12,Y0=96,X1=388,Y1=556;
    let phase='prep',st,hp,mhp,balls,E=[],P=[],F=[],Z=[],wave=0,banner=0,gold=0,cd=0,sk=[0,0,0],buf={},chest=null,taps=0,loot=null,ang=0,flash=0;
    const skOk=i=>S.max>=BCLS[S.cls].need+[0,3,8][i];
    /* 遠征：打贏不會馬上結束，問要繼續深入還是帶著金幣回家；倒下只留一半 */
    let won=fc?fc.won|0:0,keep=fc&&fc.hp||0;if(fc)gold=fc.g|0;const AR=[[30,410,340,66],[30,490,340,60]];
    const askD=c=>{const nx=(k+1)%10;D.rr(c,20,196,360,372,20,'#0a1222f0');D.tx(c,`連贏 ${won} 場`,200,234,24,'#ffe27a');D.tx(c,`袋子裡有 ${gold} 金幣`,200,272,18,'#fff');D.tx(c,`血量剩 ${Math.ceil(keep)}／${mhp}，出發前會回四成`,200,304,14,'#bcd0ee');D.tx(c,nx===9?'下一場是魔王，打贏就到下一個時代':nx===0?`下一場進入${BERA[Math.floor((n+1)/10)%BERA.length][0]}時代`:`再贏 ${9-nx} 場就遇到魔王`,200,332,14,'#ffb98a');D.tx(c,`下一場金幣 ×${(1+won*.1).toFixed(1)}，倒下會掉一半`,200,360,14,'#9be7a0');SP.btn(c,...AR[0],'繼續深入','#ff9f5a');SP.btn(c,...AR[1],`帶 ${gold} 金幣回家`,'#ffd166')};
    const saveR=nn=>{const s=FREE.of('ballx');s.run=nn?{__v:Date.now(),st:nn,g:gold,won,hp:keep}:{__v:Date.now()};FREE.sv()};
    const fight=()=>{st=bStat(S);mhp=st.hp;hp=keep?Math.min(mhp,keep+mhp*.4):mhp;wave=0;E=[];P=[];buf={};sk=[0,0,0];phase='fight';const a=Math.random()*6.28;
      balls=[{x:200,y:330,vx:Math.cos(a),vy:Math.sin(a),dash:0}];bSave(S);next()};
    const next=()=>{banner=1.2;const L=W[wave];L.forEach((o,i)=>{const side=i%4,t=Math.random();
      const x=side===0?X0+t*(X1-X0):side===1?X1:side===2?X0+t*(X1-X0):X0,y=side===0?Y0:side===1?Y0+t*(Y1-Y0):side===2?Y1:Y0+t*(Y1-Y0);
      E.push({...o,x,y,mhp:o.hp,cd:1,hc:0,sh:1.5+Math.random()})})};
    const atk=()=>st.atk*(buf.rage>0?1.6:1);
    const hurt=(e,d,col)=>{if(e.hp<=0)return;let cr=false;if(S.cls===2&&(buf.ghost>0||Math.random()<0.3)){d*=2;cr=true}
      e.hp-=d;F.push({t:Math.round(d)+(cr?'!':''),x:e.x,y:e.y-e.r,l:0.6,c:cr?'#ffd166':col||'#fff'});
      if(e.hp<=0){const g=Math.round((1+n*0.3)*(e.boss?12:e.r>14?3:1)*(1+won*.1));gold+=g;Z.push({x:e.x,y:e.y,l:0.35,r:e.r});beep(520+Math.random()*200,0.04,'sine',0.03)}};
    const near=(x,y)=>{let b=null,bd=1e9;E.forEach(e=>{const d=hyp(e.x-x,e.y-y);if(e.hp>0&&d<bd){bd=d;b=e}});return b};
    const shoot=(b,tx,ty,o)=>{const d=hyp(tx-b.x,ty-b.y)||1,v=o.v||420;P.push({x:b.x,y:b.y,vx:(tx-b.x)/d*v,vy:(ty-b.y)/d*v,l:1.6,hit:new Set(),...o})};
    const segHit=(b,R,a,dmg)=>{const ex=b.x+Math.cos(a)*R,ey=b.y+Math.sin(a)*R;
      E.forEach(e=>{if(e.hp<=0||e.hc>0)return;const t=clamp(((e.x-b.x)*(ex-b.x)+(e.y-b.y)*(ey-b.y))/(R*R),0,1),px=b.x+(ex-b.x)*t,py=b.y+(ey-b.y)*t;
        if(hyp(e.x-px,e.y-py)<e.r+5){e.hc=0.3;hurt(e,dmg);const d=hyp(e.x-b.x,e.y-b.y)||1;e.x+=(e.x-b.x)/d*8;e.y+=(e.y-b.y)/d*8}})};
    const cast=i=>{if(sk[i]>0||!skOk(i)||!E.length||phase!=='fight')return;const C=BCLS[S.cls];sk[i]=C.sk[i][1];const b=balls[0],t=near(b.x,b.y);beep(700+i*150,0.15,'square',0.04);flash=0.25;
      const key=S.cls*3+i;
      if(key===0)buf.whirl=3;else if(key===1)buf.rage=5;else if(key===2)for(let j=0;j<8;j++){const a=j*Math.PI/4;shoot(b,b.x+Math.cos(a),b.y+Math.sin(a),{d:atk()*2,pierce:1,c:'#ffd166',v:360})}
      else if(key===3)E.forEach(e=>hurt(e,atk()*2.5,'#8ac926'));else if(key===4)buf.rapid=4;
      else if(key===5&&t){const a0=Math.atan2(t.y-b.y,t.x-b.x);for(let j=-3;j<=3;j++){const a=a0+j*0.18;shoot(b,b.x+Math.cos(a),b.y+Math.sin(a),{d:atk()*1.5,pierce:1,c:'#8ac926'})}}
      else if(key===6){buf.clone=6;const a=Math.random()*6.28;balls[1]={x:b.x,y:b.y,vx:Math.cos(a),vy:Math.sin(a),dash:0}}
      else if(key===7)Z.push({x:b.x,y:b.y,r:75,l:5,poison:1});else if(key===8)buf.ghost=3;
      else if(key===9&&t){E.forEach(e=>{if(hyp(e.x-t.x,e.y-t.y)<100)hurt(e,atk()*4,'#4cc9f0')});Z.push({x:t.x,y:t.y,l:0.4,r:100})}
      else if(key===10&&t)Z.push({x:t.x,y:t.y,r:150,l:4,well:1});else if(key===11)buf.orbs=6};
    const H={
      down(x,y){
        if(phase==='prep'){
          for(let i=0;i<4;i++)if(inR(x,y,[16+i*93,350,86,62])){if(S.max>=BCLS[i].need){S.cls=i;bSave(S);beep(600,0.06)}else beep(200,0.08)}
          for(let i=0;i<3;i++)if(inR(x,y,[16+i*126,446,116,62])){const c=bCost(S.up[i]);if(S.gold>=c){S.gold-=c;S.up[i]++;bSave(S);beep(900,0.1)}else beep(200,0.08)}
          if(inR(x,y,[50,540,300,62]))fight();return}
        if(phase==='chest'){if(taps>0){taps--;if(Math.random()<(chest.lucky?.55:.4)&&chest.t<9){chest.t++;flash=0.4;beep(1000+chest.t*60,0.12)}else beep(400,0.06);
            if(!taps){const r=Math.random();chest.p=bItemP(chest.s,chest.t,r);loot=chest;phase='loot'}}return}
        if(phase==='ask'){if(inR(x,y,AR[0])){n++;setup();fight();beep(700,.1)}else if(inR(x,y,AR[1])){phase='end';S.gold+=gold;bSave(S);saveR(0);fc.sc=[won,gold,n+1,1];A.end(ui,true,won>=8?3:won>=4?2:1,`連贏 ${won} 場・帶回 ${gold} 金幣`)}return}
        if(phase==='loot'){const ok=inR(x,y,[30,470,160,60]),sell=inR(x,y,[210,470,160,60]);if(!ok&&!sell)return;
          const v=Math.round(bItemP(loot.s,loot.t,0.5)*1.5+5);if(ok)S.gear[loot.s]={t:loot.t,p:loot.p};else gold+=v;
          S.max=Math.max(S.max,n+1);if(fc){bSave(S);won++;keep=Math.max(1,hp);phase='ask';saveR(n+1);return}S.gold+=gold;bSave(S);phase='end';
          A.end(ui,true,lvStars(hp/mhp,0.6,0.3),`${ok?'換上':'賣掉'}${BTIER[loot.t][0]}${BSLOT[loot.s]}・帶回 ${gold} 金幣`);return}
        if(phase!=='fight')return;
        if(y>566){for(let i=0;i<3;i++)if(hyp(x-(60+i*92),y-604)<32)cast(i);if(inR(x,y,[310,580,80,48])){S.auto=!S.auto;bSave(S);beep(500,0.05)}return}
        const b=balls[0],d=hyp(x-b.x,y-b.y)||1;b.vx=(x-b.x)/d;b.vy=(y-b.y)/d;b.dash=0.35;beep(300,0.04)},
      update(dt){
        flash=Math.max(0,flash-dt);F=F.filter(f=>(f.l-=dt)>0);
        if(phase!=='fight'){Z=Z.filter(z=>(z.l-=dt)>0);return}
        banner=Math.max(0,banner-dt);for(const q in buf)buf[q]-=dt;for(let i=0;i<3;i++)sk[i]=Math.max(0,sk[i]-dt);
        if(S.auto)for(let i=0;i<3;i++)if(!sk[i]&&E.length)cast(i);
        if(buf.clone<=0&&balls[1])balls.length=1;
        if(MEC){const b=balls[0];MEC.scd=Math.max(0,MEC.scd-dt);if(hyp(b.x-MEC.fx,b.y-MEC.fy)<34&&hp<mhp)hp=Math.min(mhp,hp+mhp*.06*dt);
          if(!MEC.scd&&hyp(b.x-MEC.sx,b.y-MEC.sy)<26){MEC.scd=6;b.dash=.5;flash=.3;E.forEach(e=>hurt(e,atk()*1.8,'#ffd166'));PX.ring(MEC.sx,MEC.sy,'#ffd166',120);F.push({t:'全場斬擊！',x:200,y:300,l:.9,c:'#ffd166'});beep(980,.2,'square',.05)}}
        const spd=S.cls===2?185:155;ang+=dt*(S.cls===2?9:6)*(buf.whirl>0?2:1);
        balls.forEach((b,bi)=>{b.dash=Math.max(0,b.dash-dt);const v=spd*(b.dash?2.4:1);b.x+=b.vx*v*dt;b.y+=b.vy*v*dt;
          if(b.x<X0+16){b.x=X0+16;b.vx=Math.abs(b.vx)}if(b.x>X1-16){b.x=X1-16;b.vx=-Math.abs(b.vx)}
          if(b.y<Y0+16){b.y=Y0+16;b.vy=Math.abs(b.vy)}if(b.y>Y1-16){b.y=Y1-16;b.vy=-Math.abs(b.vy)}
          if(S.cls===0){const R=buf.whirl>0?62:40;segHit(b,R,ang,atk())}
          else if(S.cls===2){[0,Math.PI].forEach(o=>segHit(b,30,ang+o,atk()*0.7))}
          if(buf.orbs>0)for(let j=0;j<3;j++){const a=ang*0.8+j*2.09,ox=b.x+Math.cos(a)*52,oy=b.y+Math.sin(a)*52;E.forEach(e=>{if(e.hp>0&&e.hc<=0&&hyp(e.x-ox,e.y-oy)<e.r+9){e.hc=0.3;hurt(e,atk()*0.9,'#4cc9f0')}})}
          if(bi===0&&(S.cls===1||S.cls===3)&&(cd-=dt)<=0){const t=near(b.x,b.y);if(t){cd=S.cls===1?(buf.rapid>0?0.28:0.85):1;
            shoot(b,t.x,t.y,S.cls===1?{d:atk()*1.0,c:"#d9f99d"}:{d:atk()*1.5,aoe:45,c:'#9be7ff',v:280})}}});
        for(const p of P){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt;if(p.foe){const b=balls[0];if(hyp(b.x-p.x,b.y-p.y)<18){p.l=0;if(!(buf.ghost>0)){hp-=p.d;beep(160,0.08)}}continue}
          if(p.x<X0||p.x>X1||p.y<Y0||p.y>Y1)p.l=0;
          for(const e of E){if(p.l<=0||e.hp<=0||p.hit.has(e))continue;if(hyp(e.x-p.x,e.y-p.y)<e.r+5){
            if(p.aoe){E.forEach(o=>{if(hyp(o.x-p.x,o.y-p.y)<p.aoe)hurt(o,p.d,'#9be7ff')});Z.push({x:p.x,y:p.y,l:0.3,r:p.aoe});p.l=0}
            else{hurt(e,p.d);p.hit.add(e);if(!p.pierce)p.l=0}}}}
        P=P.filter(p=>p.l>0);
        for(const z of Z){z.l-=dt;if(z.poison)E.forEach(e=>{if(hyp(e.x-z.x,e.y-z.y)<z.r&&e.hc<=0){e.hc=0.3;hurt(e,atk()*0.5,'#b388ff')}});
          if(z.well)E.forEach(e=>{const d=hyp(z.x-e.x,z.y-e.y);if(d<z.r&&d>4){e.x+=(z.x-e.x)/d*90*dt;e.y+=(z.y-e.y)/d*90*dt;if(e.hc<=0){e.hc=0.4;hurt(e,atk()*0.6,'#4cc9f0')}}})}
        Z=Z.filter(z=>z.l>0);
        for(const e of E){e.hc-=dt;e.cd-=dt;let b=balls[0],bd=hyp(b.x-e.x,b.y-e.y);balls.forEach(o=>{const d=hyp(o.x-e.x,o.y-e.y);if(d<bd){bd=d;b=o}});
          const want=e.ranged?150:0,dir=bd>want?1:-0.5;if(bd>1){e.x+=(b.x-e.x)/bd*e.sp*dir*dt;e.y+=(b.y-e.y)/bd*e.sp*dir*dt}
          e.x=clamp(e.x,X0+e.r,X1-e.r);e.y=clamp(e.y,Y0+e.r,Y1-e.r);
          if(e.ranged&&(e.sh-=dt)<=0){e.sh=2.4;const B=balls[0],d=hyp(B.x-e.x,B.y-e.y)||1;P.push({x:e.x,y:e.y,vx:(B.x-e.x)/d*170,vy:(B.y-e.y)/d*170,l:3,foe:1,d:e.atk,c:'#ff6f61'})}
          if(!e.ranged&&b===balls[0]&&bd<e.r+16&&e.cd<=0){e.cd=0.9;if(!(buf.ghost>0)){hp-=e.atk;F.push({t:'-'+Math.round(e.atk),x:b.x,y:b.y-24,l:0.6,c:'#ff6f61'});beep(150,0.1,'sine',0.05)}}}
        E=E.filter(e=>e.hp>0);
        if(hp<=0){phase='end';if(fc){const h=Math.ceil(gold/2);S.gold+=h;bSave(S);saveR(0);fc.sc=[won,h,n,0];A.end(ui,won>=3,won>=8?3:won>=4?2:1,`連贏 ${won} 場・掉了一半，帶回 ${h} 金幣`,'球球被打倒了');return}S.gold+=gold;bSave(S);A.end(ui,false,0,`保住 ${gold} 金幣。回整備畫面升級攻擊、生命，或重玩前面的關卡拿更好的裝備。`,'球球被打倒了');return}
        if(!E.length){wave++;if(wave<W.length){next();return}
          phase='chest';const lucky=Math.random()<.2;taps=lucky?5:3;const r=Math.random(),base=Math.floor(n/6)+(r<0.25?-1:r>0.85?1:0)+(Math.random()<S.up[2]*0.1?1:0);
          chest={s:Math.floor(Math.random()*3),t:clamp(base+(boss?1:0),0,9),lucky};if(!S.cx)S.cx=[0,0,0,0];S.cx[S.cls]=(S.cx[S.cls]|0)+1;beep(880,0.2);if(lucky)JOY.pop('幸運寶箱！','#ffd166','可以敲 5 下，升級機率更高')}},
      draw(c){
        if(GX12.on()){GX12.ballx(c,A,{x:XA,phase,S,CL:BCLS,TR:BTIER,SLN:BSLOT,n,era:BERA.indexOf(era),eraN:era[0],stat:bStat(S),clv:i=>bClv(S,i),cost:bCost,E,P,Z,F,balls,buf,MEC,ang,flash,hp,mhp,wave,nW:W.length,boss,gold,sk,skOk,banner,chest,taps,better:chest&&bScore(chest.s,chest)>bScore(chest.s,S.gear[chest.s]),sell:chest?Math.round(bItemP(chest.s,chest.t,.5)*1.5+5):0});if(phase==='ask')askD(c);return}
        D.rr(c,0,0,400,640,0,era[1]);
        if(phase==='prep'){bPrep(c,S,n,era,A.t);return}
        D.rr(c,X0,Y0,X1-X0,Y1-Y0,18,era[2]);c.save();c.globalAlpha=0.06;for(let i=0;i<9;i++)D.ln(c,X0+20,Y0+30+i*50,X1-20,Y0+30+i*50,1,'#fff');c.restore();
        if(MEC){c.save();c.globalAlpha=.35+.1*Math.sin(A.t*3);D.ci(c,MEC.fx,MEC.fy,34,'#8ac926');c.restore();D.ci(c,MEC.fx,MEC.fy,10,'#c6f26b');D.tx(c,'聖泉',MEC.fx,MEC.fy+22,11,'#eaffd0');
          const sc=MEC.scd>0;D.ci(c,MEC.sx,MEC.sy,20,sc?'#5a5a6a':'#ffd166');c.lineWidth=3;c.strokeStyle=sc?'#888':'#8a5a14';c.beginPath();for(let k=0;k<4;k++){c.moveTo(MEC.sx-12,MEC.sy-9+k*6);c.lineTo(MEC.sx+12,MEC.sy-6+k*6)}c.stroke();D.tx(c,sc?Math.ceil(MEC.scd)+'':'彈簧',MEC.sx,MEC.sy+30,11,'#fff3b0')}
        Z.forEach(z=>{c.save();c.globalAlpha=z.poison?0.22:z.well?0.18:Math.min(0.5,z.l);D.ci(c,z.x,z.y,z.well?60+Math.sin(A.t*8)*8:z.r,z.poison?'#b388ff':z.well?'#4cc9f0':'#fff3b0');c.restore()});
        E.forEach(e=>{const col=e.boss?'#c1121f':e.ranged?'#ff9fd2':era[3];SP.blob(c,e.x,e.y,e.r,isHex(col)?col:'#c1121f',{kind:e.boss||e.r>14?'goblin':'slime'});
          if(e.boss)D.tx(c,'王',e.x,e.y+e.r*0.4,14,'#fff');if(e.hp<e.mhp)D.bar(c,e.x-e.r,e.y-e.r-8,e.r*2,4,e.hp/e.mhp,'#ff6f61')});
        P.forEach(p=>D.ci(c,p.x,p.y,p.aoe?7:p.foe?5:4,p.c));
        const wc=BTIER[S.gear[0]?S.gear[0].t:0][1],cl=BCLS[S.cls];
        balls.forEach((b,bi)=>{c.save();if(bi||buf.ghost>0)c.globalAlpha=0.5;
          if(S.cls===0){const R=buf.whirl>0?62:40;D.ln(c,b.x,b.y,b.x+Math.cos(ang)*R,b.y+Math.sin(ang)*R,7,wc)}
          if(S.cls===2)[0,Math.PI].forEach(o=>D.ln(c,b.x,b.y,b.x+Math.cos(ang+o)*30,b.y+Math.sin(ang+o)*30,5,wc));
          if(buf.orbs>0)for(let j=0;j<3;j++){const a=ang*0.8+j*2.09;D.ci(c,b.x+Math.cos(a)*52,b.y+Math.sin(a)*52,8,'#9be7ff')}
          D.ci(c,b.x,b.y,17,S.gear[1]?BTIER[S.gear[1].t][1]:'#666');D.ci(c,b.x,b.y,14,cl.f);
          for(let k=0;k<8;k++){const ra=k*Math.PI/4+A.t;c.fillStyle='#e8e0cc';c.beginPath();c.arc(b.x+Math.cos(ra)*15.5,b.y+Math.sin(ra)*15.5,1.3,0,7);c.fill()}
          c.strokeStyle='#181022';c.lineWidth=1.6;c.beginPath();c.arc(b.x,b.y,17,0,7);c.stroke();
          {const fx=b.x+b.vx*5,fy=b.y+b.vy*5;[-1,1].forEach(q=>{c.fillStyle='#fff';c.beginPath();c.ellipse(fx+q*4.5,fy-2,3.4,4,0,0,7);c.fill();c.strokeStyle='#181022';c.lineWidth=1;c.stroke();c.fillStyle='#1a1a2a';c.beginPath();c.arc(fx+q*4.5+b.vx*1.2,fy-1.4+b.vy*1.2,2,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(fx+q*4.5+b.vx*1.2-.8,fy-2.4+b.vy*1.2,.8,0,7);c.fill();
            c.strokeStyle='#181022';c.lineWidth=1.4;c.beginPath();c.moveTo(fx+q*7,fy-7.5);c.lineTo(fx+q*2,fy-6.5);c.stroke()});
            c.fillStyle='#5a1a24';c.beginPath();c.arc(fx,fy+4,2.6,0,Math.PI);c.fill();c.fillStyle='#ff7aa899';c.beginPath();c.ellipse(fx-8,fy+2.5,2,1.2,0,0,7);c.ellipse(fx+8,fy+2.5,2,1.2,0,0,7);c.fill();
            c.fillStyle='#ffffff88';c.beginPath();c.ellipse(b.x-6,b.y-8,4,2.2,-.6,0,7);c.fill()}
          if(S.cls===0||S.cls===2){const R=S.cls===0?(buf.whirl>0?62:40):30;SP.icon(c,'劍',b.x+Math.cos(ang)*R,b.y+Math.sin(ang)*R,18)}
          c.restore()});
        F.forEach(f=>D.tx(c,f.t,f.x,f.y-(0.6-f.l)*40,15,f.c));
        D.tx(c,`第 ${n+1} 關・${era[0]}時代`,20,20,14,'#fff','left');D.tx(c,`金 ${S.gold+gold}`,380,20,14,'#ffd166','right');
        D.tx(c,`第 ${Math.min(wave+1,W.length)} / ${W.length} 波${boss?'・魔王關':''}`,20,44,13,'#8fa6c4','left');
        D.bar(c,20,62,300,14,hp/mhp,'#ff6f61');D.tx(c,`${Math.max(0,Math.ceil(hp))} / ${mhp}`,330,69,12,'#fff','left');
        for(let i=0;i<3;i++){const x=60+i*92,s=cl.sk[i],ok=skOk(i);D.ci(c,x,604,28,ok?(sk[i]?'#2c3f5c':cl.f):'#1a2638');
          if(ok&&sk[i]){c.beginPath();c.moveTo(x,604);c.arc(x,604,28,-Math.PI/2,-Math.PI/2+6.283*(1-sk[i]/s[1]));c.fillStyle=cl.f+'88';c.fill()}
          D.tx(c,ok?s[0]:'未解鎖',x,604,ok?15:11,ok&&!sk[i]?'#1a1a2a':'#cfe0f5')}
        D.rr(c,310,580,80,48,12,S.auto?'#8ac926':'#2c3f5c');D.tx(c,'自動',350,597,14,S.auto?'#1a1a2a':'#cfe0f5');D.tx(c,S.auto?'開':'關',350,615,11,S.auto?'#1a1a2a':'#8fa6c4');
        if(banner>0){c.save();c.globalAlpha=Math.min(1,banner*2);D.tx(c,wave===W.length-1&&boss?'魔王來了！':`第 ${wave+1} 波`,200,300,30,'#fff');c.restore()}
        if(A.t<4&&wave===0&&phase==='fight')D.tx(c,'點場地讓球衝過去',200,530,14,'#ffffffaa');
        if(flash){c.save();c.globalAlpha=flash;D.rr(c,0,0,400,640,0,'#ffffff55');c.restore()}
        if(phase==='ask')askD(c);if(phase==='chest'||phase==='loot'){c.save();c.globalAlpha=0.82;c.fillStyle='#000';c.fillRect(0,0,400,640);c.restore();bChest(c,S,phase,chest,taps,A.t)}
      }};
    const A=arena(el,H);
    return{destroy:A.stop,_H:H,_A:A,_st:()=>({phase,hp,mhp,wave,nW:W.length,gold}),_chest:()=>chest};
  }};
function bItemBox(c,x,y,w,h,sl,it,lab){D.rr(c,x,y,w,h,14,'#172640');D.tx(c,lab||BSLOT[sl],x+w/2,y+16,12,'#8fa6c4');
  if(!it){D.tx(c,'空',x+w/2,y+h/2+6,16,'#4a5f80');return}const [nm,col]=BTIER[it.t];
  D.rr(c,x+w/2-20,y+30,40,30,8,col);D.tx(c,nm,x+w/2,y+45,12,'#1a1a2a');
  D.tx(c,(sl===0?'攻擊 ':sl===1?'生命 ':'攻/命 ')+it.p,x+w/2,y+h-14,13,'#fff')}
function bPrep(c,S,n,era,t){
  const st=bStat(S),cl=BCLS[S.cls];
  D.tx(c,`第 ${n+1} 關・${era[0]}時代${n%10===9?'・魔王關':''}`,20,24,15,'#fff','left');D.tx(c,`金 ${S.gold}`,380,24,15,'#ffd166','right');
  const by=110+Math.sin(t*3)*6,a=t*4;D.ln(c,200,by,200+Math.cos(a)*48,by+Math.sin(a)*48,8,BTIER[S.gear[0]?S.gear[0].t:0][1]);
  D.ci(c,200,by,30,S.gear[1]?BTIER[S.gear[1].t][1]:'#666');D.ci(c,200,by,25,cl.f);D.ci(c,192,by-4,4,'#1a1a2a');D.ci(c,208,by-4,4,'#1a1a2a');
  D.tx(c,`攻擊 ${st.atk}　　生命 ${st.hp}`,200,172,16,'#fff');
  for(let i=0;i<3;i++)bItemBox(c,16+i*126,196,116,110,i,S.gear[i]);
  D.tx(c,'職業',20,334,13,'#8fa6c4','left');
  for(let i=0;i<4;i++){const C=BCLS[i],ok=S.max>=C.need,on=S.cls===i;D.rr(c,16+i*93,350,86,62,12,on?C.f:'#172640');
    D.tx(c,C.k,59+i*93,ok?375:372,16,on?'#1a1a2a':ok?'#fff':'#4a5f80');if(ok)D.tx(c,`職業 Lv${bClv(S,i)+1}`,59+i*93,397,11,on?'#1a1a2a':'#8fa6c4');if(!ok)D.tx(c,`到${BERA[C.need/10][0]}`,59+i*93,394,11,'#4a5f80')}
  D.tx(c,'升級',20,430,13,'#8fa6c4','left');
  ['攻擊','生命','寶箱'].forEach((k,i)=>{const cost=bCost(S.up[i]),ok=S.gold>=cost;D.rr(c,16+i*126,446,116,62,12,ok?'#1f3a2e':'#172640');
    D.tx(c,`${k} Lv ${S.up[i]+1}`,74+i*126,466,14,'#fff');D.tx(c,`金 ${cost}`,74+i*126,490,13,ok?'#ffd166':'#6a7f9f')});
  D.btn(c,50,540,300,62,'出 戰','#ff9f5a');
  D.tx(c,`技能：${cl.sk.map(s=>s[0]).join('、')}`,200,622,12,'#8fa6c4');
}
function bChest(c,S,phase,ch,taps,t){
  const col=BTIER[ch.t][1];
  if(phase==='chest'){D.tx(c,ch.lucky?'幸運寶箱！':'過關寶箱',200,150,24,ch.lucky?'#ffd166':'#fff');const sh=Math.sin(t*20)*(3-taps)*1.5;if(ch.lucky)SP.glow(c,200,290,120,'#ffd166',.35+.15*Math.sin(t*5));
    D.rr(c,130+sh,250,140,100,14,ch.lucky?'#b8862a':'#7a4a2a');D.rr(c,124+sh,236,152,40,12,ch.lucky?'#ffd166':'#9a5f36');D.rr(c,188+sh,262,24,30,6,col);
    D.tx(c,`現在是「${BTIER[ch.t][0]}」級`,200,390,18,col);D.tx(c,`點寶箱敲一敲，還有 ${taps} 下，有機會升級！`,200,424,14,'#cfe0f5');return}
  const cur=S.gear[ch.s],better=bScore(ch.s,ch)>bScore(ch.s,cur);
  D.tx(c,`得到 ${BTIER[ch.t][0]}${BSLOT[ch.s]}！`,200,150,24,col);
  bItemBox(c,40,220,140,130,ch.s,cur,'目前');bItemBox(c,220,220,140,130,ch.s,ch,'新的');
  D.tx(c,better?'▲ 更強':'▼ 比較弱',290,374,15,better?'#8ac926':'#ff6f61');
  D.btn(c,30,470,160,60,'裝備',better?'#8ac926':'#4a5f80');D.btn(c,210,470,160,60,`賣掉 金${Math.round(bItemP(ch.s,ch.t,0.5)*1.5+5)}`,'#ffd166');
}
const GAMES=[light,blocks,water,knot,match3,merge,parking,stroke,sudoku,pipes,sokoban,mines,numlink,tiles,screws,busjam,hexsort,crowd,hole,draft,plane,paint,gears,archery,kings,slide,survivor,blast,bag,bounce,conveyor,hexdef,ballx,lord,mmk],TOTAL=LVN,KEY='puzzlebox.v1';
let save={};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&typeof s==='object')save=s}catch(e){}
try{const old=JSON.parse(localStorage.getItem('zheguang.v1'));if(old&&old.best&&!save.light)save.light=old.best}catch(e){}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}};
const best=g=>save[g.id]||(save[g.id]={});
const unlocked=(g,n)=>true;/* v21：關卡全部開放，自由選關 */
let curG=null,curN=0,ctrl=null;

/* ========== 存檔同步（Google 雲端硬碟 appDataFolder）與匯出/匯入 ========== */
const DEFCID='45496618581-a2qt9g6dl5le9sd91t0ab2862i2rfb1h.apps.googleusercontent.com';
const SYNC={cid:DEFCID,fname:'puzzlebox-save.json',tok:null,exp:0};
try{SYNC.cid=localStorage.getItem('puzzlebox.sync.cid')||DEFCID}catch(e){}
const isSaveKey=k=>k.indexOf('puzzlebox.')===0&&k.indexOf('puzzlebox.sync')!==0&&!/^puzzlebox\.(lburl|peerhost|netT)$/.test(k);
const snapshot=()=>{const d={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(isSaveKey(k))d[k]=localStorage.getItem(k)}}catch(e){}return{app:'puzzlebox',t:Date.now(),data:d}};
function mergeVal(a,b){ // 數字取大；物件逐項合併；其他以本機為主
  if(typeof a==='number'&&typeof b==='number')return Math.max(a,b);
  if(a&&b&&a._t&&b._t)return a._t>=b._t?a:b; // 會花掉的錢：整份選較新的
  if(a&&b&&a.__v&&b.__v)return a.__v>=b.__v?a:b;/* 整包狀態（小鎮、風景）不能拆開混，進度多的留下 */
  if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)){const o=Object.assign({},b);for(const k in a)o[k]=k in b?mergeVal(a[k],b[k]):a[k];return o}
  return a===undefined||a===null?b:a}
function applySnap(sn){ // 合併進本機
  if(!sn||sn.app!=='puzzlebox'||!sn.data)return false;
  for(const k in sn.data){if(!isSaveKey(k)||typeof sn.data[k]!=='string'||sn.data[k].length>3e6)continue;let nv=sn.data[k];
    if(k!=='puzzlebox.mute'){const lo=localStorage.getItem(k);if(lo!==null){try{nv=JSON.stringify(mergeVal(JSON.parse(lo),JSON.parse(sn.data[k])))}catch(e){nv=lo}}}
    try{localStorage.setItem(k,nv)}catch(e){}}
  try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&typeof s==='object')save=s}catch(e){}
  try{FREE.reload()}catch(e){}
  return true}
const cfgMsg=t=>{$('cfgst').textContent=t};
function dl(){const b=new Blob([JSON.stringify(snapshot())],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='益智合輯存檔.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
function loadGIS(){return new Promise((ok,no)=>{if(window.google&&google.accounts&&google.accounts.oauth2)return ok();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=ok;s.onerror=()=>no(new Error('離線中，無法連線 Google'));document.head.appendChild(s)})}
function getTok(interactive){return new Promise((ok,no)=>{if(SYNC.tok&&Date.now()<SYNC.exp)return ok(SYNC.tok);
  if(!SYNC.cid)return no(new Error('尚未設定 Google 用戶端 ID'));
  if(!interactive)return no(new Error('登入已過期'));/* 自動備份不要主動叫 Google 授權：會跳出「已封鎖彈出式視窗」，改在使用者按雲朵時才授權 */
  loadGIS().then(()=>{if(!(window.google&&google.accounts&&google.accounts.oauth2))throw new Error('Google 登入元件載入失敗');const c=google.accounts.oauth2.initTokenClient({client_id:SYNC.cid,scope:'https://www.googleapis.com/auth/drive.appdata',callback:r=>{if(r.access_token){SYNC.tok=r.access_token;SYNC.exp=Date.now()+(r.expires_in-60)*1000;try{localStorage.setItem('puzzlebox.sync.on','1')}catch(e){}ok(SYNC.tok)}else no(new Error('授權失敗')) },error_callback:e=>no(new Error(e&&e.type==='popup_failed_to_open'?'登入彈窗被擋住（iPhone 主畫面模式常見），請改按「改用跳轉登入」':'授權被取消或彈窗被關閉'))});
    c.requestAccessToken({prompt:interactive?'':'none'})}).catch(no)})}
async function drive(path,opt,tok){const r=await fetch('https://www.googleapis.com'+path,Object.assign({},opt,{headers:Object.assign({Authorization:'Bearer '+tok},opt&&opt.headers)}));if(!r.ok)throw new Error('雲端硬碟錯誤 '+r.status);return r}
let syncing=false;
async function syncNow(interactive){
  if(syncing)return;syncing=true;
  try{const tok=await getTok(interactive);
    const q=encodeURIComponent("name='"+SYNC.fname+"'");
    const l=await(await drive('/drive/v3/files?spaces=appDataFolder&fields=files(id)&q='+q,{},tok)).json();
    const id=l.files&&l.files[0]&&l.files[0].id;
    if(id){const r=await(await drive('/drive/v3/files/'+id+'?alt=media',{},tok)).json();applySnap(r)}
    const body=JSON.stringify(snapshot()),bd='pbx'+Date.now();
    const meta=id?{name:SYNC.fname}:{name:SYNC.fname,parents:['appDataFolder']};
    const mp='--'+bd+'\r\nContent-Type: application/json\r\n\r\n'+JSON.stringify(meta)+'\r\n--'+bd+'\r\nContent-Type: application/json\r\n\r\n'+body+'\r\n--'+bd+'--';
    await drive('/upload/drive/v3/files'+(id?'/'+id:'')+'?uploadType=multipart',{method:id?'PATCH':'POST',headers:{'Content-Type':'multipart/related; boundary='+bd},body:mp},tok);
    cfgMsg('已同步 '+new Date().toLocaleTimeString('zh-TW',{hour:'2-digit',minute:'2-digit'}));lastSyncedSig=dataSig();refreshLogout();home();
  }catch(e){cfgMsg(interactive?('同步失敗：'+e.message):'登入已過期，按「同步」重新授權');if(interactive)$('cfgredir').hidden=false}
  finally{syncing=false}}
$('cfg').onclick=()=>{refreshLogout();$('cfgcid').value=SYNC.cid===DEFCID?'':SYNC.cid;cfgMsg(localStorage.getItem('puzzlebox.sync.on')?'已連結 Google 雲端硬碟':'尚未連結（本機存檔一直都在）');$('cfgov').style.display='flex'};
$('cfgx').onclick=()=>{$('cfgov').style.display='none'};
$('cfgcid').onchange=e=>{SYNC.cid=e.target.value.trim()||DEFCID;try{localStorage.setItem('puzzlebox.sync.cid',SYNC.cid)}catch(x){}};
const REDIR=()=>location.origin+location.pathname;
const GUIDE='還沒設定 Google 用戶端 ID，所以無法連線。請先做：<br>1. 到 console.cloud.google.com 建專案，啟用「Google Drive API」。<br>2. 「OAuth 同意畫面」選外部，把你的 Gmail 加到測試使用者。<br>3. 「憑證」→ 建立 OAuth 用戶端 ID →「網頁應用程式」。已授權的 JavaScript 來源填 <b>https://jiangxinwenguan-collab.github.io</b>；已授權的重新導向 URI 填 <b>'+REDIR()+'</b>。<br>4. 把產生的用戶端 ID 貼到下方「進階：Google 用戶端 ID」欄位，再按同步。<br><small>不想設定的話，用「匯出／匯入存檔」就能備份。</small>';
function needCid(){$('cfgguide').innerHTML=GUIDE;$('cfgguide').style.display='block';$('cfgdet').open=true;cfgMsg('請先貼上 Google 用戶端 ID');try{$('cfgcid').focus()}catch(e){}}
function redirLogin(){SYNC.cid=$('cfgcid').value.trim()||SYNC.cid||DEFCID;if(!SYNC.cid)return needCid();try{localStorage.setItem('puzzlebox.sync.cid',SYNC.cid)}catch(x){}
  location.href='https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:SYNC.cid,redirect_uri:REDIR(),response_type:'token',scope:'https://www.googleapis.com/auth/drive.appdata',state:'pbx',prompt:'select_account'})}
$('cfgredir').onclick=redirLogin;
try{const h=new URLSearchParams(location.hash.slice(1));if(h.get('state')==='pbx'){history.replaceState(null,'',location.pathname+location.search);
  if(h.get('access_token')){SYNC.tok=h.get('access_token');SYNC.exp=Date.now()+((+h.get('expires_in')||3600)-60)*1000;try{localStorage.setItem('puzzlebox.sync.on','1')}catch(e){}
    setTimeout(()=>{$('cfgov').style.display='flex';cfgMsg('同步中…');syncNow(false)},300)}
  else setTimeout(()=>{$('cfgov').style.display='flex';cfgMsg('Google 登入失敗：'+(h.get('error')||'未知原因'));$('cfgredir').hidden=false},300)}}catch(e){}
$('cfgsync').onclick=()=>{if(!($('cfgcid').value.trim()||SYNC.cid))return needCid();$('cfgguide').style.display='none';SYNC.cid=$('cfgcid').value.trim()||SYNC.cid||DEFCID;try{localStorage.setItem('puzzlebox.sync.cid',SYNC.cid)}catch(x){}cfgMsg('同步中…（若彈出 Google 視窗請登入並同意）');syncNow(true).catch(e=>cfgMsg('同步失敗：'+e.message))};
let lastSyncedSig='',lastAuto=0,autoT=0;
const dataSig=()=>JSON.stringify(snapshot().data);
const refreshLogout=()=>{try{$('cfglogout').hidden=!localStorage.getItem('puzzlebox.sync.on')}catch(e){}};
function autoSync(){ // 過關時自動備份：已連結、資料有變動才上傳，至少間隔 60 秒
  if(!localStorage.getItem('puzzlebox.sync.on')||syncing)return;
  if(dataSig()===lastSyncedSig)return;
  const wait=60000-(Date.now()-lastAuto);
  if(wait>0){if(!autoT)autoT=setTimeout(()=>{autoT=0;autoSync()},wait);return}
  lastAuto=Date.now();syncNow(false)}
function logout(){
  if(!confirm('要登出 Google 雲端同步嗎？\n\n登出不會刪除手機上的進度，只是停止雲端同步並撤銷 Google 授權。之後想再同步，要重新連結。'))return;
  const t=SYNC.tok;SYNC.tok=null;SYNC.exp=0;lastSyncedSig='';
  try{localStorage.removeItem('puzzlebox.sync.on')}catch(e){}
  try{if(t){if(window.google&&google.accounts&&google.accounts.oauth2)google.accounts.oauth2.revoke(t,()=>{});else fetch('https://oauth2.googleapis.com/revoke?token='+encodeURIComponent(t),{method:'POST',mode:'no-cors'}).catch(()=>{})}}catch(e){}
  $('cfgredir').hidden=true;refreshLogout();cfgMsg('已登出（手機上的進度都還在）')}
$('cfglogout').onclick=logout;
$('cfgexp').onclick=()=>{dl();cfgMsg('已匯出，可存到 iCloud 雲碟或 Google 雲端硬碟')};
$('cfgimp').onclick=()=>$('cfgfile').click();
$('cfgfile').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{cfgMsg(applySnap(JSON.parse(r.result))?'匯入完成（已與本機合併）':'檔案格式不對');home()}catch(x){cfgMsg('檔案格式不對')}};r.readAsText(f);e.target.value=''};
window.addEventListener('online',()=>{if(localStorage.getItem('puzzlebox.sync.on'))syncNow(false)});
/* ===== 搬家到 puzzle.jiangxinlab.com：舊網址帶存檔過去，新網址自動匯入 ===== */
const NEWHOST='puzzle.jiangxinlab.com';
try{const m=location.hash.match(/^#mig=(.+)$/);if(m){history.replaceState(null,'',location.pathname+location.search);
  const sn=JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1])))));
  if(applySnap(sn))setTimeout(()=>{try{home()}catch(e){}const t=document.createElement('div');t.textContent='已從舊網址搬來存檔 ✓';t.style.cssText='position:fixed;left:50%;bottom:30px;transform:translateX(-50%);background:#2a8f5a;color:#fff;padding:10px 18px;border-radius:14px;z-index:99;font-size:15px';document.body.appendChild(t);setTimeout(()=>t.remove(),3500)},400)}}catch(e){}
if(/\.github\.io$/.test(location.hostname)){const b=document.createElement('div');b.style.cssText='position:fixed;left:10px;right:10px;bottom:10px;z-index:99;background:#172640;color:#e8f0ff;border-radius:16px;padding:12px 14px;box-shadow:0 0 0 1px #2c4570 inset,0 8px 24px #0008;font-size:14px;line-height:1.5';
  b.innerHTML='益智合輯搬新家了：<b>'+NEWHOST+'</b><br>按下面按鈕會帶著存檔過去，到新網址後請再「加入主畫面」。<br><button style="margin-top:8px;padding:8px 16px;border:0;border-radius:12px;background:#4aa3ff;color:#06121f;font-weight:700;font-size:15px">帶著存檔搬過去</button> <span style="opacity:.6;cursor:pointer;margin-left:8px">稍後</span>';
  b.querySelector('button').onclick=()=>{let h='';try{h='#mig='+encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(snapshot())))))}catch(e){}location.href='https://'+NEWHOST+'/'+h};
  b.querySelector('span').onclick=()=>b.remove();document.body.appendChild(b)}


function show(id){try{if(id!=='home'&&!(history.state&&history.state.pb))history.pushState({pb:1},'')}catch(e){}JOY.clearQ();if(id!=='play')document.body.classList.remove('actplay');document.querySelectorAll('.jnote').forEach(e=>e.remove());for(const s of document.querySelectorAll('.scr'))s.classList.toggle('on',s.id===id);$('ov').classList.remove('on')}
let tab='all',editing=false;
const OKEY='puzzlebox.order';
let order=[];try{const o=JSON.parse(localStorage.getItem(OKEY));if(Array.isArray(o))order=o}catch(e){}
const sortedGames=()=>{const i=g=>{const k=order.indexOf(g.id);return k<0?1e6:k};return GAMES.map((g,k)=>[g,k]).sort((a,b)=>i(a[0])-i(b[0])||a[1]-b[1]).map(x=>x[0])};
const saveOrder=ids=>{order=ids;try{localStorage.setItem(OKEY,JSON.stringify(order))}catch(e){}};
const CATS=[['all','全部',g=>true],['puz','益智解謎',g=>g.cat!=='act'],['act','動作策略',g=>g.cat==='act']];
const prog=g=>{const b=best(g);return{done:Object.keys(b).length,stars:Object.values(b).reduce((a,v)=>a+v,0)}};
const RKEY='puzzlebox.recent';
const recentIds=()=>{try{const r=JSON.parse(localStorage.getItem(RKEY));return Array.isArray(r)?r:[]}catch(e){return[]}};
const touchRecent=id=>{try{localStorage.setItem(RKEY,JSON.stringify([id,...recentIds().filter(x=>x!==id)].slice(0,8)))}catch(e){}};
const gIc=(g,c='gi')=>`<svg class="${c}" viewBox="0 0 76 76" aria-hidden="true">${g.icon}</svg>`;
const nextLv=g=>{const b=best(g);for(let n=0;n<TOTAL;n++)if(b[n]===undefined&&unlocked(g,n))return n;return -1};
const goLabel=g=>{if(g.free)return'進去玩';if(g.endless)return'進入大廳';const p=prog(g),n=nextLv(g);return n<0?'全部通關！':p.done?`繼續第 ${n+1} 關`:'開始第 1 關'};
const subText=g=>{if(g.prog)return g.prog();const p=prog(g);return p.done?`★ ${p.stars} · ${p.done}/${TOTAL}`:''};
const quick=g=>{if(g.endless||g.free){levels(g);return}const n=nextLv(g);play(g,n<0?TOTAL-1:n)};
(()=>{let h='';const r=rng(7);for(let i=0;i<18;i++)h+=`<i style="left:${(r()*100).toFixed(1)}%;top:${(r()*100).toFixed(1)}%;animation-delay:${(r()*3).toFixed(2)}s"></i>`;$('sky').innerHTML=h})();
function home(){
  stop();
  let sd=0,ss=0;GAMES.forEach(g=>{const p=prog(g);sd+=p.done;ss+=p.stars});
  const lv=Math.floor(ss/30)+1;$('lvnum').textContent=lv;$('xpbar').style.width=(ss%30)/30*100+'%';
  $('sumstar').textContent=`★ ${ss}`;$('sumdone').textContent=`已過 ${sd} / ${GAMES.filter(g=>!g.endless).length*TOTAL} 關 · 再 ${30-ss%30} ★ 升級`;
  // 精選輪播：最近玩過的優先，再補今日推薦（每天換）
  const rec=recentIds().map(id=>GAMES.find(g=>g.id===id)).filter(Boolean);
  const day=Math.floor(Date.now()/864e5),pool=GAMES.filter(g=>!rec.includes(g));
  const fresh=pool.filter(g=>!prog(g).done),src=fresh.length?fresh:pool;
  const feat=[];if(rec[0])feat.push([rec[0],'繼續挑戰']);
  for(let k=0;feat.length<2&&k<src.length;k++)/* 只放「繼續」和「今日推薦」兩張，不自動輪播 */feat.push([src[(day*7+k*5)%src.length],k?'推薦給你':'今日推薦']);
  const uniq=[];feat.forEach(f=>{if(!uniq.some(u=>u[0]===f[0]))uniq.push(f)});
  $('car').innerHTML=uniq.map(([g,t])=>`<div class="hx" data-id="${g.id}" role="button" tabindex="0" style="--c:${g.color}"><div><div class="big">${gIc(g)}</div><div class="tx"><span class="tag">${t}</span><h2>${g.name}</h2><button class="go2" data-go="${g.id}">${goLabel(g)}</button></div></div></div>`).join('');
  $('dots').innerHTML=uniq.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('');
  $('car').scrollLeft=0;
  // 繼續遊玩
  const ring=f=>`<svg class="rg" viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" fill="none" stroke="#ffffff22" stroke-width="3"/><circle cx="26" cy="26" r="24" fill="none" stroke="#ffd166" stroke-width="3" stroke-linecap="round" stroke-dasharray="${(f*150.8).toFixed(1)} 200"/></svg>`;
  const rec2=rec.slice(1);/* 第一款已經在上面的大卡 */
  $('recent').innerHTML=rec2.length?`<h3>最近玩過</h3><div class="row">${rec2.map(g=>{const p=prog(g),n=nextLv(g);return`<button class="ct" data-go="${g.id}"><span class="ri">${ring(g.endless||g.free?0:p.done/TOTAL)}${gIc(g)}</span><span><b>${g.name}</b><small>${g.endless||g.free?g.prog():n<0?'全部通關':`第 ${n+1} 關`}</small></span></button>`}).join('')}</div>`:'';
  // 分類
  $('tabs').innerHTML=CATS.map(([id,name,f])=>`<button data-c="${id}" class="${id===tab?'on':''}">${name} ${GAMES.filter(f).length}</button>`).join('');
  const card=g=>{return`<button class="gc" data-id="${g.id}" style="--ac:${g.color}"><div class="pt">${gIc(g)}</div><b>${g.name}</b><small class="sb">${subText(g)||'還沒玩過'}</small></button>`};
  const list=sortedGames();
  $('cards').innerHTML=tab==='all'?CATS.slice(1).map(([id,name,f])=>{const l=list.filter(f);return`<h3>${name} <small>${l.length} 款</small></h3><div class="row shelf">${l.map(card).join('')}</div>`}).join('')
    :`<h3>${CATS.find(c=>c[0]===tab)[1]} <small>長按可排序</small></h3><div class="grid shelf">${list.filter(CATS.find(c=>c[0]===tab)[2]).map(card).join('')}</div>`;
  $('cards').classList.toggle('ed',editing);$('edbar').classList.toggle('on',editing);
  sndUI();show('home');
}
$('car').addEventListener('scroll',()=>{const c=$('car'),i=Math.round(c.scrollLeft/c.clientWidth);[...$('dots').children].forEach((d,k)=>d.classList.toggle('on',k===i))},{passive:true});
$('car').addEventListener('click',e=>{const b=e.target.closest('[data-go]'),h=e.target.closest('.hx');if(b){e.stopPropagation();quick(GAMES.find(g=>g.id===b.dataset.go))}else if(h)levels(GAMES.find(g=>g.id===h.dataset.id))});
$('recent').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)quick(GAMES.find(g=>g.id===b.dataset.go))});
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button[data-c]');if(b){tab=b.dataset.c;home()}});
$('cards').addEventListener('click',e=>{const b=e.target.closest('.gc');if(b&&!editing)levels(GAMES.find(g=>g.id===b.dataset.id))});
$('eddone').onclick=()=>{editing=false;home()};
(()=>{const box=$('cards');let tm=0,dr=null,sx=0,sy=0,gx=0,gy=0,raf=0,px=0;
  const place=(x,y)=>{dr.style.transform='none';const r=dr.getBoundingClientRect();dr.style.transform=`translate(${x-gx-(r.left+r.width/2)}px,${y-gy-(r.top+r.height/2)}px)`};
  // 拖到橫向列的左右邊緣時自動捲動
  const edge=()=>{raf=0;if(!dr)return;const row=dr.parentNode;if(!row.classList.contains('row'))return;const r=row.getBoundingClientRect(),v=px<r.left+40?-8:px>r.right-40?8:0;if(v){row.scrollLeft+=v;raf=requestAnimationFrame(edge)}};
  box.addEventListener('pointerdown',e=>{const c=e.target.closest('.gc');if(!c)return;sx=e.clientX;sy=e.clientY;
    const begin=()=>{if(!editing){editing=true;box.classList.add('ed');$('edbar').classList.add('on')}
      dr=c;const r=c.getBoundingClientRect();gx=sx-(r.left+r.width/2);gy=sy-(r.top+r.height/2);c.classList.add('drag');c.style.pointerEvents='none';try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}place(sx,sy)};
    clearTimeout(tm);if(editing)begin();else tm=setTimeout(begin,380)});
  addEventListener('pointermove',e=>{if(!dr){if(tm&&Math.hypot(e.clientX-sx,e.clientY-sy)>10){clearTimeout(tm);tm=0}return}
    px=e.clientX;const o=document.elementFromPoint(e.clientX,e.clientY),t=o&&o.closest&&o.closest('.gc');
    if(t&&t!==dr&&t.parentNode===dr.parentNode){const kids=[...dr.parentNode.children];dr.parentNode.insertBefore(dr,kids.indexOf(t)>kids.indexOf(dr)?t.nextSibling:t)}
    place(e.clientX,e.clientY);if(!raf)raf=requestAnimationFrame(edge)});
  addEventListener('touchmove',e=>{if(dr&&e.cancelable)e.preventDefault()},{passive:false});
  const end=()=>{clearTimeout(tm);tm=0;if(!dr)return;dr.classList.remove('drag');dr.style.pointerEvents='';dr.style.transform='';dr=null;
    const vis=[...box.querySelectorAll('.gc')].map(x=>x.dataset.id);
    // 可見卡片依新順序，重新放回它們原本佔的位置
    const all=sortedGames().map(g=>g.id),slots=all.map((id,i)=>vis.includes(id)?i:-1).filter(i=>i>=0),res=all.slice();slots.forEach((p,i)=>res[p]=vis[i]);saveOrder(res)};
  addEventListener('pointerup',end);addEventListener('pointercancel',end);
  box.addEventListener('contextmenu',e=>e.preventDefault());
})();
const CHAP=['淺灘','珊瑚礁','海草林','沉船灣','深淵','海溝'];
const chName=(g,ch)=>{const a=g.chap||CHAP,k=Math.floor(ch/a.length),t=a[ch%a.length]||'';return k?`${t}・${['','貳','參','肆','伍','陸','柒','捌','玖','拾'][k]||k+1}`:t};
const LOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>';
const RX=[11,30,50,70,89],RY=[30,76];
function levels(g){
  stop();curG=g;
  document.documentElement.style.setProperty('--ac',g.color);
  $('lvttl').textContent=g.name;$('lvdesc').textContent=g.desc;
  $('lvic').innerHTML=`<svg viewBox="0 0 76 76" aria-hidden="true">${g.icon}</svg>`;
  $('lv').onclick=null;if(g.lobby){g.lobby($('lvpg'),$('lvgo'),$('lv'),()=>play(g,0));show('levels');return}
  const b=best(g),p=prog(g);let cur=-1;for(let n=0;n<TOTAL;n++)if(b[n]===undefined&&unlocked(g,n)){cur=n;break}
  const three=Object.values(b).filter(v=>v===3).length;
  $('lvpg').innerHTML=`<div><b>${p.done}<small> / ${TOTAL}</small></b><small>已過關</small></div><div class="sv"><b>★ ${p.stars}</b><small>星星 / ${TOTAL*3}</small></div><div><b>${three}</b><small>三星關卡</small></div>`;
  const goN=cur<0?TOTAL-1:cur;$('lvgo').textContent=cur<0?'全部通關！再玩最後一關':p.done?`繼續第 ${goN+1} 關`:'開始第 1 關';
  $('lvgo').onclick=()=>play(g,goN);
  const per=10;let html='';
  const chs=Array.from({length:TOTAL/per},(_,i)=>i),full=c=>Array.from({length:per},(_,k)=>b[c*per+k]!==undefined).every(Boolean);
  chs.sort((a,c)=>full(a)-full(c)||a-c);
  for(const ch of chs){
    const ns=Array.from({length:per},(_,k)=>ch*per+k);
    const pos=k=>{const row=k<5?0:1,col=row?4-(k-5):k;return[RX[col],RY[row]]};
    const pts=ns.map((_,k)=>pos(k));
    const path=pts.map(([x,y],k)=>{if(!k)return`M${x} ${y}`;const [px,py]=pts[k-1];return py===y?`L${x} ${y}`:`C${x+9} ${py} ${x+9} ${y} ${x} ${y}`}).join(' ');
    const doneIn=ns.filter(n=>b[n]!==undefined).length,starIn=ns.reduce((a,n)=>a+(b[n]||0),0);
    let litK=-1;ns.forEach((n,k)=>{if(b[n]!==undefined)litK=k});
    const lit=litK>0?pts.slice(0,litK+1).map(([x,y],k)=>{if(!k)return`M${x} ${y}`;const [px,py]=pts[k-1];return py===y?`L${x} ${y}`:`C${x+9} ${py} ${x+9} ${y} ${x} ${y}`}).join(' '):'';
    html+=`<section data-ch="${ch}" class="chap${unlocked(g,ns[0])?'':' lock'}${full(ch)?' all':''}"><h3><div><span>第 ${ch+1} 章</span>${chName(g,ch)}</div>${doneIn?`<small>★ ${starIn} / ${per*3}</small>`:`<small class="dim">${ns[0]+1}–${ns[per-1]+1} 關</small>`}</h3><div class="route"><svg class="trk" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="bg" d="${path}" vector-effect="non-scaling-stroke"/><path class="dash" d="${path}" vector-effect="non-scaling-stroke"/>${lit?`<path class="lit" d="${lit}" vector-effect="non-scaling-stroke"/>`:''}</svg>`+
      ns.map((n,k)=>{const [x,y]=pts[k],ok=unlocked(g,n),d=b[n]!==undefined;
        return`<button class="nd2${d?' done':''}${n===cur?' cur':''}" style="left:${x}%;top:${y}%" data-n="${n}" ${ok?'':'disabled'} aria-label="第 ${n+1} 關${d?`，${b[n]} 星`:''}">${n===cur?'<span class="flag">現在</span>':''}${ok?n+1:LOCK}${d?`<span class="st">${[0,1,2].map(i=>`<i class="${i<b[n]?'on':''}">★</i>`).join('')}</span>`:''}</button>`}).join('')+`</div></section>`;
  }
  $('lv').innerHTML=html;
  show('levels');
}

$('lv').addEventListener('click',e=>{const h=e.target.closest('.chap h3');if(h){h.parentNode.classList.toggle('open');return}const b=e.target.closest('button[data-n]');if(b&&!b.disabled)play(curG,+b.dataset.n)});
$('lvback').onclick=home;
function stop(){JOY.end();if(ctrl&&ctrl.destroy)ctrl.destroy();ctrl=null;$('stage').innerHTML=''}
const ui={
  moves:k=>{const m=$('mv'),t=`${k} 步`;if(m.textContent!==t){m.textContent=t;if(k){m.classList.remove('bump');void m.offsetWidth;m.classList.add('bump')}}},
  tip:t=>{$('tip').textContent=t||''},
  win(s,text){if(curG.free)text=FREE.done(true,s,text);
    s=Math.max(2,Math.min(3,s||2));const sup=JOY.end();
    if(sup.length){s=3;text+=`・驚喜：${sup.join('、')}`}
    const b=best(curG),kn=curG.free&&FREE.cur()?FREE.slot(curG,s):curN;if(b[kn]===undefined||s>b[kn])b[kn]=s;store();
    setTimeout(()=>{
      const last=!curG.endless&&!curG.free&&curN===TOTAL-1;
      $('ocard').classList.remove('lose');$('olv').textContent=`${curG.name}・${lvName(curG,curN)}`;
      $('ot').textContent=last?'全部完成！':s===3?'完美過關！':'過關！';
      $('os').hidden=false;$('os').innerHTML=[0,1,2].map(k=>`<span class="${k<s?'on':''}" style="--d:${k}">★</span>`).join('');
      FX.confetti([accent(),'#ffd166','#ffffff','#4cc9f0','#ff9fd2']);
      for(let k=0;k<s;k++)setTimeout(()=>beep(880+k*220,0.15,'sine',0.06),450+k*280);
      $('op').textContent=text;$('ob').textContent=last?'回到關卡':'下一關';
      $('ob').onclick=()=>last?levels(curG):play(curG,curN+1);
      $('oa').textContent='再玩一次';if(curG.hubBack){$('ot').textContent=curG._ot||'完成！';const x=curG._nx;curG._nx=null;$('ob').textContent=x?x[0]:curG.hubBack;$('ob').onclick=x?x[1]:()=>levels(curG)}
      if(curG.free)FREE.over(true);
      $('ov').classList.add('on');
      if(curG!==knot&&curG!==water)[660,880,1175].forEach((f,k)=>beep(f,0.18,'sine',0.07,k*0.09));
    },450);
  },
  lose(title,text){if(curG.free)text=FREE.done(false,0,text);
    JOY.end();const st=$('stage');st.classList.remove('shake');void st.offsetWidth;st.classList.add('shake');
    setTimeout(()=>{
      $('ocard').classList.add('lose');$('olv').textContent=`${curG.name}・${lvName(curG,curN)}`;
      $('ot').textContent=title;$('os').hidden=true;$('op').textContent=text;
      $('oa').textContent=curG.hubBack||(curG.endless?'回大廳升級':'回到關卡');$('ob').textContent='再試一次';
      $('oa').onclick=()=>levels(curG);$('ob').onclick=()=>play(curG,curN);
      if(curG.free)FREE.over(false);
      $('ov').classList.add('on');beep(220,0.25,'sine',0.06);
    },400);
  }};
const lvName=(g,n)=>g.free&&FREE.name()?FREE.name():g.endless?(g.lvName?g.lvName(n):'無盡模式'):`第 ${n+1} 關`;
function play(g,n){
  setPause(false);stop();curG=g;curN=n;touchRecent(g.id);
  document.documentElement.style.setProperty('--ac',g.color);
  $('ttl').innerHTML=`${g.name}<small>${lvName(g,n)}</small>`;ui.moves(0);ui.tip('');
  $('oa').onclick=()=>play(curG,curN);
  ACC=g.color;CURID=g.id;$('play').dataset.g=g.id;if(g.cat==='act')$('mv').textContent='';document.body.classList.toggle('actplay',g.cat==='act');show('play');
  const it=$('intro');it.firstChild.innerHTML=`<small>${g.name}</small>${lvName(g,n)}`;it.classList.remove('on');void it.offsetWidth;it.classList.add('on');
  ctrl=g.start(n,$('stage'),ui);
  $('undo').hidden=!ctrl.undo;$('hint').hidden=!ctrl.hint;
  JOY.begin(n,ctrl);
}
$('back').onclick=()=>levels(curG);
/* iPhone 左滑／返回：遊戲中→關卡表→首頁，不會直接離開網站 */
addEventListener('popstate',()=>{if($('play').classList.contains('on')){setPause(false);levels(curG)}else if($('levels').classList.contains('on'))home()});
$('ohome').onclick=home;
$('oback').onclick=()=>$('back').onclick();
/* 點擊漣漪、音效開關、背景氣泡 */
$('stage').addEventListener('pointerdown',e=>FX.ripple(e.clientX,e.clientY,accent()),true);
const SND_ON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>',
  SND_OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
const sndUI=()=>{for(const id of['snd','snd2']){$(id).innerHTML=muted?SND_OFF:SND_ON;$(id).setAttribute('aria-pressed',String(!muted))}};
$('snd2').onclick=$('snd').onclick=()=>{muted=!muted;try{localStorage.setItem('puzzlebox.mute',muted?'1':'0')}catch(e){}sndUI();beep(660,0.08)};
sndUI();
$('amb').innerHTML=Array.from({length:14},(_,i)=>{const z=4+(i*7)%14;return`<i style="left:${(i*37)%100}%;width:${z}px;height:${z}px;animation-duration:${9+(i*5)%11}s;animation-delay:-${(i*3.7)%12}s"></i>`}).join('');
const doReset=()=>play(curG,curN);let rsArm=0;
/* 誤觸防護：第一下只亮起來，2.5 秒內再按一次才真的重來 */
$('reset').onclick=()=>{const b=$('reset');if(rsArm){clearTimeout(rsArm);rsArm=0;b.classList.remove('arm');doReset();return}
  b.classList.add('arm');beep(520,.06);rsArm=setTimeout(()=>{rsArm=0;b.classList.remove('arm')},2500)};
/* v27 暫停：動作類 arena 停止更新、限時衝刺暫停計時 */
const serpCtlTxt=()=>'星蛇操控：'+(serpCtl()==='finger'?'朝手指方向':'搖桿（以按下位置為中心）')+'（點一下切換）';
const serpCtlFlip=()=>{try{localStorage.setItem('puzzlebox.serpctl',serpCtl()==='finger'?'joy':'finger')}catch(e){}beep(660,.08)};
{const b=document.createElement('button');b.id='pzctl';b.className='pzb';b.style.display='none';b.onclick=()=>{serpCtlFlip();b.textContent=serpCtlTxt()};$('pzbk').before(b);
 const SP0=setPause;setPause=function(v){SP0(v);if(v){const on=curG&&curG.id==='serpent';b.style.display=on?'':'none';if(on)b.textContent=serpCtlTxt()}}}
$('pause').onclick=()=>setPause(true);$('pzgo').onclick=()=>setPause(false);
$('pzre').onclick=()=>{setPause(false);doReset()};$('pzbk').onclick=()=>{setPause(false);$('back').onclick()};
$('undo').onclick=()=>ctrl&&ctrl.undo&&ctrl.undo();
$('hint').onclick=()=>ctrl&&ctrl.hint&&ctrl.hint();

