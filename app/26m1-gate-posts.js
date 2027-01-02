/* ---------- 夢境海關第 10 天以後：輪調關口、走私追查、老面孔、辦案工具 ----------
   PO 關口（slot=用到桌面右下文件格，會取代通行許可）；SEQ 輪調順序，每處 7 天；
   TL 工具；FC 老面孔（每人來 4 次，記得上次怎麼判）；CS 案子。
   遊戲在 26m 的 gate 裡用 GPOST.make(fc,…) 掛上，大廳在 26zf。關卡模式不會用到。 */
const GPOST=(()=>{const DAYS=7,{T,para,panel}=XK,seal=XK.gate.seal,ic=(c,k,x,y,s)=>XK.OB.draw(c,k,x,y,s,'#ff5a6e');
  const PO={port:{n:'霧港貨運口',slot:1,c:'#3a8a9a',d:'每個人都帶著貨。申報單和磅秤的重量差超過 1 公斤就是夾帶。',r:'重量差 1 公斤內'},
    night:{n:'子夜月台',c:'#5a4aa8',d:'燈壞了，用手指移動手電筒看文件。打開紫光燈，真的印章會發光，假的不會。',r:'印章照紫光要發亮'},
    kin:{n:'家庭通道',slot:1,c:'#c87a4a',d:'旅客帶著同行人。同行人的護照名字要和票上一樣，而且要來自同一個地方。',r:'同行人要對得上'},
    want:{n:'通緝佈告站',c:'#b83a4a',d:'牆上貼著通緝令。看到本人要按「留查」，只是拒絕會讓他跑掉。',r:'通緝犯按「留查」'},
    dip:{n:'外交通道',slot:1,c:'#b8902a',d:'帶著真國書的使節，護照過期、停留太久都要放行。國書印章不對就是冒牌貨。',r:'真國書免查效期天數'},
    quota:{n:'山口分流站',c:'#4a8a4a',d:'山路很窄，每個地方一天只放行 2 位，名額滿了就要請回。',r:'每個地方限 2 位'}};
  const SEQ=[['port'],['night'],['kin'],['want'],['dip'],['quota'],['port','want'],['kin','night'],['dip','quota'],['night','want'],['port','night'],['kin','want'],['dip','night'],['port','quota'],['dip','want'],['night','quota'],['kin','quota'],['port','night','want'],['dip','night','quota'],['kin','night','want'],['port','night','quota'],['dip','night','want'],['kin','night','quota']];
  const VI={weigh:'貨物重量和申報不同',uv:'印章是假的，不會發光',kin:'同行人對不上',want:'他是通緝犯',dip:'國書是假的',quota:'這個地方名額滿了'};
  const RN={weigh:'夾帶貨物',uv:'假印章',kin:'冒名同行',want:'通緝犯',dip:'冒牌使節',quota:'超過名額'};
  const AD={port:'weigh',night:'uv',kin:'kin',want:'want',dip:'dip',quota:'quota'};
  const CS=[['會唱歌的行李箱','箱子裡裝的全是偷來的歌聲，都還給街頭歌手了。'],['不會融化的雪','那是雪人的心臟，已經送回雪山。'],['少了影子的人','頭子一直在收購影子，倉庫裡掛了三百件。'],['倒著走的鐘','有人偷賣「昨天」，全城終於不再重複過星期一。'],['太重的羽毛','每根羽毛裡都藏著一句謊話，秤起來才會那麼重。'],['第七節車廂','列車其實只有六節，第七節是賊窩。'],['沒有味道的麵包','香味被裝進瓶子賣掉，麵包店老闆抱著瓶子哭了。'],['借來的名字','他用過四十二個名字，最後想不起自己的。'],['月亮的收據','有人把月亮賣了兩次，買家都氣壞了。'],['會打呼的包裹','裡面是一隻睡著的小龍，現在住在警衛室。'],['黑色的彩虹','顏色被抽走拿去染衣服，彩虹今天修好了。'],['寄給海的信','信裡畫著走私路線，海把它退了回來。'],['站長的雙胞胎','真站長被關在失物招領處整整一個月。'],['吃掉地圖的羊','羊吐出半張地圖，正好就是賊窩的位置。'],['永遠的最後一班車','同一班車開了九次，每次都多載一箱貨。'],['睡不醒的城市','枕頭裡塞了夢粉，全城都補眠補過頭了。'],['灰手套的真面目','摘下手套，是已經退休的老關長。他說只是太想念上班。']];
  const TL={cof:['濃咖啡','每天多 12 秒'],dog:['偵查犬','行李有違禁品會叫'],book:['印章冊','護照旁顯示正確印章'],lens:['放大鏡','照片不是本人時相框會閃'],cal:['自動日曆','過期和日期不對會標紅'],rec:['錄音筆','一天可以問到兩條線索'],law:['律師朋友','每天第一個錯不記點'],tea:['熱茶','老面孔的謝禮加倍']};
  /* 老面孔：[名字,長相,出發地,瑕疵,[[第一次說的話或 [上次放行時,上次拒絕時], 放行結果, 放行效果, 拒絕結果, 拒絕效果]×4]，好結局, 壞結局]　效果：c 獎金 k 線索 p 記點 m 消點 t 加時間 */
  const FC=[['苔石奶奶',3,2,'exp',[['護照昨天到期，可是孫子今天出生，讓我過去好不好？','奶奶一路小跑步上車','c20','奶奶在長椅上坐了一整晚','m'],[['孫子的小手好小！我織了圍巾給你。','孫子滿月了，這次可以讓我過嗎？'],'你收到一條圍巾，值班室暖多了','t','她把圍巾放在櫃台就走了','c30'],[['孫子會走路了，他說車上有人戴灰手套。','我又忘記換護照了，唉。'],'奶奶記得很清楚，是一條好線索','k','奶奶嘆氣，把話吞了回去',''],['今天帶孫子一起來看你，護照還是忘了換……','孫子送你一張畫，畫的是你','c120','孫子對你揮揮手，說下次再來','m']],'孫子長大要當查驗員。','奶奶改搭公車了，你偶爾會想起她。'],
    ['修鐘的托比',7,5,'date',[['票買錯日期了，但鐘塔等我去修，晚了全城都會遲到。','鐘塔準時敲響，全城沒人遲到','t','那天的鐘慢了三小時，大家都遲到','p'],[['我把櫃台的鐘調慢了一點點，噓。','鐘塔還是壞的，讓我過去吧。'],'今天的時間好像特別長','t','櫃台的鐘停了一下',''],[['有人要我做一個「倒著走的鐘」，我沒答應。','有人出高價請我做怪鐘，我在考慮。'],'他把客人的長相告訴你','k','他接下那筆生意了','p'],['這是最後一次了，我要去很遠的地方修太陽。','隔天的日出特別準時','c120','隔天的日出晚了五分鐘','c20']],'每天下班時，鐘塔會多敲一下給你聽。','你的手錶從此慢五分鐘。'],
    ['逃家的菲歐',1,1,'permit',[['我沒有許可……我想去海邊學唱歌，不要告訴我爸。','菲歐對著海唱了一整天','c10','菲歐被爸爸接回家，一路沒說話','c40'],[['我上台了！雖然只有三隻海鷗在聽。','我又逃出來了，這次你會讓我過嗎？'],'菲歐在月台上唱了一段，旅客都笑了','t','菲歐蹲在角落小聲哼歌',''],[['唱片公司的人戴灰手套，怪怪的。','有個戴灰手套的人說可以帶我走。'],'你提醒菲歐小心，也記下那個人','k','你擋下了菲歐，那個人也溜了','m'],['我要去開演唱會，許可又忘了帶，笑死。','整節車廂都在跟著唱','c140','演唱會晚了一小時才開始','c30']],'演唱會第一排永遠留一個位子給你。','海邊多了一個不唱歌的賣票員。'],
    ['愛說謊的班傑',9,0,'item',[['這顆炸彈是……蛋糕造型！真的！','是真的炸彈，月台少了一張椅子','p','他吐吐舌頭：被你看穿了','c40'],[['上次對不起，這次真的是蛋糕。','這次真的是蛋糕啦，你聞！'],'真的是蛋糕，他留了一塊給你','c60','蛋糕在櫃台上慢慢塌掉了',''],[['我說真的，戴灰手套的人在第三月台。','我知道一件大事，但你不會信的。'],'難得他說了實話','k','後來證明他說的是真的',''],['我要去讀「誠實學校」，炸彈……是畢業作品。','炸開來是滿天彩帶','c140','彩帶在值班室炸開，掃了三天','c60']],'他寄來一張誠實學校的獎狀，是真的。','他還在說謊，但每次經過都會跟你打招呼。'],
    ['無名的旅人',5,4,'name',[['票上的名字是以前的我，護照是現在的我。','旅人鞠了一個很深的躬','c20','旅人坐在候車室，想了一夜','c10'],[['我找到一個認識以前的我的人了。','我還是不知道自己是誰。'],'旅人留下一枚舊徽章','c50','旅人在簽名簿上畫了一個問號',''],[['我想起來了，我以前也戴灰手套。','我最近夢到一雙灰手套。'],'旅人把賊窩的事都告訴你','k','旅人欲言又止',''],['我想用新的名字重新出發，可以嗎？','旅人選了你的姓當新名字','m','旅人把舊名字寫了一百次','c30']],'每年會收到一張沒署名的明信片。','失物招領處多了一個名字，沒人來領。'],
    ['賣夢的薇拉',10,3,'days',[['我要待久一點，夢要慢慢賣才賣得完。','那晚全城都做了好夢','t','那晚大家都失眠','p'],[['送你一個夢，今天會很順。','今天夢只剩一個，要便宜賣嗎？'],'你作了一個很長的午覺夢','t','她把夢收回口袋',''],[['有人一次買走一百個惡夢，你要注意。','惡夢最近很好賣，不知道為什麼。'],'她給你買家的樣子','k','隔天大家都頂著黑眼圈','p'],['我要開一間夢的圖書館，要待一百天喔。','圖書館開幕，借書證 1 號是你','c150','圖書館開在隔壁的城市','c40']],'想作什麼夢，都可以先跟她預約。','你最近作的夢都是黑白的。']];
  const post=po=>{const q=SEQ[po%SEQ.length];return{k:q,n:PO[q[0]].n+(q.length>1?'・'+q.slice(1).map(x=>({night:'夜班',want:'通緝日',quota:'限額'})[x]).join('・'):''),c:PO[q[0]].c,d:q.map(x=>PO[x].d)}};
  /* 案子的頭子：出發地、停留天數、行李；跑掉的話下一處還是同一個人 */
  const boss=cs=>{const r=rng(cs*977+41);return{na:Math.floor(r()*6),days:1+Math.floor(r()*3),it:['書卷','三葉草','愛心','寶石','號角','雪花','錢袋'][Math.floor(r()*7)],lk:Math.floor(r()*11)}};
  const clue=(b,i)=>[`來自${XK.gate.NA[b.na][0]}`,`停留 ${b.days} 天`,`帶著${b.it}`][i];
  const EV=[['','' ],['連假人潮','旅客多四成，獎金也多四成'],['長官巡視','獎金加倍，但錯一次算兩次'],['臨時公告','查到一半會改成不收另一個地方']];
  const ev=(po,pd)=>pd===2||pd===4?1+(po*2+pd/2)%3:0;
  /* 這次該來的老面孔：每 2 天來一位，輪流 */
  const face=s=>{const f=s.fr||{};let b=-1,m=9;FC.forEach((q,i)=>{const v=(f[i]||[0])[0];if(v<4&&v<m){m=v;b=i}});return b};
  const make=(fc,r)=>{const P=fc.po,K=P.k,has=k=>K.includes(k),tl=k=>(fc.tl||[]).includes(k),B=boss(P.cs),cl=(P.cl||[0,0,0]).slice(),last=P.pd===DAYS-1,E0=ev(P.i,P.pd),NA=XK.gate.NA;
    const W={K,has,tl,B,cl,last,ev:E0,add:K.map(k=>AD[k]),lamp:false,lx:110,ly:0,px:{cl,hit:0,pt:0,c:0,st:null},got:0,slot:K.some(k=>PO[k].slot),mid:0,law:0,
      rules:K.map(k=>PO[k].r),wl:[],cnt:null,Qx:E0===1?1.4:1,cx:E0===1?1.4:E0===2?2:1,mx:E0===2?2:1,T:(has('night')?3.2:0)+1.5,
      /* 整天的旅客排好後，補上這個關口的文件和走私頭子、老面孔 */
      build(list,o){const{today,ban,dmax,nm}=o,rn=(a,b)=>a+Math.floor(r()*(b-a+1)),NC=['port','night','kin','want','dip'];if(has('want')){const L=[...Array(11).keys()].filter(k=>k!==B.lk);W.wl=[L.splice(rn(0,L.length-1),1)[0],L.splice(rn(0,L.length-1),1)[0]]}
        const kp=has('quota')?[0,1,2,3,4,5].filter(k=>k!==ban).sort(()=>r()-.5).slice(0,3):null;
        for(const p of list){if(kp&&p.bad!=='ban'&&!kp.includes(p.na)){const o2=p.na;p.na=kp[rn(0,2)];if(p.seal===o2)p.seal=p.na;else if(p.seal===p.na)p.seal=(p.na+1)%6}
          p.wd=rn(4,30);p.wr=p.wd+rn(-1,1);p.cn=p.ct=nm();p.cna=p.na;p.uv=1;p.dip=has('dip')&&r()<.45;p.ds=p.na;if(W.wl.includes(p.lk)&&p.bad!=='want'){p.lk=[...Array(11).keys()].filter(k=>!W.wl.includes(k))[rn(0,8)];if(p.bad==='photo')p.ph=(p.lk+4)%11;else p.ph=p.lk}
          const b=p.bad;if(b==='weigh')p.wr=p.wd+(r()<.7?1:-1)*rn(3,7);if(b==='kin'){if(r()<.5)do p.cn=nm();while(p.cn===p.ct);else p.cna=(p.na+rn(1,5))%6}if(b==='uv')p.uv=0;if(b==='want')p.lk=p.ph=W.wl[rn(0,1)];
          if(b==='dip'){p.dip=true;p.ds=(p.na+rn(1,5))%6}else if(p.dip){if(b==='exp'||b==='days')p.bad=null;else if(!b){if(r()<.5)p.exp=today-rn(1,5);else p.days=dmax+rn(1,3)}}
          if(b==='quota')p.bad=null;
          if(!p.bad&&p.na===B.na&&p.days===B.days&&p.items.includes(B.it))p.days=B.days%dmax+1}
        if(last){const i=Math.min(list.length-1,Math.floor(list.length*.5)+rn(0,2)),p=list[i];Object.assign(p,{boss:1,bad:null,na:B.na,seal:B.na,ds:B.na,cna:B.na,cn:p.ct,days:B.days,items:[B.it],exp:today+rn(1,9),tdate:today,tn:p.name,lk:B.lk,ph:B.lk,uv:1,wr:p.wd,permit:true,dip:false,line:'今天也辛苦了。'});
          /* 兩位很像但不是的人 */[1,3].forEach((d,j)=>{const q=list[i-d];if(q&&!q.bad){q.na=q.seal=q.cna=q.ds=B.na;if(j)q.items=[B.it];else q.days=B.days;if(q.na===B.na&&q.days===B.days&&q.items.includes(B.it))q.days=B.days%dmax+1;q.permit=true}})}
        if(fc.fc>=0){const q=FC[fc.fc],vi=fc.fv[0],p=list[Math.min(2,list.length-1)];Object.assign(p,{bad:null,boss:0,name:q[0],tn:q[0],lk:q[1],ph:q[1],na:q[2],seal:q[2],ds:q[2],cna:q[2],cn:p.ct,items:['愛心'],exp:today+5,tdate:today,days:1,permit:true,dip:false,uv:1,wr:p.wd,line:''});const z=q[3];if(z==='exp')p.exp=today-1;if(z==='date')p.tdate=today-1;if(z==='permit')p.permit=false;if(z==='item')p.items=['炸彈'];if(z==='name')p.tn='？？？';if(z==='days')p.days=dmax+3;const t=q[4][vi][0];p.st={q:q[4][vi],t:Array.isArray(t)?t[fc.fv[1]?0:1]:t,z}}
        if(has('quota')){const n=[0,0,0,0,0,0];for(const p of list){p.cnt=n.slice();if(p.bad||p.st||p.boss)continue;if(n[p.na]>=2){p.bad='quota'}else n[p.na]++}}
        if(E0===3){W.mid=Math.floor(list.length/2);const c0=[0,1,2,3,4,5].filter(k=>k!==ban&&!(last&&k===B.na));W.ban2=c0[rn(0,c0.length-1)];for(let i=W.mid;i<list.length;i++){const p=list[i];if(p.st||p.boss)continue;if(p.bad==='ban')p.bad=null;if(p.na===W.ban2&&!p.bad)p.bad='ban'}}
        return list},
      need:p=>p.boss||p.bad==='want'?2:p.bad?0:1,
      ok(p,a){const n=W.need(p);return a===n||a===2&&n===0},
      /* 判完之後的事：線索、頭子、老面孔。回傳要顯示的字 */
      after(p,a,mk,A){if(p.st){const q=p.st.q,ps=a===1,e=ps?q[2]:q[4];W.px.st=[fc.fc,ps?1:0];W.fx(e,A);JOY.pop(ps?q[1]:q[3],'#ffd9a0','老面孔會記得這件事');return}
        if(p.boss){W.px.hit=a===2?1:-1;if(a===2){W.px.c+=150;JOY.pop('抓到走私頭子了！','#ffe27a',CS[P.cs%CS.length][0])}else JOY.pop('走私頭子溜走了','#ff7a7a','下個關口還會遇到他，線索都留著');return}
        if(mk&&p.bad&&a!==1&&W.got<(tl('rec')?2:1)){W.got++;W.clue()}},
      clue(){const i=cl.indexOf(0);if(i<0)return;cl[i]=1;JOY.pop('問到一條線索','#9be7ff','走私頭子'+clue(B,i))},
      fx(e,A){const m=tl('tea')?2:1;if(e==='k')W.clue();else if(e==='p')W.px.pt++;else if(e==='m')W.px.pt--;else if(e==='t')W.addT=12*m;else if(e[0]==='c')W.px.c+=+e.slice(1)*m},
      fields(y){const o=[];if(has('port'))o.push(['weigh',214,y+108,172,64]);if(has('kin'))o.push(['kin',214,y+108,172,64]);if(has('dip'))o.push(['dip',214,y+108,172,64]);return o},
      hit:(p,k)=>p.bad===k||p.bad==='uv'&&k==='seal'||p.bad==='quota'&&k==='ban'||p.bad==='want'&&k==='photo',
      fk:b=>b==='uv'?'seal':b==='quota'?'ban':b==='want'?'photo':b,
      /* 手電筒：先照到才看得清楚，也才點得到 */
      tap(x,y,y0){if(x>14&&x<120&&y>165&&y<205&&has('night')){W.lamp=!W.lamp;beep(W.lamp?760:420,.08);return true}if(has('night')&&!W.lamp&&y>y0-10&&y<y0+186){const d=Math.hypot(x-W.lx,y-W.ly);W.lx=x;W.ly=y;return d>74}return false},
      move(x,y,y0){if(has('night')&&y>y0-20&&y<y0+200){W.lx=x;W.ly=y}},
      draw(c,A,o){const{cur,v,y,ph}=o,top=58,t=A.t;if(!W.ly)W.ly=y+70;
        /* 線索本 */const n=cl.filter(x=>x).length;panel(c,16,114,116,50,'#2a2438',8);T(c,last?'頭子今天會出現':`走私線索 ${n}／3`,74,123,10.5,last?'#ff9a8a':'#9be7ff');[0,1,2].forEach(i=>T(c,cl[i]?clue(B,i):i===n?'點對錯處再拒絕':'？',74,134+i*11.5,10,cl[i]?'#ffe6a8':'#ffffff60'));
        if(has('night')){D.rr(c,16,169,100,32,9,W.lamp?'#8a5aff':'#3a3458');c.lineWidth=1.5;c.strokeStyle='#c8b0ff';c.beginPath();c.roundRect(16,169,100,32,9);c.stroke();T(c,W.lamp?'關掉紫光燈':'打開紫光燈',66,186,13,'#fff')}
        if(has('want'))W.wl.forEach((k,i)=>{const X=270+i*58,Y=top+12;D.rr(c,X,Y,52,58,4,'#e8d4a0');c.save();c.beginPath();c.rect(X+4,Y+4,44,40);c.clip();D.rr(c,X+4,Y+4,44,40,0,'#c8b078');FIG(c,X+26,Y+88,78,XK.look(k),{pose:'idle',ph:0,face:1});c.restore();T(c,'通緝',X+26,Y+51,11,'#a02a2a')});
        if(has('quota')&&cur&&cur.cnt){const X=250,Y=top+12;panel(c,X,Y,134,58,'#2c3a30',8);for(let k=0;k<6;k++){const a=X+24+(k%3)*43,b=Y+16+((k/3)|0)*27,f=cur.cnt[k]>=2;c.globalAlpha=f?.5:1;seal(c,k,a-7,b,20);c.globalAlpha=1;T(c,cur.cnt[k]+'／2',a+13,b+1,10.5,f?'#ff8a7a':'#d8ffd8')}}
        if(cur&&v.d>0){c.save();c.globalAlpha=v.d;c.translate(0,(1-v.d)*-30);const box=(ti,co)=>{SP.shadow(c,300,y+174,86,6,.4);D.rr(c,214,y+104,172,70,6,co);D.rr(c,217,y+120,166,51,4,'#fffaea');T(c,ti,300,y+113,11.5,'#fff')},L=(a,b,x,Y,z)=>{T(c,a,x,Y,10,'#9a7c58',null,'left');T(c,b,x+(z||30),Y,13,'#2a2030',null,'left')};
          if(has('port')){box('貨物申報單','#2a7a8a');L('申報',cur.wd+' 公斤',224,y+133);L('磅秤',cur.wr+' 公斤',224,y+157);ic(c,'錢袋',354,y+146,34)}
          if(has('kin')){box('同行人','#b8683a');L('票上',cur.ct,224,y+133);L('護照',cur.cn,224,y+157);seal(c,cur.cna,358,y+146,40)}
          if(has('dip')){if(cur.dip){box('國　書','#a8801a');T(c,'茲證明持有人',272,y+134,11.5,'#5a4420');T(c,'為本國使節',272,y+154,13,'#3a2810');seal(c,cur.ds,354,y+146,44)}else{c.setLineDash([5,5]);c.lineWidth=2;c.strokeStyle='#ffffff40';c.strokeRect(216,y+110,168,60);c.setLineDash([]);T(c,'（不是使節）',300,y+140,12,'#ffffff80')}}
          if(tl('book')){seal(c,cur.na,186,y+44,24)}if(tl('lens')&&cur.ph!==cur.lk){c.lineWidth=3;c.strokeStyle=`rgba(255,80,80,${.5+.5*Math.sin(t*8)})`;c.strokeRect(18,y+30,74,82)}
          if(tl('cal')){c.lineWidth=2.4;c.strokeStyle='#e0303a';if(cur.exp<o.today){c.beginPath();c.moveTo(98,y+114);c.lineTo(150,y+114);c.stroke()}if(cur.tdate!==o.today){c.beginPath();c.moveTo(254,y+71);c.lineTo(300,y+71);c.stroke()}}
          if(tl('dog')&&cur.items.some(k=>['炸彈','毒液','匕首','戰鎚'].includes(k))&&Math.sin(t*6)>-.3)T(c,'汪！汪！',326,y-122,17,'#ffe27a','#3a1a10');
          if(W.lamp){D.rr(c,4,y-4,392,188,8,'rgba(24,6,60,.82)');if(cur.uv){c.save();c.globalCompositeOperation='lighter';const k=.75+.25*Math.sin(t*5);SP.glow(c,160,y+146,48,'#7affd8',.8*k);c.restore();SP.star(c,160,y+146,16,'#c8fff0');T(c,'真',160,y+147,13,'#0a4a3a')}else{c.lineWidth=2;c.strokeStyle='#8a6ab0';c.setLineDash([4,4]);c.beginPath();c.arc(160,y+146,22,0,7);c.stroke();c.setLineDash([])}T(c,'紫光燈照射中',110,y+40,14,'#b89aff')}
          else if(has('night')){const g=c.createRadialGradient(W.lx,W.ly,26,W.lx,W.ly,104);g.addColorStop(0,'rgba(6,6,24,0)');g.addColorStop(1,'rgba(6,6,24,.90)');c.fillStyle=g;c.fillRect(4,y-4,392,188)}
          c.restore()}
        if(cur&&cur.st&&ph!=='in'){panel(c,16,top+8,232,44,'#fff6e0',10);para(c,cur.st.t,26,top+22,214,12.5,'#3a2a1a',17);D.rr(c,150,y-26,236,20,8,'#2a2038e0');T(c,'老面孔：怎麼判由你決定，不算錯',268,y-16,11.5,'#ffd9a0')}}};
    return W};
  return{DAYS,PO,SEQ,VI,RN,CS,TL,FC,EV,ev,post,boss,clue,face,make}})();
Object.assign(XK.gate.VI,GPOST.VI);
