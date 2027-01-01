/* ===== 家庭聚會・接唱闖關（psing）：挑分類 → 官方影片放到一半停住 → 接下一句 → 繼續播對答案 =====
   歌詞不存在遊戲裡：答案就是影片接下去唱的那一句，對不對由在場的人判定。
   每關分數往上疊，第 2、5、8 關是保底；唱錯掉回保底、扣一次機會。 */
(()=>{const {def,shuf,pickN,one,nm,btn,load,save}=PT,{strip}=PT.GK,Y=PT.Y,R=Math.random;
document.body.insertAdjacentHTML('beforeend',`<style>
.pty .lad{display:grid;grid-template-columns:repeat(10,1fr);gap:3px}.pty .lad i{height:22px;border-radius:6px;background:#26314f;color:#a3abc6;font:800 12px/22px inherit;font-family:inherit;font-style:normal;text-align:center}.pty .lad i.s{box-shadow:inset 0 -3px 0 #7fb2ff}.pty .lad i.d{background:#2a8a5c;color:#fff}.pty .lad i.n{background:#ffd166;color:#3a2600}
.pty .scat{display:grid;grid-template-columns:1fr 1fr;gap:9px;width:100%}.pty .scat button{min-height:66px;border:0;border-radius:15px;background:#26314f;color:#f2f4fb;font:800 17px/1.3 inherit;font-family:inherit;padding:8px}.pty .scat small{display:block;font-size:13px;font-weight:600;color:#a3abc6}
</style>`);
const LAD=[100,200,400,800,1500,2500,4000,6000,8000,10000],SAFE=[2,5,8],safe=l=>l>=8?8:l>=5?5:l>=2?2:0,pt=l=>l?LAD[l-1]:0,sum=p=>pt(p.lv)+p.ok*50;/* 每唱對一首另外加 50，掉回保底也不會歸零 */
/* 暫停秒數寫 -1 的，畫面會先露出下一句，不拿來接唱 */
const pool=X=>PD.songs().filter(x=>x.pz>=0).concat(X.opt.bank===0?[]:PT.BANK.song.map(x=>Object.assign({c:'親友出的歌',h:''},x)));
const THEME=L=>{const T=[],add=(n,f)=>{const l=L.filter(f);if(l.length)T.push([n,l])},cn=x=>/^[\u4e00-\u9fff]+$/.test(x.n);
  for(const[c,n]of[['國語','國語歌'],['台語','台語歌'],['韓語','韓國流行'],['日語','日本流行'],['動漫','動漫主題曲'],['英語','英文金曲'],['親友出的歌','親友出的歌']])add(n,x=>x.c===c);
  const by={};L.forEach(x=>{if(x.a)(by[x.a]=by[x.a]||[]).push(x)});for(const a in by)if(by[a].length>2)add(a,x=>x.a===a);
  add('歌名兩個字',x=>cn(x)&&x.n.length===2);add('歌名三個字',x=>cn(x)&&x.n.length===3);add('歌名四個字',x=>cn(x)&&x.n.length===4);add('歌名有英文',x=>/[A-Za-z]/.test(x.n)&&x.c!=='英語');add('影劇和動畫的歌',x=>/《/.test(x.h||''));
  [[0,1999,'2000 年以前的歌'],[2000,2009,'2000 年代'],[2010,2100,'2010 年以後']].forEach(([a,b,n])=>add(n,x=>+x.y>=a&&+x.y<=b));return T};
/* 停的地方已經看著影片記好的，先出 */
const pick1=l=>{const z=load().pz||{},a=l.filter(x=>x.pz||z[x.id]);return one(a.length&&Math.random()<.7?a:l)};
const cats=(s,X)=>{const u=X.seats[s.at].uid||'';let L=pool(X).filter(x=>!s.used.includes(x.id)&&!(x.by&&x.by===u));if(L.length<6){s.used=[];L=pool(X).filter(x=>!(x.by&&x.by===u))}
  s.ph='cat';s.q=null;s.cat=pickN(THEME(L),6).map(([n,l])=>({n,k:l.length,id:pick1(l).id}))};
const songOf=(X,id)=>pool(X).find(x=>x.id===id);
const setQ=(s,X,id)=>{const x=songOf(X,id);s.used.push(id);s.q={id,n:x.n,a:x.a,y:x.y||'',bn:x.bn||'',st:x.st||0,pz:(load().pz||{})[id]||x.pz||0};s.ph='load';s.try=(s.try|0)+1;s.hp=-1};
const next=(s,X)=>{const live=i=>!X.seats[i].off&&s.p[i].life>0;if(s.p.some(p=>p.lv>=10)||s.k>=s.T||!s.p.some((p,i)=>live(i))){s.over={title:X.n===1?`${sum(s.p[0])} 分`:undefined,rank:s.p.map((p,i)=>({i,sc:sum(p),tx:`${sum(p)} 分・唱對 ${p.ok} 首`})).sort((a,b)=>b.sc-a.sc)};X.snd('win');return}
  do{s.at=(s.at+1)%X.n}while(!live(s.at));s.k++;cats(s,X)};
def('psing',{hold:(S,on)=>PT.holdSong(S,on),min:1,max:8,fill:1,plain:1,tl:0,keep:1,noFill:1,openHand:1,seat:0,solo1:1,tip:'先挑自己熟的分類，把「換一首」留到後面',
  init(X){const n=X.n,s={p:X.seats.map(()=>({lv:0,life:3,ok:0,re:1,sw:1,hp:1})),k:0,T:n===1?60:n*(X.opt.rd||5),at:-1,used:((load().seen||{}).si||[]).slice(0,40),res:null};next(s,X);return s},wait:()=>[],
  mum:v=>v.ph==='wait'&&v.at!==v.me&&!(v.hp>0)?{only:1,t:'先讓他自己唱，按「找人幫唱」才能打字'}:null,
  act(s,i,a,X){const dj=X.online?X.seats[i].id===1:true,me=X.online?i===s.at||dj:true,p=s.p[s.at];
    if(a.k==='cat'){if(s.ph!=='cat'||!me||!s.cat[a.v|0])return false;setQ(s,X,s.cat[a.v|0].id);const h=load().seen||{};h.si=s.used.slice(-40);save({seen:h});return}
    if(!dj)return false;
    if(a.k==='on'){if(s.ph!=='load')return false;s.ph='sing';return}
    if(a.k==='bust'){/* 影片壞掉，不算用掉換一首 */if(s.ph==='cat'||s.ph==='show')return false;X.cast({k:'pop',t:'這首播不出來，換一批',d:'',c:'#9cc8ff'});cats(s,X);return}
    if(a.k==='swap'){if(!p.sw||s.ph==='show'||s.ph==='cat'||s.ph==='check')return false;p.sw=0;cats(s,X);return}
    if(a.k==='hold'){if(s.ph!=='sing')return false;s.ph='wait';if(a.v>5&&a.m){s.q.pz=Math.round(a.v*10)/10;const z=load().pz||{};z[s.q.id]=s.q.pz;save({pz:z})}X.snd('tick');return}
    if(a.k==='re'){if(s.ph!=='wait'||!p.re)return false;p.re=0;s.ph='sing';s.rp=(s.rp|0)+1;return}
    if(a.k==='help'){if(s.ph!=='wait'||!p.hp)return false;p.hp=0;s.hp=1;X.say(s.at,'誰來幫我唱！');return}
    if(a.k==='rest'){if(s.ph!=='wait')return false;s.ph='check';return}
    if(a.k==='good'||a.k==='bad'){if(s.ph!=='check')return false;const old=p.lv;if(a.k==='good'){p.lv++;p.ok++;X.snd('win');s.res={ok:1,t:SAFE.includes(p.lv)?`${pt(p.lv)} 分，已經保底`:`升到 ${pt(p.lv)} 分`}}else{p.life--;p.lv=safe(p.lv);X.snd('bad');s.res={ok:0,t:(old===p.lv?`保住 ${pt(p.lv)} 分`:`掉回 ${pt(p.lv)} 分`)+(p.life?`，還有 ${p.life} 次機會`:'，機會用完了')}}s.ph='show';s.until=X.wait(X.online?6000:20000);return}
    if(a.k==='next'){if(s.ph!=='show')return false;next(s,X);return}
    return false},
  tick(s,X,t){if(s.over)return;if(X.seats[s.at].off&&s.ph==='cat'){next(s,X);return true}if(s.ph==='show'&&t>=s.until){next(s,X);return true}},
  view(s,i,X){const dj=X.online?X.seats[i].id===1:true;return{ph:s.ph,at:s.at,p:s.p,k:s.k,T:s.T,cat:s.ph==='cat'?s.cat.map(c=>[c.n,c.k]):[],q:s.q?{n:s.q.n,a:s.q.a,y:s.q.y,bn:s.q.bn,id:dj?s.q.id:'',st:s.q.st,pz:s.q.pz}:null,dj:dj?1:0,on:X.online?1:0,res:s.res,try:s.try,rp:s.rp|0,hp:s.hp,pick:!X.online||i===s.at||dj?1:0}},
  paint(v,S){const p=v.p[v.at],A=S.seats[v.at].nm,one1=v.p.length===1,q=v.q,you=v.on&&v.at===v.me?'你':A;
    const top=`<div class="hd"><b>${one1?`第 ${v.k} 首`:`第 ${Math.min(v.k,v.T)}／${v.T} 首`}</b><span>機會 ${p.life}</span></div>`+(one1?'':strip(v,i=>({c:i===v.at?'on':v.p[i].life?'':'no',sub:pt(v.p[i].lv)})))+`<div class="lad">${LAD.map((_,k)=>`<i class="${k<p.lv?'d':k===p.lv?'n':''}${SAFE.includes(k+1)?' s':''}">${k+1}</i>`).join('')}</div>`;
    const info=q?`<div class="t">${q.n}</div><div class="k">${[q.a,q.y].filter(Boolean).join('・')}</div>`:'';let b='',o='';
    if(v.ph==='cat'){b=`<div class="t">${one1?'挑一個分類':`${you} 挑一個分類`}</div><div class="k">這關唱對拿 ${LAD[p.lv]} 分</div>${v.pick?`<div class="scat">${v.cat.map(([n,k],j)=>`<button data-a="cat" data-v="${j}">${n}<small>還有 ${k} 首</small></button>`).join('')}</div>`:''}`}
    else if(v.ph==='show')b=`<div class="big" style="color:${v.res.ok?'#7be0a8':'#ff9f9f'}">${v.res.ok?'唱對了！':'可惜！'}</div><div class="t">${v.res.t}</div>${info}`,o=v.dj?`<div class="row">${btn('next','下一首',{c:'g'})}</div>`:'';
    else if(v.dj){const T={load:['按影片上的播放鍵',`準備好就開始，唱到一半會停住`],sing:[q.n,q.pz?'快到了會自動停，也可以自己按停':'一句唱完就按停，下次會記得停在這裡'],wait:[v.hp>0?`大家幫 ${you} 唱下一句`:`${you} 唱下一句！`,'唱完按「對答案」，影片會接著播'],check:['唱對了嗎？','聽原唱、看影片上的歌詞，大家一起判定']}[v.ph];
      b=`<div class="yth"></div><div class="t">${T[0]}</div><div class="sp">${T[1]}</div>${q.bn?`<div class="sp">${q.bn} 出的題目</div>`:''}`;
      o=v.ph==='load'?`<div class="row">${btn('bust','播不出來')}</div>`:v.ph==='sing'?`<div class="row">${p.sw?btn('swap','換一首'):''}${btn('_hold','停，換人唱',{c:'g'})}</div>`:v.ph==='wait'?`<div class="row">${btn('re','再聽一次',{off:!p.re})}${btn('help','找人幫唱',{off:!p.hp||one1})}${btn('swap','換一首',{off:!p.sw})}</div><div class="row">${btn('_rest','對答案',{c:'g'})}</div>`:`<div class="row">${btn('bad','不對',{c:'r'})}${btn('good','唱對了',{c:'g'})}</div>`}
    else b=`<div class="t">${v.ph==='wait'?`${v.hp>0?`大家幫 ${you} 唱`:`${you} 唱下一句！`}`:v.ph==='check'?'聽原唱對答案':'看房主的畫面'}</div>${info}`;
    return{mid:`<div class="pg">${top}<div class="qs"${b.includes('yth')?' style="justify-content:flex-start"':''}>${b}</div>${o}</div>`}},
  after(v,S,root){const q=v.q,on=v.dj&&!v.over&&q&&v.ph!=='cat'&&v.ph!=='show';if(!on){clearInterval(S._pw);if(!q||v.over||v.ph==='cat'||v.ph==='show')Y.kill();return}
    const key=v.try,from=Math.max(0,q.pz?q.pz-25:q.st||40);
    Y.show(root,q.id,from,{play(){if(PT.S===S&&S.v.ph==='load'&&S.v.try===key)S.send({k:'on'})},err(){if(PT.S===S&&S.v.try===key)S.send({k:'bust'})},end(){if(PT.S===S&&S.v.ph==='sing')S.send({k:'hold',v:0})}});
    if(S._rp!==v.try+'.'+v.rp){if(S._rp&&S._rp.split('.')[0]===String(v.try)){Y.seek(Math.max(0,(q.pz||Y.time())-14));Y.play()}S._rp=v.try+'.'+v.rp}
    clearInterval(S._pw);if(v.ph==='sing'&&q.pz)S._pw=setInterval(()=>{if(PT.S!==S||S.v.ph!=='sing'||S.v.try!==key){clearInterval(S._pw);return}const t=Y.time();if(t>=q.pz&&t<q.pz+4){clearInterval(S._pw);Y.pause();S.send({k:'hold',v:q.pz})}},100)},
  on:{_hold(S){const t=Y.time();Y.pause();S.send({k:'hold',v:t,m:1})},_rest(S){Y.play();S.send({k:'rest'})}}});
})();
