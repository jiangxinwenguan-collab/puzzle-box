/* ===== 假裝我不在（4）：大廳、單人、好友連線、上架 =====
   遊戲編號：10*地圖+2*玩法+角色（玩法 0 上色 1 變物品；角色 0 躲 1 找）；4000＝連線。
   連線流程（房主作主）：start 開打 → 大家載入場景後回 rd → 房主發 rn（一局的設定）→ 局內訊息都帶局號 r →
   揭曉完房主發 bd（累計分數）→ 下一局 rn，或最後一局結束。 */
(()=>{const{esc}=HUB,MO=['paint','prop'],MN=['畫成場景','變成東西'],
SV=()=>{let o=null;try{o=JSON.parse(localStorage.getItem('puzzlebox.hide')||'null')}catch(e){}return Object.assign({map:0,mo:0,lv:[0,0,0,0],w:0,c:0,b:0,n:0},o||{})},SVs=o=>{try{localStorage.setItem('puzzlebox.hide',JSON.stringify(o))}catch(e){}},
nick=()=>{try{return(JSON.parse(localStorage.getItem('puzzlebox.net')||'{}').nm||'').slice(0,8)}catch(e){return''}},img=i=>`<img class="im" loading="lazy" alt="" src="${RR.url('hide-'+HIDEUI.MAPS[i].k+'.webp')}">`,
CF0=()=>({max:8,map:0,mo:0,hs:1,bt:1});
let msgV='',NS=null;
const g={id:'hide',wing:'sandbox',cat:'act',endless:true,hubBack:'回大廳',name:'假裝我不在',color:'#f9c533',
 desc:'立體躲貓貓。把自己塗得跟牆壁、地毯一樣，或是變成眼前任何一件東西，清潔員走過去也沒發現你。一個人可以跟電腦玩，2～8 人各拿自己的手機連線。',
 icon:'<rect width="80" height="80" rx="16" fill="#1f6b4f"/><g fill="#e2b23c"><path d="M14 18q8-9 14 0-7 6-14 0zM52 14q8-9 14 0-7 6-14 0zM8 54q7-8 12 0-6 5-12 0zM60 58q7-8 12 0-6 5-12 0z"/></g><path d="M22 80V44a18 18 0 0136 0v36z" fill="#2a7a5b" stroke="#f6f2e8" stroke-width="2.500" stroke-dasharray="5 4"/><path d="M26 58q8-9 14 0-7 6-14 0zM42 34q7-7 12 0-6 5-12 0z" fill="#e2b23c"/><ellipse cx="33" cy="46" rx="3" ry="4" fill="#16130e"/><ellipse cx="47" cy="46" rx="3" ry="4" fill="#16130e"/>',
 poster:()=>'<rect width="200" height="260" fill="#1f6b4f"/>',
 lvName:n=>n===4000?'好友連線':`${HIDEUI.MAPS[n/10|0].n}・${MN[(n%10)>>1]}・${n%2?'我找':'我躲'}`,prog(){const D=SV();return`<span class="new">${D.w?`贏過 ${D.w} 場`:'躲看看'}</span>`},
 lobby(pg,go,box){lobby(this,pg,go,box)},
 start(n0,el,ui){const NET=n0===4000,mi=(n0%10)>>1,seek=n0%2,k=mi*2+seek,D=SV();let H,dead=0;const back=()=>{if(!dead){dead=1;$('back').onclick()}};
  if(NET){H=netOpen(back)}else{const lv=clamp(D.lv[k]|0,0,10);H=HIDEUI.open({map:n0/10|0,mode:MO[mi],solo:seek?'seek':'hide',lv,nm:nick()||'你',quit:back,end:R=>{const D=SV();D.n++;let s=0,x;if(R.win){D.w++;D.lv[k]=Math.min(10,lv+1);s=seek?(R.time>=45?3:R.time>=18?2:1):R.bold>=14?3:R.bold>=5?2:1}D.c+=seek?R.catch:0;const rec=!seek&&R.sc>D.b;if(rec)D.b=R.sc;SVs(D);
      const nx=lv<10?`下一場難度 ${lv+2}`:'已經是最高難度';if(R.win){g._ot=seek?'全部找到了':'躲到最後';x=seek?`${R.n} 個都找到，還剩 ${R.time} 秒。${nx}`:`${R.sc} 分${rec?'，新紀錄':''}。${s<3?'讓清潔員離你越近，分數越高':nx}`;ui.win(s,x)}else ui.lose(seek?'時間到':'被找到了',seek?`還有 ${R.left} 個沒找到，注意花紋對不上的地方`:`撐了 ${Math.round(R.ct||0)} 秒，${R.sc} 分。${R.mode==='paint'?'躲在陰影裡、縮小身體比較不顯眼':'學旁邊同樣的東西怎麼擺'}`)}})}
  /* 說明卡開著的時候先收起來 */const tm=setInterval(()=>{const n=!!document.querySelector('.jnote');if(H.hold!==n){H.hold=n;H.box.style.visibility=n?'hidden':''}},80);
  return{destroy(){dead=1;clearInterval(tm);H.kill();if(NET)netEnd()},_H:H}}};

/* ---------- 連線 ---------- */
function netOpen(back){const N=NS,R=ROOM,host=R.host,tot={},rdy=new Set();let r=-1,pend=null,up=0,okS=new Set(),tms=[],H,end=0;const later=(f,s)=>tms.push(setTimeout(()=>{if(!end)f()},s*1000)),clr=()=>{tms.forEach(clearTimeout);tms=[]};N.list.forEach(p=>tot[p.id]=0);
  const hum=()=>N.list.filter(p=>!p.bot&&!p.off),ns=N.list.filter(p=>!p.bot).length>=5?2:1,rounds=Math.max(2,Math.ceil(N.list.filter(p=>!p.bot).length/ns))*(N.rd||1);
  const wait=t=>{H.OV.innerHTML=`<div class="full"><div style="text-align:center"><h2>${t}</h2><button class="b" data-t="quit">離開</button></div></div>`};
  const begin=c=>{r=c.r;okS=new Set();clr();H.ff=1;H.start({mode:N.mode,host,me:R.id,list:N.list.map(p=>({id:p.id,nm:p.nm,bot:p.bot||p.off?1:0})),seed:c.seed,lv:N.lv,seek:c.seek,times:c.times,round:r,send:m=>{m.r=r;R.send(m)}});H.toast(`第 ${r+1} 局，共 ${rounds} 局`);if(!host)H.S.t=c.times.hide};
  const next=()=>{if(!host||end)return;/* 回來的人，下一局再加入 */for(const p of N.list)if(p.nap&&p.back)p.off=p.nap=p.back=0;const h=hum(),n=r+1;if(n>=rounds||!h.length)return;const seek=[];for(let i=0;i<ns&&i<h.length;i++)seek.push(h[(n*ns+i)%h.length].id);if(h.length===1&&N.list.some(p=>p.bot)&&n%2)seek.splice(0,9,N.list.find(p=>p.bot).id);const c={t:'rn',r:n,seed:(Math.random()*1e9)|0,seek,times:{hide:(N.mode==='prop'?35:[60,90,130][N.hs])*(HIDEUI.MAPS[N.map].tm?1.2:1),seek:(N.mode==='prop'?100:120)*(HIDEUI.MAPS[N.map].tm||1)}};R.send(c);begin(c)};
  /* 全部人都載入好就開始；等太久的先不等 */const chk=()=>{if(host&&up&&r<0&&hum().every(p=>p.id===R.id||rdy.has(p.id)))next()};
  const okChk=()=>{const S=H.S;if(!host||!S||S.ph!=='hide')return;if(S.P.every(p=>p.role==='s'||(p.bot?p.br&&p.br.st==='stay':okS.has(p.id)))){H.ff=1;S.t=Math.min(S.t,.05)}else{/* 真人都躲好了：電腦快轉 */if(S.P.every(p=>p.role==='s'||p.bot||okS.has(p.id)))H.ff=10;later(okChk,.4)}};
  const score=()=>{const S=H.S;if(!S)return;const L=S.P.map(p=>[p.id,Math.round(p.sc)]);L.forEach(([i,s])=>tot[i]=(tot[i]||0)+s);const m={t:'bd',r,L,tot:{...tot}};R.send(m);show(m)};
  const show=m=>{Object.assign(tot,m.tot);const fin=m.r>=rounds-1,A=Object.fromEntries(m.L),L=N.list.map(p=>({nm:p.nm,me:p.id===R.id,add:A[p.id]|0,tot:tot[p.id]|0})).sort((a,b)=>b.tot-a.tot);if(fin){end=1;clr();if(L[0].me)HIDEUI.SND.win();const D=SV();D.n++;if(L[0].me)D.w++;SVs(D)}H.board(L,fin?`${esc(L[0].nm)} 第一名`:`第 ${m.r+1} 局結束`,fin?'全部比完了':host?'6 秒後自動開始下一局':'等一下就開始下一局',fin?`<button class="b g" data-t="room">回房間</button>`:host?'<button class="b g" data-t="nx">馬上開始下一局</button>':'');if(!fin&&host)later(next,6)};
  const net={host,ready(){up=1;H.OV.innerHTML='';if(pend){begin(pend);pend=null}else if(r<0){wait('等大家載入場景');if(host){chk();later(()=>{if(r<0)next()},60)}else R.send({t:'rd'})}},ok(){if(host){okS.add(R.id);okChk()}else R.send({t:'ok',r})},shown(){},send:m=>{m.r=r;R.send(m)},
    act(t){if(t==='room'){back();return 1}if(t==='nx'){clr();next();return 1}},
    show(){if(host)later(score,Math.min(21,H.S.ghosts().length*3+.6))}};
  /* 心跳：手機鎖屏或斷網時，對方不一定會馬上收到「離開」 */const seen={},hb=setInterval(()=>{if(end)return;R.send({t:'hb'});const n=Date.now();if(host)for(const p of N.list){if(!p.bot&&!p.off&&p.id!==R.id&&n-(seen[p.id]||(seen[p.id]=n))>20000){p.off=p.nap=1;if(H.S)H.S.gone(p.id);H.toast(`${p.nm} 沒回應，電腦先接手`);chk();okChk()}}else if(n-(seen[1]||(seen[1]=n))>20000)R.on.end()},3000);
  R.on.msg=(m,from)=>{if(!m)return;seen[from]=Date.now();if(m.t==='hb'){const p=host&&N.list.find(q=>q.id===from);if(p&&p.nap)p.back=1;return}if(end&&m.t!=='rn')return;if(m.t==='rd'){if(host){rdy.add(from);if(r>=0){const p=N.list.find(q=>q.id===from);if(p)p.late=1}chk()}return}if(m.t==='rn'){if(host)return;if(up)begin(m);else pend=m;return}if(m.t==='bd'){if(!host&&m.r===r)show(m);return}if(m.t==='ok'){if(host&&m.r===r){okS.add(from);okChk()}return}if(m.r!==r||host&&N.list.some(p=>p.id===from&&p.off))return;H.msg(m,from)};
  R.on.gone=p=>{const q=N.list.find(x=>x.id===p.id);if(q)q.off=1;if(H.S)H.S.gone(p.id);if(q&&!end)H.toast(`${q.nm} 離開了，電腦接手`);chk();okChk()};
  R.on.end=()=>{if(end)return;end=1;clr();H.OV.innerHTML='<div class="full"><div><h2>連線中斷了</h2><p>房主離開，或網路不穩</p><button class="b g" data-t="quit">回大廳</button></div></div>'};
  H=HIDEUI.open({map:N.map,mode:N.mode,net,quit:back});N.close=()=>{end=1;clr();clearInterval(hb)};return H}
function netEnd(){if(NS&&NS.close)NS.close();const R=ROOM;R.on.msg=R.on.gone=R.on.end=null;if(R.st==='play'){R.st='room';if(R.host)R.push();else R.leave&&R._x}HUB.tab('hide','vs')}
const netStart=m=>{NS=m;ROOM.st='play';play(g,4000);ROOM.st='play'};
const goNet=()=>{const R=ROOM,c=R.cfg;if(R.pl.length<2&&!c.bt)return;const NM=shuffle(rng((Math.random()*1e9)|0),['阿糬','豆沙','芝麻','花生','紅豆','抹茶','芋泥','椰絲']),list=R.pl.map(p=>({id:p.id,nm:String(p.nm||'玩家').slice(0,8)}));if(c.bt)for(let i=0;list.length<Math.max(5,Math.min(8,R.pl.length+1));i++)list.push({id:901+i,nm:NM[i],bot:1});const m={t:'start',map:c.map|0,mode:MO[c.mo|0],hs:c.hs|0,lv:4,list};R.send(m);netStart(m)};

/* ---------- 大廳 ---------- */
function lobby(g,pg,go,box){const D=SV(),R=ROOM,M=HIDEUI.MAPS;R.at('hide');D.map=clamp(D.map|0,0,M.length-1);
  const maps=(k,v,en=1)=>`<div class="hbg">${M.map((m,i)=>`<button class="hbc${v===i?' on':''}${i===M.length-1&&i%2===0?' w':''}" data-k="${k}" data-v="${i}" ${en?'':'disabled'}>${img(i)}<span class="bd"><b>${m.n}</b><small>${m.d}</small></span></button>`).join('')}</div>`;
  const how=['走或飛到定點、擺姿勢，再吸旁邊的顏色塗在身上','看得到的東西都能變，點一下就變成它'];
  const solo=()=>`${maps('map',D.map)}<div class="hbp" style="margin-top:10px"><h4>怎麼躲</h4>${HUB.seg('mo',D.mo,[[0,MN[0]],[1,MN[1]]])}<p style="margin-top:8px">${how[D.mo]}</p><div class="ln"><b>我來躲<br><small>難度 ${(D.lv[D.mo*2]|0)+1}</small></b><button class="bt g" data-k="go" data-v="0">開始躲</button></div><div class="ln"><b>我來找<br><small>難度 ${(D.lv[D.mo*2+1]|0)+1}</small></b><button class="bt" data-k="go" data-v="1">開始找</button></div></div>`;
  const vs=()=>{const c=R.cfg;return R.st==='idle'?`<div class="hbp"><h4>跟朋友玩</h4><p>2～8 人，每人用自己的手機。輪流當清潔員，被找到的人也要幫忙找，最後比總分。</p>${R.err?`<p class="er">${esc(R.err)}</p>`:''}<div class="rw"><button class="bt g" data-k="mkr">開房間</button></div><div style="height:10px"></div><input id="rcode" maxlength="5" placeholder="輸入朋友的房號" autocapitalize="characters" autocomplete="off"><div class="rw"><button class="bt" data-k="jnr">加入</button></div></div>`
    :R.st==='conn'?`<div class="hbp"><h4>連線中</h4><p>${R.err||'正在找房間，通常幾秒就好'}</p><button class="bt" data-k="lvr">取消</button></div>`
    :`<div class="hbp">${R.host?'':`<p style="margin:0 0 10px"><b>${R.quiet?'房主暫時沒回應，請他回到遊戲畫面':'已進房，等房主按「開始」'}</b></p>`}<h4>房號</h4><div class="cd">${esc(R.code)}</div><div class="rw"><button class="bt" data-k="shr">傳給朋友</button><button class="bt" data-k="lvr">離開</button></div>${msgV?`<p style="margin-top:8px">${esc(msgV)}</p>`:''}<div style="height:8px"></div>${R.pl.map(p=>`<div class="ln"><b>${esc(p.nm)}${p.id===R.id?'（你）':''}</b><small>${p.id===1?'房主':p.zz?'暫時沒回應':'已連上'}</small></div>`).join('')}</div>${maps('rmap',c.map|0,R.host)}<div class="hbp" style="margin-top:10px">${R.host?`<div class="ln"><b>怎麼躲</b>${HUB.seg('rmo',c.mo|0,[[0,MN[0]],[1,MN[1]]])}</div>${c.mo?'':`<div class="ln"><b>上色時間</b>${HUB.seg('rhs',c.hs|0,[[0,'60 秒'],[1,'90 秒'],[2,'130 秒']])}</div>`}<div class="ln"><b>電腦湊人數</b>${HUB.seg('rbt',c.bt|0,[[1,'要'],[0,'不要']])}</div>`:`<p>玩法：${MN[c.mo|0]}</p>`}</div>`};
  R.on.ui=()=>{if($('levels').classList.contains('on')&&curG===g){const f=document.activeElement;if(f&&f.id==='rcode'&&R.st==='idle'&&!R.err)return;HUB.refresh('hide')}};R.on.msg=m=>{if(m.t==='start'&&!R.host&&Array.isArray(m.list))netStart(m)};
  const set=(k,v)=>{R.cfg[k]=+v;R.push();return false};
  HUB.show(g,pg,go,box,{stats:[[D.w,'贏過幾場'],[D.b,'躲藏最高分'],[D.c,'找到幾個']],/* 在房間裡時，上面那顆大按鈕就是房間的「開始」，不能跑去自己玩 */go:R.st==='idle'?['開始躲',()=>play(g,D.map*10+D.mo*2)]:R.st==='conn'?['連線中',()=>{}]:R.host?[R.pl.length>1?`開始（${R.pl.length} 人一起玩）`:'等朋友加入',()=>{if(R.pl.length>1)goNet()}]:['等房主按開始',()=>{}],tabs:[['solo','跟電腦玩',solo],['vs','跟朋友玩',vs]],on:{map:v=>{D.map=+v;SVs(D)},mo:v=>{D.mo=+v;SVs(D)},go:v=>{play(g,D.map*10+D.mo*2+ +v);return false},
    mkr:()=>{msgV='';R.create('hide',{},CF0());return false},jnr:()=>{msgV='';R.join('hide',box.querySelector('#rcode').value,{});return false},lvr:()=>{msgV='';R.leave();return false},shr:async()=>{msgV=await HUB.share(`來「假裝我不在」躲貓貓，房號 ${R.code}`,location.protocol==='https:'&&!window.TRIAL?location.origin+location.pathname+'#hd='+R.code:'');HUB.refresh('hide')},
    rmap:v=>set('map',v),rmo:v=>set('mo',v),rhs:v=>set('hs',v),rbt:v=>set('bt',v),gor:()=>{goNet();return false}}})}
/* 朋友傳來的網址 #hd=房號 */
const hash=()=>{const a=location.hash.match(/#hd=([A-Za-z0-9]{5})/);if(!a)return;history.replaceState(null,'',location.pathname+location.search);HUB.tab('hide','vs');levels(g);ROOM.join('hide',a[1],{})};setTimeout(hash,900);addEventListener('hashchange',hash);
XK.add(g,'candy',233,[['d','左邊拖曳走路，右邊滑動轉鏡頭。電腦用 WASD 和滑鼠'],['t','畫成場景：擺好姿勢，點背景吸顏色，再直接在身上塗'],['g','變成東西：走近一件東西點一下就變成它'],['w','清潔員按住「噴」用泡沫把人洗出來'],['h','清潔員離你越近、待越久，分數越高']]);
})();
