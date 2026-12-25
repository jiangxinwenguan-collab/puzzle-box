/* 3 選卡對決 */
const UNITS=[{k:'劍士',c:'劍',hp:12,at:3,f:'#4cc9f0'},{k:'斧手',c:'斧',hp:14,at:4,f:'#ff6f61'},{k:'槍兵',c:'槍',hp:11,at:3,f:'#8ac926'},{k:'弓手',c:'弓',hp:7,at:2,f:'#ffd166'},{k:'盾衛',c:'盾',hp:22,at:1,f:'#b388ff'},{k:'法師',c:'法',hp:8,at:2,f:'#ff9fd2'}];
const BEATS={'劍':'斧','斧':'槍','槍':'劍'};
const draft={id:'draft',cat:'act',name:'選卡對決',color:'#ffd166',desc:'雙方各有 3 條命，打好幾回合。每回合從三張卡挑一張加進隊伍（第一回合挑兩張），然後自動對戰，輸的一方扣 1 命，先掉光的輸。劍剋斧、斧剋槍、槍剋劍；弓手和法師在後排也能出手；法術卡每場開打時發動；同職業再選一次會升星。落後的一方會多抽一次。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><rect x="14" y="18" width="14" height="20" rx="3" fill="#4cc9f0"/><rect x="31" y="18" width="14" height="20" rx="3" fill="#ffd166"/><rect x="48" y="18" width="14" height="20" rx="3" fill="#ff6f61"/><path d="M22 58L38 44M54 58L38 44" stroke="#dfeaf7" stroke-width="4" stroke-linecap="round"/>',
  start(n,el,ui){const XA={};
    /* 對照原作 Draft Showdown：雙方各有生命、多回合、每回合三選一、落後補抽、法術卡、後期強卡 */
    const fc=FREE.run('draft');if(fc)n=22;const CAP=5,SIC={'療':'藥水','火':'炸彈','風':'速'},SPELLS=[{k:'治療術',c:'療',spell:1,f:'#7ee0c3',d:'開打全隊回 40% 血'},{k:'火球術',c:'火',spell:1,f:'#ff9f5a',d:'開打轟敵前排'},{k:'疾風術',c:'風',spell:1,f:'#9be7ff',d:'全隊出手 +30%'}];
    const PERS=[{k:'猛攻型',fav:['劍','斧'],d:'愛用劍斧'},{k:'遠程型',fav:['弓','法'],d:'愛用弓手和法師'},{k:'鐵壁型',fav:['盾','槍'],d:'愛用盾衛和槍兵'},{k:'術士型',fav:['法','療','火'],d:'愛用法術'}];
    const nE=AE(n),er=rng(n*389+1+(fc?fc.sd:0)),r=rng(n*389+7+(fc?fc.sd:0));let em=fc?.8:1+nE*0.03,per=PERS[n%4],ko=0;const foeN=()=>{const p=PERS[(ko+(fc.sd||0))%4];per={...p,t:`第 ${ko+1} 位`,n:ko%3===2?2:1}};if(fc)foeN();
    const mk=(u,m)=>u.spell?{...u,lv:1}:({...u,lv:1,hp:Math.round(u.hp*m),mhp:Math.round(u.hp*m),at:u.at*m,cd:0,fl:0});
    const shine=u=>u.spell?u:({...u,k:'閃亮'+u.k,hp:Math.round(u.hp*1.5),at:u.at*1.5,shiny:1});
    let lives=3,elives=fc?1:3,round=1,phase='draft',choice=[],mine=[],emine=[],foe=[],team=[],picks=2,epicks=2,sel=-1,res=null,resT=0,gearDone=false;
    const pool=rr=>rr()<(n>=10?0.18:0.1)?pick(rr,SPELLS):pick(rr,UNITS);
    const add=(arr,u,m)=>{ // 同職業再選＝升星；隊伍滿了也只能升星
      const same=arr.find(x=>x.c===u.c);
      if(same&&(same.lv<3)&&(!u.spell||true)){same.lv++;if(!same.spell){same.mhp=Math.round(same.mhp*1.45);same.hp=same.mhp;same.at*=1.4}return 'up'}
      if(arr.length<CAP){arr.push(mk(u,m));return 'new'}
      const w=arr.filter(x=>!x.spell).sort((a,b)=>a.mhp-b.mhp)[0];if(w){w.mhp=Math.round(w.mhp*1.2);w.hp=w.mhp;w.at*=1.15}return 'buff'};
    const deal=()=>{choice=[0,1,2].map(()=>pool(r));const strong=round>=5?0.4:0.12;if(n>1&&r()<strong){const i=Math.floor(r()*3);choice[i]=shine(choice[i]);PX.txt(75+i*125,350,'閃亮卡！','#ffd166',18)}};
    const ePick=()=>{for(let k=0;k<epicks;k++){const c=[0,1,2].map(()=>pool(er));const f=c.find(u=>per.fav.includes(u.c))||c[Math.floor(er()*3)];add(emine,round>=5&&er()<.3?shine(f):f,em)}};
    if(fc)add(mine,UNITS[fc.ace],1.1);ePick();deal();
    const front=a=>a.find(u=>!u.spell&&u.hp>0);
    const GEAR=[{k:'吸血劍',d:'最前排攻擊 +50%、打人回血',fx:t=>{const u=t.find(x=>!x.spell);if(u){u.at*=1.5;u.vamp=1}}},{k:'守護盾',d:'全隊生命 +30%',fx:t=>t.forEach(u=>{if(!u.spell){u.hp=Math.round(u.hp*1.3);u.mhp=Math.round(u.mhp*1.3)}})},{k:'疾風弓',d:'全隊出手速度 +30%',fx:t=>t.forEach(u=>u.haste=1)}];
    const castSpells=(own,opp,who)=>{own.filter(u=>u.spell).forEach(s=>{const p=1+.5*(s.lv-1);
      if(s.c==='療')own.forEach(u=>{if(!u.spell)u.hp=Math.min(u.mhp,u.hp+u.mhp*.4*p)});
      if(s.c==='火'){const f=front(opp);if(f){f.hp-=f.mhp*.45*p;f.fl=.5}PX.burst(200,who?110:470,'#ff9f5a',24,200,4)}
      if(s.c==='風')own.forEach(u=>u.haste=1)})};
    const goFight=()=>{phase='fight';team=mine.map(u=>({...u,hp:u.mhp,cd:Math.random()*.4}));foe=emine.map(u=>({...u,hp:u.mhp,cd:Math.random()*.4}));
      const cnt={};team.forEach(u=>{if(!u.spell)cnt[u.c]=(cnt[u.c]||0)+1});
      if(new Set(team.filter(u=>!u.spell).map(u=>u.c)).size>=4){team.forEach(u=>{if(!u.spell)u.at*=1.2});JOY.pop('全能隊伍！','#ffd166','四種以上職業，攻擊 +20%')}
      castSpells(team,foe,1);castSpells(foe,team,0)};
    const nextRound=()=>{round++;sel=-1;
      if(fc&&elives<=0){ko++;em=.8*Math.pow(1.13,ko);foeN();emine=[];elives=ko%3===2?2:1;let t='下一位對手';if(ko%3===0&&lives<3){lives++;t='休息一下，補回 1 條命'}JOY.pop(`連勝 ${ko} 位！`,'#ffd166',t);picks=1+(ko%2);epicks=Math.min(9,2+Math.floor(round*.7));ePick();phase=ko===2&&!gearDone?'gear':'draft';deal();return}
      picks=1+(fc||lives<elives?1:0);epicks=1+(elives<lives?1:0);
      if(picks>1)JOY.pop('落後補抽！','#7ee0c3','這回合可以多挑一張');
      ePick();phase=(!fc&&n>=20&&!gearDone&&round===3)?'gear':'draft';deal()};
    const afterPick=()=>{picks--;if(picks>0){deal();return}phase=n>=10?'arrange':'go';if(phase==='go')goFight()};
    const A=arena(el,{
      up(x,y){
        if(phase==='gear'){GEAR.forEach((q,i)=>{if(inR(x,y,[20+i*125,360,110,150])){q.fx(mine);gearDone=true;beep(880);JOY.pop('裝上'+q.k,'#ffd166',q.d);phase='draft';deal()}});return}
        if(phase==='arrange'){if(inR(x,y,[120,566,160,50])){goFight();return}const i=Math.floor((x-10)/77);if(y>=420&&y<=516&&i>=0&&i<mine.length){if(sel<0)sel=i;else{if(sel!==i){[mine[sel],mine[i]]=[mine[i],mine[sel]];beep(660)}sel=-1}}return}
        if(phase!=='draft')return;
        choice.forEach((u,i)=>{if(inR(x,y,[20+i*125,360,110,150])){const how=add(mine,u,1+nE*0.008);beep(how==='up'?990:560);if(how==='up')JOY.pop(u.c+' 升星！','#ffd166','同職業再選一次，血和攻擊變強');afterPick()}});
      },
      update(dt){
        if(phase==='result'){resT-=dt;if(resT<=0){if(fc){if(lives<=0){fc.sc=[ko,round];A.end(ui,ko>=3,ko>=9?3:ko>=6?2:1,`連勝 ${ko} 位對手，打了 ${round} 回合`,'三條命都用完了')}else nextRound();return}if(elives<=0){A.end(ui,true,lives>=3?3:lives>=2?3:2,`剩 ${lives} 條命，打了 ${round} 回合`)}else if(lives<=0)A.end(ui,false,0,'看敵隊的個性挑剋制它的卡','三條命都用完了');else nextRound()}return}
        if(phase!=='fight')return;
        const act=(tm,other)=>{tm.forEach(u=>{if(u.spell||u.hp<=0)return;const f=front(other);if(!f)return;const isFront=u===front(tm);
          if(!isFront&&!(u.c==='弓'||u.c==='法'))return;u.cd-=dt;if(u.cd>0)return;u.cd=(u.c==='弓'?0.8:u.c==='法'?1.4:1)*(u.haste?.7:1);
          let d=u.at*(BEATS[u.c]===f.c?2:1);if(u.c==='法')other.forEach(o=>{if(!o.spell&&o.hp>0){o.hp-=d*0.6;o.fl=0.2}});else{f.hp-=d;f.fl=0.2;if(u.vamp)u.hp=Math.min(u.mhp,u.hp+d*.4);if(f.thorn)u.hp-=d*.3}})};
        act(team,foe);act(foe,team);
        [...team,...foe].forEach(u=>u.fl=Math.max(0,(u.fl||0)-dt));
        const fw=!front(foe),fl=!front(team);
        if(fw||fl){phase='result';resT=1.6;if(fw&&!fl){elives--;res='這回合你贏了！';beep(880);PX.burst(200,110,'#ffd166',30,220,4)}else{lives--;res=fw&&fl?'同歸於盡，你扣 1 命':'這回合輸了，扣 1 命';beep(220)}}
      },
      draw(c){if(GX11.on()){GX11.draft(c,A,{x:XA,lives,elives,round,phase,choice,mine,emine,foe,team,picks,sel,res,per,GEAR,BEATS});return}
        D.rr(c,0,0,400,640,0,'#13213a');
        const hearts=(v,x,y,col)=>{for(let i=0;i<3;i++)SP.heart(c,x+i*22,y,9,i<v?col:'#3a4560')};
        const row=(tm,y,lab)=>{D.tx(c,lab,12,y-22,13,'#e8d5b5','left');tm.forEach((u,i)=>{const x=10+i*77,dead=!u.spell&&u.hp<=0,bob=phase==='fight'&&!dead?Math.sin(A.t*6+i)*2:0;c.save();if(dead)c.globalAlpha=.35;
          SP.card(c,x,y+bob,70,96,dead?'#4a5568':u.f,{ah:46});SP.icon(c,u.spell?SIC[u.c]:u.c,x+35,y+bob+30,28);D.tx(c,u.k.slice(-3),x+35,y+bob+64,13,'#2a0f14');
          if(u.lv>1)D.tx(c,'★'.repeat(u.lv),x+35,y+bob+8,12,'#b8860b');
          if(!dead&&!u.spell)D.bar(c,x+8,y+bob+79,54,7,u.hp/u.mhp,'#c1121f');
          if(u.fl>0){c.globalAlpha=Math.min(.7,u.fl*4);c.fillStyle='#fff';c.beginPath();c.roundRect(x,y+bob,70,96,12);c.fill()}c.restore()})};
        D.tx(c,`第 ${round} 回合`,200,22,16,'#ffe6a8');hearts(elives,300,22,'#ff6f61');hearts(lives,300,618,'#4cc9f0');
        D.tx(c,'對手：'+per.k,12,22,13,'#ffb4a8','left');
        row(phase==='fight'||phase==='result'?foe:emine,64,'敵隊（左邊在最前排）・'+per.d);
        if(phase==='draft'){
          D.tx(c,picks>1?`挑一張（還可以挑 ${picks} 張）`:'挑一張加進隊伍',200,325,19,'#ffe6a8');
          choice.forEach((u,i)=>{const x=20+i*125,fy=360+Math.sin(A.t*2.4+i)*3,has=mine.find(m=>m.c===u.c);if(u.shiny)SP.glow(c,x+55,fy+75,110,'#ffd166',.5+.2*Math.sin(A.t*6));SP.card(c,x,fy,110,150,u.f,{ah:68});SP.icon(c,u.spell?SIC[u.c]:u.c,x+55,fy+41,46);D.tx(c,u.k,x+55,fy+92,18,'#2a0f14');
            D.tx(c,u.spell?'法術':`血 ${u.hp}・攻 ${u.at}`,x+55,fy+114,12,'#2a0f14');
            D.tx(c,has&&has.lv<3?'選了會升星':u.spell?u.d.slice(0,8):u.c in BEATS?`剋${BEATS[u.c]}`:u.c==='弓'?'後排射擊':u.c==='法'?'打全體':'很耐打',x+55,fy+134,12,has?'#b8460b':'#5a1a10')});
          mine.forEach((u,i)=>{SP.card(c,10+i*77,540,70,60,u.f,{art:false});SP.icon(c,u.spell?SIC[u.c]:u.c,30+i*77,570,22);D.tx(c,u.lv>1?u.lv+'★':u.k.slice(-2),58+i*77,570,12,'#2a0f14')});
        }else if(phase==='gear'){row(mine,420,'我的隊伍');D.tx(c,'挑一件神器裝備',200,325,20,'#ffe6a8');GEAR.forEach((q,i)=>{const x=20+i*125,fy=360+Math.sin(A.t*2.4+i)*3;SP.glow(c,x+55,fy+60,90,'#ffd166',.35);SP.card(c,x,fy,110,150,'#ffe08a',{ah:60});SP.icon(c,['劍','盾','弓'][i],x+55,fy+36,40);D.tx(c,q.k,x+55,fy+86,18,'#2a0f14');D.tx(c,q.d.slice(0,8),x+55,fy+108,11,'#5a1a10');D.tx(c,q.d.slice(8),x+55,fy+124,11,'#5a1a10')})}
        else if(phase==='arrange'){row(mine,420,'我的隊伍（點兩張可互換站位）');if(sel>=0){c.strokeStyle='#ffd166';c.lineWidth=4;c.beginPath();c.roundRect(8+sel*77,418,74,100,14);c.stroke()}D.tx(c,'調整站位對付敵隊',200,330,17,'#ffe6a8');D.btn(c,120,566,160,50,'開戰！','#ffd166')}
        else{row(phase==='fight'||phase==='result'?team:mine,420,'我的隊伍');SP.icon(c,'劍',186,300,40);SP.icon(c,'斧',214,300,40);SP.glow(c,200,300,60,'#ffd166',.35);D.tx(c,phase==='result'?res:'VS',200,350,phase==='result'?20:22,'#ffe6a8')}
      }});
    return{destroy:A.stop,giftAt:[3,8],gift(){if(A.done)return'';
      if(phase==='draft'){choice[1]={k:'傳說勇者',c:'劍',hp:30,at:6,f:'#ffd166',shiny:1};return'傳說勇者卡出現了'}
      if(phase==='fight'){team.forEach(u=>{if(!u.spell&&u.hp>0)u.hp=u.mhp});foe.forEach(u=>{if(!u.spell&&u.hp>0)u.hp*=0.8});return'全隊回滿血、敵人掉血'}
      if(lives<3){lives++;return'多一條命'}return''}};
  }};

/* 4 紙飛機 */
const plane={id:'plane',cat:'act',name:'紙飛機',color:'#2ec4b6',desc:'往後拉再放開，用彈弓把飛機彈出去。按住螢幕機頭上揚、放開往下俯衝；引擎會自動噴射到油料用完。穿過光圈加速、沿路撿金幣，飛到目標距離就過關。金幣可以在「機庫」永久升級彈弓、機翼、引擎、油箱，越飛越遠。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><path d="M14 46L60 24L34 50L30 60Z" fill="#dfeaf7"/><path d="M14 46L60 24L32 44Z" fill="#fff"/><circle cx="56" cy="48" r="7" fill="none" stroke="#ffd166" stroke-width="3"/>',
  start(n,el,ui){const XA={},fc=FREE.run('plane');if(fc)n=24;
    const nE=AE(n),r=rng(n*211+9+(fc?fc.sd:0)),FX5=fc?5:1;let mk=0,goal=fc?fc.L[0][0]:Math.round(100+nE*6),wind=n<15?0:(r()-0.5)*Math.min(nE/2,45);
    let ph='aim',x=0,y=430,vx=0,vy=0,a=0,s=0,best=0,trail=[];
    /* 對照原作 Flight Master／Epic Plane Evolution：彈弓發射、引擎油料、撿金幣、機庫永久升級（彈弓、機翼、引擎、油箱） */
    const PK2='puzzlebox.plane',HG=[['sling','彈弓','發射更有力'],['wing','機翼','掉得更慢、更會滑翔'],['engine','引擎','噴射推力更強'],['tank','油箱','噴射更久']];
    let sv;try{sv=JSON.parse(localStorage.getItem(PK2))||{}}catch(e){sv={}}sv.c=sv.c||0;sv.lv=sv.lv||{};const LV=k=>sv.lv[k]||0,cost=k=>Math.round(15*Math.pow(LV(k)+1,1.6));
    const saveP=()=>{try{localStorage.setItem(PK2,JSON.stringify(sv))}catch(e){}};let fuel=1+.7*LV('tank'),fmax=fuel,got=0,shop=false;
    const coins=[];{const cr=rng(n*17+5);for(let i=0;i<140*FX5;i++)coins.push({x:300+i*(90+cr()*120),y:110+cr()*330,hit:0})}
    const finish=()=>{const earn=got+Math.floor(best/15);sv.c+=earn;saveP();return earn};
    // v18：第3章起上升氣流柱（飛進綠色螺旋會被免費抬升）
    const UPD=[];if(n>=20)for(let i=0;i<30*FX5;i++)UPD.push({x:900+i*(700+r()*500)});
    /* v22 企劃①：雷雨雲（第 3 章起）：飛進去會被往下壓、掉速 */
    const STM=[];if(n>=20)for(let i=0;i<26*FX5;i++)STM.push({x:1400+i*(800+r()*600),y:90+r()*220});
    /* v21 企劃②：連穿 3 個光圈觸發超音速衝刺（第 2 章起） */
    let combo=0,lastRing=-1,sonic=0;
    const rings=[],birds=[];let rocket=0;for(let i=0;i<60*FX5;i++){rings.push({x:500+i*(260+r()*200),y:120+r()*280,hit:0,rb:i%5===3});if(n>=8&&r()<0.4+nE*0.006)birds.push({x:700+i*(300+r()*250),y:100+r()*320,hit:0})}
    const A=arena(el,{
      up(px,py,dx,dy){if(ph!=='aim')return;
        if(shop){HG.forEach(([k],i)=>{if(inR(px,py,[40,150+i*84,320,72])){if(LV(k)>=6)return;const c0=cost(k);if(sv.c>=c0){sv.c-=c0;sv.lv[k]=LV(k)+1;saveP();fuel=fmax=1+.7*LV('tank');beep(990,0.1);PX.burst(200,186+i*84,'#ffd166',16,160,3)}else{beep(200,0.1);JOY.pop('金幣不夠','#ff6f61',`要 ${c0} 金幣`)}}});if(inR(px,py,[130,500,140,48]))shop=false;return}
        if(inR(px,py,[288,46,100,36])&&hyp(dx,dy)<15){shop=true;beep(600,0.05);return}
        const d=Math.min(hyp(dx,dy),140);if(d<15)return;s=d*3.6*(1+.08*LV('sling'))+rocket;rocket=0;a=Math.atan2(-dy,-dx);a=clamp(a,-1.3,0.6);ph='fly';beep(500,0.1)},
      update(dt){
        if(ph!=='fly')return;
        if(A.ptr.down)a-=1.7*dt;else a+=0.9*dt;a=clamp(a,-1.1,1.2);
        s+= (Math.sin(a)*260-0.06*s)*dt+wind*dt;if(fuel>0){fuel-=dt;s+=(110+35*LV('engine'))*dt;if(Math.random()<.5)PX.burst(120-8,y+2,'#ffb347',1,60,2)}if(s<60){a+=2*dt}s=clamp(s,30,900);
        x+=Math.cos(a)*s*dt;y+=Math.sin(a)*s*dt+35*(1-.09*LV('wing'))*dt;
        coins.forEach(q=>{if(!q.hit&&hyp(q.x-x,q.y-y)<26){q.hit=1;got++;beep(1500,0.04,'sine',0.03)}});if(y<20){y=20;a=Math.max(a,0)}
        for(const q of STM)if(Math.abs(q.x-x)<60&&Math.abs(q.y-y)<40){a+=3*dt;s=Math.max(120,s-260*dt);if(!q.hit){q.hit=1;PX.txt(120,y-30,'雷雨雲！被壓下去','#c8b8ff',18);beep(110,0.3,'sawtooth',0.05)}}
        for(const u of UPD)if(Math.abs(u.x-x)<45){a-=2.4*dt;s+=60*dt;if(!u.hit){u.hit=1;PX.txt(120,y-30,'上升氣流！','#7dffcf',18);beep(740,0.1,'sine',0.04)}}
        trail.push([x,y]);if(trail.length>40)trail.shift();
        if(sonic>0){sonic-=dt;a=0;s=Math.max(s,700);y-=35*dt}
        rings.forEach((g,gi)=>{if(!g.hit&&g.x<x-40&&gi>lastRing){lastRing=gi;combo=0}});
        rings.forEach((g,gi)=>{if(!g.hit&&hyp(g.x-x,g.y-y)<30){g.hit=1;lastRing=gi;if(n>=10&&++combo>=3){combo=0;sonic=1.5;JOY.pop('超音速衝刺！','#7dd8ff','連穿 3 個光圈')}s+=g.rb?320:140;PX.ring(g.x-Math.max(0,x-120),g.y,g.rb?'#ff9fd2':'#ffd166',g.rb?60:34);beep(g.rb?1320:880,0.1,'sine',0.06);if(g.rb){PX.txt(g.x-Math.max(0,x-120),g.y-40,'彩虹光圈！超級加速','#ffd166',20);beep(1568,0.12,'sine',0.05,0.08)}}});
        birds.forEach(b=>{b.x-=40*dt;if(!b.hit&&hyp(b.x-x,b.y-y)<22){b.hit=1;s*=0.5;a=0.5;beep(150,0.15,'sine',0.06)}});
        best=x/10;if(fc&&best>=goal&&mk<fc.L.length){const q=fc.L[mk++];JOY.pop('飛過'+q[1]+'！','#ffd166',`${q[0]} 公尺`);[660,880,1175].forEach((f,i)=>beep(f,.12,'sine',.05,i*.08));goal=mk<fc.L.length?fc.L[mk][0]:1e6}
        if(y>=560){const m=Math.round(best),e=finish();if(fc){fc.sc=[m,got,e,sv.c];return A.end(ui,m>=150,m>=1500?3:m>=600?2:1,`飛了 ${m} 公尺，賺 ${e} 金幣`,'著陸了')}best>=goal?A.end(ui,true,lvStars(best/goal,1.35,1.15),`飛了 ${m} 公尺，賺 ${e} 金幣`):A.end(ui,false,0,`飛了 ${m} 公尺，目標 ${goal} 公尺。賺了 ${e} 金幣，去機庫升級再飛`,'墜落了')}
      },
      draw(c){
        const cam=Math.max(0,x-120);
        if(GX11.on()){GX11.plane(c,A,{ph,x,a,y,cam,UPD,STM,rings,birds,coins,trail,goal,best,fuel,fmax,gold:sv.c+got,bank:sv.c,wind,sonic,rocket,shop,HG,LV,cost,_:XA});return}
        scene(c,'plane');
        STM.forEach(q=>{const sx=q.x-cam;if(sx<-90||sx>490)return;[[-36,6,30],[-10,-8,36],[22,0,32],[44,10,24]].forEach(([dx,dy,r0])=>D.ci(c,sx+dx,q.y+dy,r0,'#4a4f6a'));[[-24,-14,22],[8,-20,24]].forEach(([dx,dy,r0])=>D.ci(c,sx+dx,q.y+dy,r0,'#6a7090'));if(Math.sin(A.t*7+q.x)>.92){c.strokeStyle='#fff6a0';c.lineWidth=3;c.beginPath();c.moveTo(sx,q.y+30);c.lineTo(sx-8,q.y+52);c.lineTo(sx+4,q.y+52);c.lineTo(sx-6,q.y+78);c.stroke()}});
        UPD.forEach(u=>{const sx=u.x-cam;if(sx<-60||sx>460)return;c.save();c.globalAlpha=.22;const g=c.createLinearGradient(sx-45,0,sx+45,0);g.addColorStop(0,'#7dffcf00');g.addColorStop(.5,'#7dffcf');g.addColorStop(1,'#7dffcf00');c.fillStyle=g;c.fillRect(sx-45,0,90,640);c.globalAlpha=.6;c.strokeStyle='#d8fff0';c.lineWidth=2;for(let k=0;k<6;k++){const yy=((k*110-A.t*160)%660+660)%660;c.beginPath();c.ellipse(sx,yy,30,8,0,0,7);c.stroke()}c.restore()});
        const ridge=(k,base,amp,col,f)=>{c.beginPath();c.moveTo(0,640);for(let sx=0;sx<=400;sx+=8){const w=(sx+cam*k)*f;c.lineTo(sx,base-amp*(Math.sin(w)*.5+Math.sin(w*2.3+1)*.3+Math.sin(w*5.1)*.12+.5))}c.lineTo(400,640);c.closePath();c.fillStyle=col;c.fill()};
        ridge(.08,470,170,'#5a3a7a',.007);
        c.save();c.globalAlpha=.55;c.fillStyle='#ffd9e8';for(let i=0;i<6;i++){const qx=((i*230-cam*.25)%1380+1380)%1380-180,qy=70+(i*53)%170;[[0,0,26],[24,6,20],[-24,7,18],[10,-12,18]].forEach(([a,b,s])=>{c.beginPath();c.arc(qx+a,qy+b,s,0,7);c.fill()})}c.restore();
        ridge(.22,520,120,'#40285e',.011);ridge(.5,565,70,'#2a1a40',.02);
        D.rr(c,0,560,400,80,0,'#1c3a2c');c.save();c.translate(-(cam%64),0);c.fillStyle=pattern(c,'pgrass',64,80,(q,w,h)=>{q.fillStyle='#1c3a2c';q.fillRect(0,0,w,h);q.fillStyle='#2d5a3c';q.fillRect(0,0,w,8);q.strokeStyle='#3f7a4a';q.lineWidth=2;for(let i=0;i<8;i++){q.beginPath();q.moveTo(i*8+2,8);q.lineTo(i*8+4,0);q.stroke()}q.fillStyle='#ffd166';q.beginPath();q.arc(20,22,2,0,7);q.fill();q.fillStyle='#ff9fd2';q.beginPath();q.arc(48,40,2,0,7);q.fill()});c.fillRect(0,560,464,80);c.restore();
        const gx=goal*10-cam;if(gx<440){D.ln(c,gx,560,gx,380,4,'#e8f1ff');for(let i=0;i<4;i++)for(let j=0;j<3;j++)D.rr(c,gx+2+i*9,380+j*9+Math.sin(A.t*5+i)*2,9,9,0,(i+j)%2?'#0a1222':'#fff');D.tx(c,'目標',gx,365,14,'#ffd166')}
        rings.forEach(q=>{const sx=q.x-cam;if(sx>-40&&sx<440&&!q.hit){SP.glow(c,sx,q.y,40,'#ffd166',.45);c.beginPath();c.ellipse(sx,q.y,13,28,0,0,7);c.lineWidth=8;c.strokeStyle=q.rb?`hsl(${A.t*240%360},80%,45%)`:'#b8860b';c.stroke();c.lineWidth=4;c.strokeStyle=q.rb?`hsl(${(A.t*240+60)%360},95%,72%)`:'#ffe08a';c.stroke();SP.star(c,sx+12*Math.cos(A.t*3),q.y-26*Math.sin(A.t*3),4,'#fff',A.t)}});
        coins.forEach(q=>{const sx=q.x-cam;if(q.hit||sx<-20||sx>420)return;const w=Math.abs(Math.cos(A.t*4+q.x));c.beginPath();c.ellipse(sx,q.y,9*w+1,9,0,0,7);c.fillStyle='#ffd166';c.fill();c.lineWidth=2;c.strokeStyle='#b8860b';c.stroke()});
        birds.forEach(b=>{const sx=b.x-cam;if(sx>-40&&sx<440){const fw=Math.sin(A.t*14+b.y)*9,col=b.hit?'#5d7391':'#ff6f61';
          SP.poly(c,[[sx-2,b.y-2],[sx+8,b.y-4-fw],[sx+16,b.y-3-fw*1.2]],shade(col,-.2));c.beginPath();c.ellipse(sx,b.y,13,8,0,0,7);c.fillStyle=col;c.fill();D.ci(c,sx-9,b.y-4,6,col);SP.poly(c,[[sx-14,b.y-5],[sx-21,b.y-3],[sx-14,b.y-1]],'#ffd166');
          D.ci(c,sx-10,b.y-6,2,'#0a1222');SP.poly(c,[[sx+11,b.y],[sx+20,b.y-5],[sx+20,b.y+5]],shade(col,-.3));SP.poly(c,[[sx-4,b.y],[sx+4,b.y+4+fw],[sx+12,b.y+2+fw]],shade(col,.25))}});
        if(trail.length>1){c.beginPath();trail.forEach((p,i)=>i?c.lineTo(p[0]-cam,p[1]):c.moveTo(p[0]-cam,p[1]));c.lineWidth=3;c.strokeStyle='#ffffff55';c.lineCap='round';c.lineJoin='round';c.stroke()}
        const px=ph==='aim'?120:x-cam,py=ph==='aim'?430:y;
        if(ph==='aim'){D.rr(c,112,440,16,120,4,'#6b4a2e');D.ln(c,120,446,104,422,6,'#6b4a2e');D.ln(c,120,446,136,422,6,'#6b4a2e');
          let bx=px,by=py;if(A.ptr.down){const dx=A.ptr.x-A.ptr.sx,dy=A.ptr.y-A.ptr.sy,d=Math.min(hyp(dx,dy),140)/(hyp(dx,dy)||1);bx=px+dx*d*.5;by=py+dy*d*.5;D.ln(c,px,py,px-dx,py-dy,3,'#ffffffaa')}
          D.ln(c,104,422,bx,by,2.5,'#ffe1d6');D.ln(c,136,422,bx,by,2.5,'#ffe1d6')}
        c.save();c.translate(px,py);c.rotate(ph==='aim'&&A.ptr.down?Math.atan2(-(A.ptr.y-A.ptr.sy),-(A.ptr.x-A.ptr.sx)):a);
        SP.shadow(c,0,16,14,3,.2);SP.poly(c,[[24,0],[-16,-14],[-8,0]],'#ffffff','#9fb4d0',1.2);SP.poly(c,[[24,0],[-8,0],[-16,13]],'#d8e4f0','#9fb4d0',1.2);SP.poly(c,[[24,0],[-12,2],[-10,6]],'#b8c8dc');D.ln(c,22,0,-10,0,1,'#9fb4d0');c.restore();
        D.rr(c,12,10,190,26,13,'#0a1222aa');D.tx(c,`${Math.round(best)} / ${goal} 公尺`,24,23,15,'#fff','left');if(wind)D.tx(c,`風 ${wind>0?'順':'逆'}`,380,24,14,'#ffd166','right');
        D.rr(c,12,40,190,22,11,'#0a1222aa');D.bar(c,20,47,110,8,fuel/fmax,'#ffb347');D.tx(c,`油料・金幣 ${sv.c+got}`,136,51,11,'#ffd166','left');
        if(ph==='aim'&&!shop)D.btn(c,288,46,100,36,'機庫','#ffd166');
        if(shop){c.save();c.fillStyle='#0a1222ee';c.fillRect(0,0,400,640);c.restore();D.tx(c,'機庫・永久升級',200,100,22,'#ffe6a8');D.tx(c,`金幣 ${sv.c}`,200,128,15,'#ffd166');
          HG.forEach(([k,nm,dd],i)=>{const y0=150+i*84,mx=LV(k)>=6;D.rr(c,40,y0,320,72,14,'#1f3150');D.tx(c,`${nm} Lv.${LV(k)}`,60,y0+24,17,'#fff','left');D.tx(c,dd,60,y0+50,12,'#9fb4d0','left');D.btn(c,250,y0+16,96,40,mx?'滿級':cost(k)+' 金',mx?'#3a4a66':sv.c>=cost(k)?'#ffd166':'#5a4a3a')});
          D.btn(c,130,500,140,48,'回去發射','#4cc9f0');return}
        if(ph==='aim')D.tx(c,'往左下拉再放開發射',200,200,18,'#fff');
        else if(A.t<6&&best<40)D.tx(c,'按住抬頭，放開俯衝',200,200,18,'#fff');
        if(rocket&&ph==='aim')D.tx(c,'火箭已裝好，發射時加速！',200,236,15,'#ffd166');
      }});
    return{destroy:A.stop,giftAt:[4,9],gift(){if(A.done)return'';if(ph==='fly'){s+=380;a=Math.min(a,-0.25);PX.burst(120,y,'#ff9f80',24,200,4)}else rocket=380;return'火箭推進器'}};
  }};

/* 5 塗色大戰 */
const paint={id:'paint',cat:'act',name:'塗色大戰',color:'#4cc9f0',desc:'開打前從卡池挑 6 張組成牌組，手上隨時有 4 張輪替。點卡再點下半部派兵或蓋建築：士兵往上走把格子塗成藍色、碰到紅兵互相抵消；砲塔會一直往前噴漆，加倍門讓穿過的兵變兩倍；冰凍和潑漆是法術。時間到藍色多就贏，差不多時進入延長賽。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><rect x="12" y="12" width="52" height="24" rx="3" fill="#ff6f61"/><rect x="12" y="38" width="52" height="26" rx="3" fill="#4cc9f0"/><rect x="34" y="28" width="8" height="18" fill="#4cc9f0"/>',
  start(n,el,ui){const XA={},fc=FREE.run('paint');if(fc)n=fc.v;const nE=fc?fc.nE:AE(n);
    /* 對照原作 Color Clash!!：出戰帶 6 張牌（單位＋建築＋法術）、能量、手牌輪替、延長賽；強化：牌組存檔、對手招牌戰術 */
    const C=10,R=14,cs=40,T=40,cards=[{k:'衝鋒',cost:2,sp:150,hp:1,f:'#4cc9f0',ic:'劍',d:'跑最快|塗一直線'},{k:'坦克',cost:4,sp:70,hp:3,f:'#2ec4b6',ic:'盾',d:'3 條命|擋得住'},{k:'炸彈',cost:5,sp:100,hp:1,bomb:1,f:'#b388ff',ic:'炸彈',d:'撞到就炸|3×3'}];
    /* v21 企劃①：染缸大史萊姆（第 2 章起）走到中線自爆染 5×5 */
    if(n>=10)cards.push({k:'染缸',cost:6,sp:60,hp:4,vat:1,f:'#ffd166',ic:'藥水',d:'走到中線|炸開 5×5'});
    cards.push({k:'砲塔',cost:4,bld:'tur',f:'#ff9f40',ic:'弓',d:'往前噴漆|撐 16 秒'},{k:'加倍門',cost:3,bld:'gate',f:'#7ee0c3',ic:'速',d:'穿過的兵|變 2 隻'},{k:'冰凍',cost:3,spell:'ice',f:'#bfefff',ic:'盾',d:'紅兵全停|3 秒'},{k:'潑漆',cost:3,spell:'splash',f:'#ff9fd2',ic:'炸彈',d:'任一處|塗 3×3'});
    const DK='puzzlebox.paintdeck';let deck=(()=>{try{const d=JSON.parse(localStorage.getItem(DK));if(Array.isArray(d)&&d.length===6&&d.every(i=>i<cards.length))return d}catch(e){}const d0=[0,1,2,4,5,7].filter(i=>i<cards.length);for(let i=0;d0.length<6&&i<cards.length;i++)if(!d0.includes(i))d0.push(i);return d0})();
    const UC=cards.filter(q=>!q.bld&&!q.spell);let hand=[],queue=[],phase='deck',ot=0,bld=[];const dealHand=()=>{const sh=deck.slice();hand=sh.slice(0,4);queue=sh.slice(4)};
    /* v21 企劃②：中央圖騰（第 3 章起）；企劃③：冰封角落（第 4 章起） */
    const TOT=n>=20?{x:4,y:6,cd:0,fire:0}:null,FZ=new Float32Array(C*R);let fzT=0;
    const g=Array(C*R).fill(0);for(let x=0;x<C;x++){g[x]=-1;g[(R-1)*C+x]=1}
    /* v24 工坊升級＋對手戰術個性 */const pk=k=>PK('paint',k);if(pk('tank'))cards[1].hp+=pk('tank');if(pk('bomb')>=3)cards[2].cost=4;
    const STY=[['rush','衝鋒型','一直派快兵亂衝'],['mirror','盯防型','專門派兵擋你那一欄'],['bomber','轟炸型','愛丟炸彈炸你塗好的地'],['turtle','存錢型','存滿能量一次派一大波'],['flank','側翼型','從兩邊包抄']],sty=fc?STY[fc.st]:n<5?STY[1]:STY[n%5];let wave=0;
    let me=[],foe=[],en=5+pk('cap')*1.5,een=5,sel=0,left=T,ai=1,buck=null,buckT=7-pk('buck');
    const spawn=(arr,col,card,dir)=>arr.push({x:col*cs+cs/2,y:dir<0?R*cs-cs/2:cs/2,dir,hp:card.hp,sp:card.sp,bomb:card.bomb,vat:card.vat});
    const setG=(i,v)=>{if(v<0&&FZ[i]>0)return;g[i]=v};
    const paintAt=(u,v)=>{const cx=Math.floor(u.x/cs),cy=Math.floor(u.y/cs);if(cy>=0&&cy<R&&cx>=0&&cx<C)setG(cy*C+cx,v)};
    const boom=(u,v,rr=1)=>{const cx=Math.floor(u.x/cs),cy=clamp(Math.floor(u.y/cs),0,R-1);for(let dy=-rr;dy<=rr;dy++)for(let dx=-rr;dx<=rr;dx++){const X=cx+dx,Y=cy+dy;if(X>=0&&Y>=0&&X<C&&Y<R)setG(Y*C+X,v)}};
    /* v41 介面重做：上方比分列、中間棋盤（依螢幕自動縮放）、下方能量格＋大手牌；新手引導與操作回饋 */
    const BW=C*cs,BH=R*cs,MID=BH*0.45;let LY={k:1,ox:0,oy:64,hy:0},played=0,msg=null,flash=0,coach=n<3;
    const lay=()=>{const H=A.H,hud=H>700?76:60,pan=H>700?168:138,av=H-hud-pan-10,k=Math.min(1,av/BH,388/BW);LY={k,ox:(400-BW*k)/2,oy:hud+Math.max(0,(av-BH*k)/2)+4,hy:H-pan,hud,pan};return LY};
    const bx=x=>LY.ox+x*LY.k,by=y=>LY.oy+y*LY.k;
    const pb=(x,y,...r)=>PX.burst(bx(x),by(y),...r),pt=(x,y,t,col,z)=>PX.txt(bx(x),by(y),t,col,z);
    const say=(t,col)=>{msg={t,col:col||'#ffd166',l:1.6};beep(300,0.06,'sine',0.04)};
    const cardR=i=>{const w=90,gap=(400-8*2-w*4)/3,h=LY.pan>140?102:84;return[8+i*(w+gap),LY.hy+LY.pan-h-16,w,h]};
    const DCOL=4,deckR=i=>{const n0=cards.length,rows=Math.ceil(n0/DCOL),w=88,h=138,gy=14,top=Math.max(118,(A.H-rows*(h+gy)-110)/2+30);const inRow=Math.min(DCOL,n0-Math.floor(i/DCOL)*DCOL),x0=(400-inRow*w-(inRow-1)*8)/2;return[x0+(i%DCOL)*(w+8),top+Math.floor(i/DCOL)*(h+gy),w,h]};
    const goR=()=>{const r=deckR(cards.length-1);return[100,Math.min(A.H-70,r[1]+r[3]+26),200,54]};
    const A=arena(el,{tall:1,
      up(x,y){lay();
        if(phase==='deck'){for(let i=0;i<cards.length;i++)if(inR(x,y,deckR(i))){const k=deck.indexOf(i);if(k>=0)deck.splice(k,1);else if(deck.length<6)deck.push(i);else say('已經 6 張了，先點掉一張');beep(500,0.04);return}
          if(inR(x,y,goR())){if(deck.length===6){try{localStorage.setItem(DK,JSON.stringify(deck))}catch(e){}dealHand();phase='play';A.t0=A.t;beep(880,0.1)}else say('還要再挑 '+(6-deck.length)+' 張')}return}
        if(buck&&hyp(x-bx(buck.x),y-by(buck.y))<36*LY.k+6){const cx=Math.floor(buck.x/cs),cy=Math.floor(buck.y/cs);for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const X=cx+dx,Y=cy+dy;if(X>=0&&Y>=0&&X<C&&Y<R)g[Y*C+X]=1}
          pb(buck.x,buck.y,'#4cc9f0',30,240,4);pt(buck.x,buck.y-30,'潑漆！','#ffd166',22);beep(520,0.2,'sine',0.06);buck=null;return}
        if(y>=LY.hy){for(let i=0;i<4;i++)if(inR(x,y,cardR(i))){sel=i;beep(500,0.04);return}return}
        const lx=(x-LY.ox)/LY.k,ly=(y-LY.oy)/LY.k;if(lx<0||lx>=BW||ly<0||ly>=BH)return;
        const cd=cards[hand[sel]];if(en<cd.cost){say(`能量不夠：${cd.k}要 ${cd.cost}，等一下就回滿`,'#9be7ff');return}
        const cx=clamp(Math.floor(lx/cs),0,C-1),cy=clamp(Math.floor(ly/cs),0,R-1);
        const mine=ly>MID;if(!cd.spell&&!mine){flash=1;say('只能放在下半部的藍色區','#9be7ff');return}
        if(cd.bld){if(bld.some(b=>b.x===cx&&b.y===cy))return;bld.push({t:cd.bld,x:cx,y:cy,v:1,hp:3,cd:.5,l:cd.bld==='tur'?16:12})}
        else if(cd.spell==='ice'){foe.forEach(u=>u.fz=3);pb(200,200,'#bfefff',40,260,4);pt(200,200,'冰凍！','#bfefff',24)}
        else if(cd.spell==='splash'){boom({x:cx*cs+cs/2,y:cy*cs+cs/2},1);pb(cx*cs+cs/2,cy*cs+cs/2,'#4cc9f0',26,220,4)}
        else spawn(me,cx,cd,-1);
        pb(cx*cs+cs/2,cy*cs+cs/2,cd.f,10,140,3);played++;
        en-=cd.cost;const used=hand[sel];hand[sel]=queue.shift();queue.push(used);beep(600,0.05)
      },
      update(dt){
        if(msg&&(msg.l-=dt)<=0)msg=null;flash=Math.max(0,flash-dt*1.5);
        if(phase==='deck')return;
        left-=dt;if(buck&&(buck.l-=dt)<=0)buck=null;
        for(const b of bld){b.l-=dt;if(b.t==='tur'&&(b.cd-=dt)<=0){b.cd=1.5;for(let k=1;k<=3;k++){const yy=b.y-k*b.v;if(yy>=0&&yy<R)setG(yy*C+b.x,b.v)}const tg=(b.v>0?foe:me).find(u=>Math.abs(u.x-(b.x*cs+cs/2))<cs/2&&(b.v>0?u.y<b.y*cs&&u.y>b.y*cs-cs*4:u.y>b.y*cs&&u.y<b.y*cs+cs*4));if(tg){tg.hp--;if(tg.hp<=0)tg.dead=1}pb(b.x*cs+cs/2,b.y*cs,b.v>0?'#4cc9f0':'#ff6f61',6,120,2)}
          if(b.t==='gate')(b.v>0?me:foe).forEach(u=>{if(!u.dup&&!u.bomb&&!u.vat&&Math.abs(u.x-(b.x*cs+cs/2))<cs/2&&Math.abs(u.y-(b.y*cs+cs/2))<cs/2){u.dup=1;const nx=b.x<C-1?u.x+cs:u.x-cs;(b.v>0?me:foe).push({...u,x:nx,dup:1});pt(u.x,u.y-16,'×2','#7ee0c3',16)}});
          (b.v>0?foe:me).forEach(u=>{if(!u.dead&&Math.abs(u.x-(b.x*cs+cs/2))<cs*.6&&Math.abs(u.y-(b.y*cs+cs/2))<cs*.6){b.hp-=u.hp;u.dead=1;pb(b.x*cs+cs/2,b.y*cs+cs/2,'#fff',8,120,2)}})}
        bld=bld.filter(b=>b.l>0&&b.hp>0);
        if((buckT-=dt)<=0){buckT=9+Math.random()*4-pk('buck')*1.5;buck={x:(1+Math.floor(Math.random()*(C-2)))*cs+cs/2,y:(1+Math.floor(Math.random()*5))*cs+cs/2,l:4};beep(1175,0.1,'sine',0.05)}
        en=Math.min(10,en+dt*(1+.08*pk('regen'))*(ot?2:1));een=Math.min(10,een+dt*(0.75+nE*0.012));
        if((ai-=dt)<=0){ai=0.4;const t=sty[0];
          if(t==='turtle'){if(een>=9.5){een-=8;wave++;const c0=Math.floor(Math.random()*(C-2));for(let k=0;k<3;k++)spawn(foe,c0+k,cards[1],1);pt(200,40,'存錢型：一大波坦克！','#ff8fa3',16)}}
          else{const cd=t==='rush'?(Math.random()<.75?cards[0]:pick(Math.random,UC)):t==='bomber'?(Math.random()<.5?cards[2]:pick(Math.random,UC)):pick(Math.random,UC);
            if(een>=cd.cost&&Math.random()<0.6){een-=cd.cost;let col=Math.floor(Math.random()*C);
              if(t==='mirror'&&me.length&&Math.random()<Math.min(0.85,.3+nE*0.02))col=Math.floor(pick(Math.random,me).x/cs);
              if(t==='bomber'&&cd.bomb){let bc=0,bv=-1;for(let x=0;x<C;x++){let v=0;for(let y=0;y<R;y++)if(g[y*C+x]>0)v++;if(v>bv){bv=v;bc=x}}col=bc}
              if(t==='flank')col=(wave++%2)?Math.floor(Math.random()*2):C-1-Math.floor(Math.random()*2);
              spawn(foe,col,cd,1)}
            if((t==='turtle'||t==='mirror')&&n>=3&&een>=4&&Math.random()<.08&&bld.filter(b=>b.v<0).length<2){een-=4;bld.push({t:'tur',x:1+Math.floor(Math.random()*(C-2)),y:2+Math.floor(Math.random()*3),v:-1,hp:3,cd:1,l:16});pt(200,60,'對手蓋了砲塔！','#ff8fa3',15)}
            if(t==='rush'&&n>=3&&een>=3&&Math.random()<.06&&!bld.some(b=>b.v<0)){een-=3;bld.push({t:'gate',x:2+Math.floor(Math.random()*(C-4)),y:4,v:-1,hp:3,cd:0,l:12})}}}
        for(const [arr,v] of [[me,1],[foe,-1]])for(const u of arr){if(u.fz>0){u.fz-=dt;continue}u.y+=u.dir*u.sp*dt;paintAt(u,v);if(v>0&&pk('trail')&&Math.random()<.04*pk('trail'))paintAt({x:u.x+(Math.random()<.5?-cs:cs),y:u.y},v);if(u.vat&&u.y<R*cs*.5){u.dead=1;boom(u,1,2);pb(u.x,u.y,'#4cc9f0',40,260,5);pt(u.x,u.y-30,'大染缸！','#ffd166',22);beep(330,0.3,'sine',0.07)}if(u.y<0||u.y>R*cs){u.dead=1;if(u.bomb)boom({x:u.x,y:clamp(u.y,0,R*cs-1)},v,v>0&&pk('bomb')>=2?2:1)}}
        if(TOT){TOT.cd-=dt;TOT.fire=Math.max(0,TOT.fire-dt);const nb=[[0,-1],[0,1],[-1,0],[1,0]].map(([dx,dy])=>g[(TOT.y+dy)*C+TOT.x+dx]);
          if(TOT.cd<=0&&(nb.every(v=>v>0)||nb.every(v=>v<0))){const v=nb[0];TOT.cd=6;TOT.fire=.6;TOT.v=v;
            for(let y2=0;y2<R;y2++)for(const xx of [TOT.x-1,TOT.x,TOT.x+1])if(v>0?y2<TOT.y:y2>TOT.y)setG(y2*C+xx,v);
            (v>0?foe:me).forEach(u=>{if(Math.abs(u.x-(TOT.x*cs+cs/2))<cs*1.6)u.dead=1});pt(TOT.x*cs+cs/2,TOT.y*cs-20,v>0?'圖騰雷射！':'敵方圖騰！',v>0?'#ffd166':'#ff6f61',20);beep(980,0.25,'square',0.05)}}
        if(n>=30){for(let i=0;i<C*R;i++)if(FZ[i]>0)FZ[i]-=dt;
          for(const cx of [0,C-2]){const ids=[cx,cx+1,C+cx,C+cx+1];if(ids.every(i=>g[i]>0&&!(FZ[i]>0))){for(let yy=0;yy<3;yy++)for(let xx=0;xx<3;xx++){const X=cx===0?xx:C-1-xx;FZ[yy*C+X]=10;g[yy*C+X]=1}pt(cx*cs+cs,60,'冰封領域 10 秒','#bfefff',18);beep(1320,0.2,'sine',0.05)}}}
        for(const a of me)for(const b of foe){if(!a.dead&&!b.dead&&Math.abs(a.x-b.x)<cs*0.6&&Math.abs(a.y-b.y)<cs*0.6){const h=Math.min(a.hp,b.hp);a.hp-=h;b.hp-=h;
          if(a.hp<=0){a.dead=1;if(a.bomb)boom(a,1,pk('bomb')>=2?2:1)}if(b.hp<=0){b.dead=1;if(b.bomb)boom(b,-1)}beep(240,0.05,'sine',0.04)}}
        me=me.filter(u=>!u.dead);foe=foe.filter(u=>!u.dead);
        if(left<=0){const B=g.filter(v=>v>0).length,Rr=g.filter(v=>v<0).length;
          if(!ot&&Math.abs(B-Rr)<=C*R*.04){ot=1;left=15;JOY.pop('延長賽！','#ffd166','差距太小，再打 15 秒，能量回復加倍');return}
          if(fc)fc.sc=[B,Rr];B>Rr?A.end(ui,true,lvStars(B/(B+Rr),0.62,0.55),`藍 ${B} 格 對 紅 ${Rr} 格`):A.end(ui,false,0,`藍 ${B} 格 對 紅 ${Rr} 格`,'紅隊贏了')}
      },
      draw(c){lay();if(GX11.on()){GX11.paint(c,A,{x:XA,LY,phase,cards,deck,deckR,goR,cardR,C,Rw:R,cs,MID,g,left,ot,en,sty,hand,queue,sel,flash,FZ,TOT,bld,me,foe,buck,msg,coach,played,t0:A.t0});return}const H=A.H,k=LY.k;
        D.rr(c,0,0,400,H,0,'#13213a');
        const pill=(t,x,y,z,col,bg)=>{c.font=`700 ${z}px -apple-system,"PingFang TC",system-ui,sans-serif`;const w=c.measureText(t).width+z*1.6;c.fillStyle=bg||'#0a1222d0';c.beginPath();c.roundRect(x-w/2,y-z*.95,w,z*1.9,z);c.fill();D.tx(c,t,x,y+1,z,col)};
        if(phase==='deck'){const r0=deckR(0);
          D.tx(c,'出戰前組牌',200,r0[1]-78,24,'#ffe6a8');D.tx(c,'點卡片挑 6 張帶上場，戰鬥中手上隨時有 4 張輪替',200,r0[1]-48,13,'#cfe0f5');
          pill(`已選 ${deck.length} / 6　（下次會記住）`,200,r0[1]-20,13,deck.length===6?'#7ee0c3':'#ffd166');
          cards.forEach((cd,i)=>{const [x,y,w,h]=deckR(i),on=deck.includes(i),kind=cd.bld?'建築':cd.spell?'法術':'士兵';c.save();if(!on)c.globalAlpha=.5;SP.card(c,x,y,w,h,cd.f,{ah:54});SP.icon(c,cd.ic,x+w/2,y+32,32);
            D.tx(c,cd.k,x+w/2,y+70,16,'#2a0f14');const dd=(cd.d||'').split('|');D.tx(c,dd[0]||'',x+w/2,y+90,11,'#3a1a14');D.tx(c,dd[1]||'',x+w/2,y+104,11,'#3a1a14');D.tx(c,kind,x+w/2,y+123,11,'#5a1a10');c.restore();
            D.ci(c,x+10,y+10,12,'#1d6fd6');D.tx(c,String(cd.cost),x+10,y+11,14,'#fff');
            if(on){c.lineWidth=4;c.strokeStyle='#ffd166';c.beginPath();c.roundRect(x-3,y-3,w+6,h+6,14);c.stroke();D.ci(c,x+w-8,y+8,11,'#ffd166');D.tx(c,'✓',x+w-8,y+9,14,'#2a0f14')}});
          const [gx,gy,gw,gh]=goR(),ok=deck.length===6;c.save();if(ok){const s=1+.03*Math.sin(A.t*5);c.translate(gx+gw/2,gy+gh/2);c.scale(s,s);c.translate(-gx-gw/2,-gy-gh/2)}D.btn(c,gx,gy,gw,gh,ok?'開戰！':'再挑 '+(6-deck.length)+' 張',ok?'#4cc9f0':'#3a4a66',ok?'#0a2236':'#cfe0f5');c.restore();
          D.tx(c,'藍色圓圈數字＝要花的能量',200,gy+gh+22,12,'#8fa6c4');
          if(msg){c.save();c.globalAlpha=Math.min(1,msg.l*2);pill(msg.t,200,gy-22,14,msg.col);c.restore()}
          return}
        /* ---- 上方比分列 ---- */
        const B=g.filter(v=>v>0).length,Rr=g.filter(v=>v<0).length,tot=C*R,hy0=LY.hud>70?14:8,bh=18;
        const tl=Math.max(0,Math.ceil(left)),hot=tl<=10;
        c.save();D.rr(c,10,hy0,380,bh+16,17,'#0a1222');D.rr(c,18,hy0+8,364*B/tot,bh,9,'#2a8fc0');D.rr(c,382-364*Rr/tot,hy0+8,364*Rr/tot,bh,9,'#c04a44');c.restore();
        D.ln(c,200,hy0+4,200,hy0+bh+12,2,'#ffffff55');
        D.tx(c,`藍 ${Math.round(B/tot*100)}%`,24,hy0+bh/2+8,13,'#e6f7ff','left');D.tx(c,`${Math.round(Rr/tot*100)}% 紅`,376,hy0+bh/2+8,13,'#ffe6e3','right');
        const ty=hy0+bh+16+(LY.hud>70?14:10);
        pill(`對手：${sty[1]}`,74,ty,12,'#ff9f8a');
        c.save();const pr=hot?1+.08*Math.sin(A.t*12):1;c.translate(200,ty);c.scale(pr,pr);pill(ot?`延長 ${tl}`:`⏱ ${tl} 秒`,0,0,15,hot?'#ff6f61':'#fff',hot?'#3a0f14e0':'#0a1222e0');c.restore();
        pill(`能量 ${Math.floor(en)}`,330,ty,12,'#9be7ff');
        /* ---- 棋盤 ---- */
        c.save();c.translate(LY.ox,LY.oy);c.scale(k,k);
        c.fillStyle='#0a1222';c.beginPath();c.roundRect(-6,-6,BW+12,BH+12,14);c.fill();
        const cd=hand.length?cards[hand[sel]]:null,zone=cd&&!cd.spell;
        for(let i=0;i<C*R;i++){const v=g[i],X=i%C*cs,Y=Math.floor(i/C)*cs;c.fillStyle=v>0?'#2a8fc0':v<0?'#c04a44':(Y>=MID?'#253c62':'#1e2f4e');c.beginPath();c.roundRect(X+1.5,Y+1.5,cs-3,cs-3,6);c.fill();
          if(v){c.fillStyle=v>0?'#5fc4f0':'#e2706a';c.fillRect(X+4,Y+3,cs-8,4);c.save();c.globalAlpha=.4;c.fillStyle=v>0?'#9fe4ff':'#ffb3ab';const s=(i*37)%5;c.beginPath();c.arc(X+12+s*3,Y+15+s,4+s%3,0,7);c.arc(X+26-s,Y+27-s,3.5,0,7);c.fill();c.restore()}}
        if(zone||flash){c.save();c.globalAlpha=flash?.25+.35*flash:.10+.06*Math.sin(A.t*4);c.fillStyle='#7fd8ff';c.fillRect(0,MID,BW,BH-MID);c.restore()}
        if(cd&&cd.spell){c.save();c.globalAlpha=.25+.15*Math.sin(A.t*5);c.strokeStyle=cd.f;c.lineWidth=4;c.beginPath();c.roundRect(-3,-3,BW+6,BH+6,12);c.stroke();c.restore()}
        c.save();c.setLineDash([10,8]);D.ln(c,0,MID,BW,MID,3,'#ffffff55');c.restore();
        if(A.t-(A.t0||0)<12||zone)pill('▼ 我方派兵區',BW/2,MID+16,11,'#bfeaff','#0a1222b0');
        for(let i=0;i<C*R;i++)if(FZ[i]>0){const X=i%C*cs,Y=Math.floor(i/C)*cs;c.save();c.globalAlpha=Math.min(.6,FZ[i]/3);D.rr(c,X+3,Y+3,cs-6,cs-6,6,'#dff6ff');c.restore()}
        if(TOT){const tx=TOT.x*cs+cs/2,ty2=TOT.y*cs+cs/2;SP.glow(c,tx,ty2,40,'#ffd166',.4+.2*Math.sin(A.t*4));D.rr(c,tx-9,ty2-22,18,40,5,'#8a5a14');D.rr(c,tx-12,ty2-26,24,10,4,'#ffd166');D.ci(c,tx,ty2-8,5,TOT.cd>0?'#5a4a3a':'#ff6f61');
          if(TOT.fire>0){c.save();c.globalAlpha=TOT.fire/.6;D.rr(c,tx-cs*1.5,TOT.v>0?0:ty2,cs*3,TOT.v>0?ty2:R*cs-ty2,8,TOT.v>0?'#ffe08a':'#ff8a80');c.restore()}}
        bld.forEach(b=>{const X=b.x*cs+cs/2,Y=b.y*cs+cs/2,col=b.v>0?'#4cc9f0':'#ff6f61';c.save();if(b.l<2)c.globalAlpha=.5+.5*Math.sin(A.t*20);if(b.t==='tur'){D.rr(c,X-14,Y-10,28,24,6,'#3a2a1a');D.ci(c,X,Y-4,11,col);D.rr(c,X-4,Y-(b.v>0?24:-6),8,18,3,'#2a0f14')}else{D.rr(c,X-18,Y-16,8,32,3,'#7ee0c3');D.rr(c,X+10,Y-16,8,32,3,'#7ee0c3');D.rr(c,X-18,Y-20,36,10,4,b.v>0?'#2ec4b6':'#c04a44');D.tx(c,'×2',X,Y+2,13,'#fff')}c.restore();
          D.bar(c,X-15,Y+16,30,4,b.l/(b.t==='tur'?16:12),col)});
        me.forEach(u=>{u.vat?SP.blob(c,u.x,u.y,19,'#ffd166',{kind:'slime'}):u.bomb?SP.icon(c,'炸彈',u.x,u.y,28):FIG(c,u.x,u.y+14,u.hp>1?34:28,u.hp>1?LK.knight:LK.hero,{pose:'walk',ph:((A.t*7+u.x*.1)|0)%2,key:'pm'});if(u.hp>1&&!u.bomb)D.tx(c,'♥'+u.hp,u.x,u.y+19,10,'#bff8ff')});
        foe.forEach(u=>{u.bomb?SP.icon(c,'炸彈',u.x,u.y,28):SP.blob(c,u.x,u.y,u.hp>1?15:12,u.hp>1?'#c1121f':'#ff6f61',{kind:'goblin'});if(u.hp>1&&!u.bomb)D.tx(c,'♥'+u.hp,u.x,u.y-19,10,'#ffd6d2');if(u.fz>0){c.save();c.globalAlpha=.6;D.rr(c,u.x-15,u.y-15,30,30,6,'#dff6ff');c.restore()}});
        if(buck){const kk=Math.min(1,buck.l);c.save();c.globalAlpha=kk;SP.glow(c,buck.x,buck.y,44,'#ffd166',.7);const yb=buck.y+Math.sin(A.t*8)*3;D.rr(c,buck.x-15,yb-13,30,28,6,'#ffd166');D.rr(c,buck.x-15,yb-13,30,8,4,'#4cc9f0');D.ln(c,buck.x-12,yb-15,buck.x+12,yb-15,2,'#0a1222');pill('點我！',buck.x,yb+28,11,'#ffd166');c.restore()}
        c.restore();
        /* 開場提示、教學手指 */
        const st=A.t-(A.t0||0),cy0=by(MID)-34;
        if(ot)pill('延長賽！能量回復加倍',200,cy0,15,'#ffd166');
        else if(st<3.2)pill(`對手是${sty[1]}：${sty[2]}`,200,by(BH*.25),14,'#ffd166');
        else if(buck&&st<16)pill('看到金色油漆桶就點它！',200,cy0,14,'#ffd166');
        if(coach&&played<2&&st>0.6&&!PAUSED){const r=cardR(sel),hx=played===0?bx(BW*.5):bx(BW*.3),hyy=by(BH*.75),ph=(A.t*1.2)%2,goC=ph<1;
          const fx=goC?r[0]+r[2]/2:hx,fy=goC?r[1]+r[3]*.45:hyy;
          c.save();c.globalAlpha=.9;c.strokeStyle='#ffd166';c.lineWidth=3;c.beginPath();c.arc(fx,fy,14+(ph%1)*16,0,7);c.globalAlpha=1-(ph%1);c.stroke();c.restore();
          c.save();c.translate(fx+8,fy+8);c.rotate(-.35);c.fillStyle='#fff';c.strokeStyle='#0a1222';c.lineWidth=2.5;c.beginPath();c.roundRect(-6,-2,12,26,6);c.fill();c.stroke();c.beginPath();c.roundRect(-11,14,22,22,7);c.fill();c.stroke();c.restore();
          pill(played===0?(goC?'① 點一張手牌':'② 再點藍色區放下去'):'再放一張！派越多塗越快',200,by(BH*.62),14,'#ffd166')}
        if(msg){c.save();c.globalAlpha=Math.min(1,msg.l*2);pill(msg.t,200,LY.hy-16,14,msg.col);c.restore()}
        /* ---- 下方能量＋手牌 ---- */
        const ey=LY.hy+(LY.pan>140?24:8),seg=10,sw=(384-9*3)/seg;
        for(let i=0;i<seg;i++){const f=clamp(en-i,0,1),x=8+i*(sw+3);D.rr(c,x,ey,sw,12,5,'#0a1222');if(f>0){c.fillStyle=f>=1?'#4fd8ff':'#2a7fa8';c.beginPath();c.roundRect(x,ey,sw*f,12,5);c.fill()}}
        if(cd){c.save();c.globalAlpha=.85;for(let i=0;i<cd.cost&&i<seg;i++){const x=8+i*(sw+3);c.strokeStyle=en>=cd.cost?'#ffffffcc':'#ffd16699';c.lineWidth=1.5;c.beginPath();c.roundRect(x+.5,ey+.5,sw-1,11,5);c.stroke()}c.restore()}
        const nx=queue[0]!==undefined?cards[queue[0]]:null;if(nx&&LY.pan>140)D.tx(c,`下一張：${nx.k}`,392,ey-11,12,'#8fa6c4','right');
        if(LY.pan>140)D.tx(c,'點手牌選卡 → 點棋盤放下',8,ey-11,12,'#8fa6c4','left');
        hand.forEach((ci,i)=>{const q=cards[ci],[x,y0,w,h]=cardR(i),on=i===sel,y=y0-(on?8:0),ok=en>=q.cost;
          if(on)SP.glow(c,x+w/2,y+h/2,w*.7,q.f,.35);
          c.save();if(!ok)c.globalAlpha=.55;SP.card(c,x,y,w,h,ok||on?q.f:'#4a5a76',{ah:Math.round(h*.52)});c.restore();
          if(!ok){c.save();c.fillStyle='#0a1222a0';c.beginPath();c.roundRect(x,y,w,h*(1-en/q.cost),12);c.fill();c.restore()}
          SP.icon(c,q.ic,x+w/2,y+h*.3,h>90?34:28);D.tx(c,q.k,x+w/2,y+h*.68,15,'#2a0f14');D.tx(c,q.bld?'建築':q.spell?'法術':'士兵',x+w/2,y+h*.86,10,'#5a1a10');
          D.ci(c,x+12,y+12,13,ok?'#1d6fd6':'#5a6a86');D.tx(c,String(q.cost),x+12,y+13,14,'#fff');
          if(on){c.lineWidth=3;c.strokeStyle='#fff';c.beginPath();c.roundRect(x-2,y-2,w+4,h+4,14);c.stroke()}});
      }});
    return{destroy:A.stop,gift(){if(A.done)return'';for(let k=0;k<3;k++){let bi=0,bv=-1;for(let i=0;i<C*R;i++){let v=0;const X=i%C,Y=(i/C)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const j=(Y+dy)*C+X+dx;if(X+dx>=0&&X+dx<C&&Y+dy>=0&&Y+dy<R&&g[j]<0)v++}if(v>bv){bv=v;bi=i}}
      boom({x:bi%C*cs+cs/2,y:Math.floor(bi/C)*cs+cs/2},1);pb(bi%C*cs+cs/2,Math.floor(bi/C)*cs+cs/2,'#4cc9f0',20,200,4)}return'三顆油漆炸彈炸成藍色'}};
  }};

