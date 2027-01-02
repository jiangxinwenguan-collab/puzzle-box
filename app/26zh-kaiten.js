/* ===== 迴轉壽司夜班（代號仍是 conveyor，存檔、星星、排行沿用） =====
   四條帶子一直轉。手指把同色盤子連起來（3 盤以上），放手就疊成一疊送給點那個顏色的客人。
   KTC：規則（不碰畫面，可以單獨快轉測試）；KTN.start：把規則接到畫布與手指；畫面在 28yx-fx-kaiten.js 的 KTA。
   一局＝一晚接一晚，三位客人生氣走掉就打烊；沒有 cfg（每週變奏、舊關卡入口）時只上一晚，招待完就過關。 */
const KTC=(()=>{
  const NM=['鮪魚','玉子','鯖魚','黃瓜捲','章魚'],COL=['#f0503c','#ffc22e','#2f9fe8','#58b83a','#a46ae8'];
  const BY=[292,366,440,514],SP_=74,N=8,LEN=SP_*N,X0=-96,SEAT=[70,200,330];
  /* 客人：w 出現比重、from 第幾晚起、p 耐心倍率、t 小費倍率 */
  const TY=[{n:'熟客',w:10,from:1,p:1,t:1},{n:'急驚風',w:3,from:2,p:.58,t:2},{n:'大胃王',w:3,from:2,p:1.55,t:1.5},{n:'選擇障礙',w:3,from:3,p:1.25,t:1.6},{n:'雙拼客',w:4,from:4,p:1.45,t:1.5},{n:'點菜客',w:4,from:5,p:1.5,t:2},{n:'評論員',w:0,from:99,p:2.6,t:3}];
  /* 特殊軌道、特別的夜晚（每 4 晚一次）、師傅 */
  const LN={fast:['特快軌','這條快一倍，一盤算一盤半'],flip:['來回軌','每 6 秒換一次方向'],tun:['隧道軌','中間被蓋住，出來才看得到'],sear:['炙燒軌','轉久了會炙燒，一盤抵兩盤']};
  const EV=[['包場夜','整團客人一起點，時間內全部出完'],['評論員之夜','評論員坐中間，照他出的三道題上菜'],['停電夜','只有手指旁邊看得清楚，小費多五成']];
  const CF=[['阿翻','翻盤','整間店的盤子變成最多人等的顏色'],['冰姐','定格','帶子停 6 秒'],['招呼伯','招呼','所有客人的耐心補四成'],['火嬸','炙燒','畫面上的盤子全部變成一盤抵兩盤']];
  const CQ=[['一疊 6 盤以上',(n,x)=>n>=6],['疊裡要有辣的或萬用盤',(n,x)=>x.sp],['連續上菜 3 次',(n,x)=>x.cb>=3],['一疊剛好 5 盤',(n,x)=>n===5],['跨三條帶子連起來',(n,x)=>x.ln>=3],['一疊 9 盤以上',(n,x)=>n>=9]];
  const SAY={hi:['還有位子嗎','好餓喔','剛下班','聞香而來','今天要吃飽'],ok:['好吃！','再來再來','這個讚','嗯嗯嗯！'],full:['吃好撐…','褲子要扣不起來了','我明天再減肥','老闆我愛你'],big:['哇，疊這麼高！','這樣我怎麼吃！','拍照拍照！'],any:['隨便，都可以','你決定就好'],no:['啊，不要這個','剛剛才吃過這個','換一種啦'],mad:['我去吃泡麵','不等了！','下次不來了'],hot:['好辣！噴火！','鼻子！鼻子！'],pack:['外帶一份','打包帶走'],hurry:['好了沒？','快餓扁了…','我聽到肚子叫']};
  const UP=[['slow','慢速齒輪','四條帶子都慢 12%'],['tea','熱茶免費','客人耐心多 15%'],['arm','長手臂','可以連更遠的盤子'],['tip','招財貓','小費多 25%'],['gold','金盤加量','連 5 盤就送金盤（原本 6 盤）'],['shout','大嗓門','「開賣囉」多 3 秒，也更快集滿'],['star','招牌菜','多出一種顏色的盤子，更好連'],['snack','小菜墊胃','客人每吃一疊，耐心多補 15%'],['heart','老闆娘道歉','補回一次客人生氣']];
  function make(o){
    o=o||{};const R=o.r||Math.random,S={night:o.night||1,only:o.only?1:0,sh:o.sh||0,life:3,sc:0,plates:0,served:0,top:0,seats:[null,null,null],chain:[],t:0,ph:'open',pt:0,fv:0,ft:0,combo:0,ct:0,up:{},pick:null,ev:[],met:{},cat:null,catT:14,big:0,fed:0,ln:[0,0,0,0],evn:-1,pty:null,cri:null,rev:0,revs:[],frz:0,chef:o.chef===undefined?-1:o.chef,sk:1,left:0,star:-1,night0:o.night||1};
    const V=[1,-1,1,-1].map((d,i)=>({d,v:[27,34,30,38][i],off:R()*LEN,p:[]}));S.V=V;
    const lv=()=>S.night,cn=()=>Math.min(5,(S.sh>=2?4:3)+Math.floor(lv()/2)),emit=(k,q)=>S.ev.push(Object.assign({k},q));
    const spd=()=>Math.min(2.1,(1+.055*(lv()-1))*[1,1,1.1,1,.95,1.12][S.sh]||1)*Math.pow(.88,S.up.slow|0)*(S.chain.length?.5:1)*(S.ft>0?.8:1)*(S.frz>0?0:1);
    /* 今晚的軌道和活動：第 4 晚起 1 條、第 8 晚起 2 條；環道屋第 1 晚就有 2 條 */
    const setup=()=>{S.ln=[0,0,0,0];S.evn=-1;S.pty=null;S.cri=null;S.sk=1;S.cw=0;if(S.only)return;const k=S.sh===3?Math.min(3,2+Math.floor(lv()/9)):lv()>=12?3:lv()>=8?2:lv()>=4?1:0,L=shuffle(R,[0,1,2,3]),T_=shuffle(R,Object.keys(LN));for(let i=0;i<k;i++)S.ln[L[i]]=T_[i];const g=S.sh===5?2:S.sh===4?3:4;if(lv()%g===0)S.evn=S.sh===4&&lv()%2?1:(lv()/g-1+S.sh)%3|0;V.forEach((l,i)=>{l.d=[1,-1,1,-1][i];l.ft=6});if(S.evn===0)party(0)};
    const party=r=>{const c=shuffle(R,[...Array(cn()).keys()]).slice(0,r?3:2),b=5+Math.floor(lv()*.55)+r*2;S.pty={r,o:c.map(c=>{const n=b+Math.floor(R()*4);return{c,n,m:n}}),t:0,mt:0};S.pty.mt=S.pty.t=c.length*(21-Math.min(7,lv()*.35))*(1+.1*(S.up.tea|0))+6;const f=shuffle(R,[...Array(10).keys()]);S.seats.forEach((_,i)=>{S.seats[i]={f:f[i],k:0,o:[],p:99,mp:99,st:0,a:0,fat:0,last:-1,say:pick(R,SAY.hi),sy:1.6,mood:0,hu:0,pty:1}});S.come=total()};
    const roll=()=>{const n=S.ft>0?2:cn();if(S.ft>0)return{c:S.fc[Math.floor(R()*2)],t:0};if(S.star>=0&&R()<.14)return{c:S.star,t:0};
      /* 有客人在等的顏色多出一點，才不會一直等不到 */if(R()<.30){const w=S.seats.filter(g=>g&&g.st===1).flatMap(g=>g.o.filter(q=>q.c>=0&&q.n>0).map(q=>q.c));if(w.length)return{c:w[Math.floor(R()*w.length)],t:0}}
      const p={c:Math.floor(R()*n),t:0};if(lv()>1&&R()<.045)p.h=1;return p};
    V.forEach(b=>{for(let i=0;i<N;i++)b.p.push(Object.assign(roll(),{t:1}))});
    const pos=(b,i)=>{const q=((i*SP_+V[b].off)%LEN+LEN)%LEN;return[X0+q,BY[b]]};S.pos=pos;S.at=(b,i)=>V[b].p[i];
    const vis=x=>x>16&&x<384,hid=(b,x)=>S.ln[b]==='tun'&&x>128&&x<272;S.hid=hid;S.reach=()=>114+(S.up.arm|0)*16;
    /* ---- 客人 ---- */
    const total=()=>S.only?6+Math.min(6,Math.floor(lv()/2)):Math.min(14,4+lv());S.total=total;S.come=0;setup();
    const guest=()=>{const L=TY.map((q,i)=>i).filter(i=>TY[i].from<=lv()),w=L.reduce((a,i)=>a+TY[i].w,0);let z=R()*w,k=0;for(const i of L){z-=TY[i].w;if(z<=0){k=i;break}}
      const used=S.seats.filter(Boolean).map(g=>g.f);let f;do f=Math.floor(R()*10);while(used.includes(f));
      const busy=S.seats.filter(Boolean).flatMap(g=>g.o.map(q=>q.c)),C=()=>{for(let a=0;a<6;a++){const c=Math.floor(R()*cn());if(!busy.includes(c)){busy.push(c);return c}}return Math.floor(R()*cn())};
      const base=()=>Math.min(12,3+Math.floor(lv()/6)+Math.floor(R()*(1.6+lv()*.55)));let ord;
      if(k===5)ord=[{c:C(),n:3+Math.floor(R()*Math.min(5,1.5+lv()*.25)),ex:1}];else if(k===2)ord=[{c:C(),n:Math.min(16,base()+5+Math.floor(lv()*.5))}];else if(k===3)ord=[{c:-1,n:Math.min(5,2+Math.floor(lv()/5)+(R()<.4?1:0))}];else if(k===4)ord=[{c:C(),n:base()},{c:C(),n:base()}];else ord=[{c:C(),n:base()}];
      ord.forEach(q=>q.m=q.n);const p=Math.max(7,(32-lv()*1.1-Math.max(0,lv()-5)*.95)*TY[k].p*(1+.15*(S.up.tea|0)));return{f,k,o:ord,p,mp:p,st:0,a:0,fat:0,last:-1,say:k===3?pick(R,SAY.any):R()<.5?pick(R,SAY.hi):'',sy:2.2,mood:0,hu:0}};
    const need=g=>g.o.reduce((a,q)=>a+q.n,0);
    const bye=(i,ok)=>{const g=S.seats[i];g.st=ok?2:3;g.a=0;if(ok){S.served++;const v=Math.round((40+60*g.p/g.mp)*TY[g.k].t*tipX());S.sc+=v;g.say=pick(R,SAY.full);g.sy=1.4;emit('done',{i,v});S.met[g.f]=(S.met[g.f]|0)+1}else{S.life--;S.left++;S.combo=0;g.say=pick(R,SAY.mad);g.sy=1.6;emit('mad',{i})}};
    const tipX=()=>(1+.25*(S.up.tip|0))*[1,1.3,1.6,1.8,2,2.3][S.sh]*(S.evn===2?1.5:1)*(1+.08*S.rev);
    /* ---- 連盤子 ---- */
    const top=()=>S.chain[S.chain.length-1],same=(a,b)=>a[0]===b[0]&&a[1]===b[1],cc=()=>{for(const q of S.chain){const p=V[q[0]].p[q[1]];if(p&&!p.g)return p.c}return-1};S.cc=cc;
    const fit=(b,i)=>{const p=V[b].p[i];if(!p||p.t<.5)return false;const c=cc();return p.g||c<0||p.c===c};
    const near=(x,y,r)=>{let z=null,d=r;for(let b=0;b<4;b++){if(Math.abs(BY[b]-y)>r)continue;for(let i=0;i<N;i++){const p=V[b].p[i];if(!p)continue;const q=pos(b,i),e=hyp(q[0]-x,q[1]-y);if(e<d&&vis(q[0])&&!hid(b,q[0])){d=e;z=[b,i]}}}return z};S.near=near;
    S.down=(x,y)=>{if(S.ph!=='run')return false;if(S.cat&&hyp(S.cat.x-x,S.cat.y-10-y)<42){S.sc+=30;emit('cat',{x:S.cat.x,y:S.cat.y,v:30});S.cat.go=1;return true}
      const z=near(x,y,42);if(!z)return false;S.chain=[z];S.lt=0;emit('link',{n:1,x,y});return true};
    S.move=(x,y)=>{if(!S.chain.length)return;const z=near(x,y,35);if(!z)return;const k=S.chain.findIndex(q=>same(q,z)),L=S.chain.length;
      if(k>=0){if(k===L-2){S.chain.pop();emit('unlink',{n:L-1})}return}
      if(!fit(z[0],z[1]))return;const a=pos(...top()),b=pos(...z);if(hyp(a[0]-b[0],a[1]-b[1])>S.reach())return;S.chain.push(z);emit('link',{n:L+1,x:b[0],y:b[1]})};
    S.up_=()=>{const L=S.chain;if(!L.length)return;S.chain=[];if(L.length<3){if(L.length>1)emit('few',{n:L.length});return}serve(L)};
    function serve(L){const n=L.length,ps=L.map(q=>{const p=V[q[0]].p[q[1]];return{x:pos(...q)[0],y:pos(...q)[1],c:p.c,g:p.g,h:p.h,z:p.z>=1,b:q[0]}}),nc=ps.find(p=>!p.g),c=nc?nc.c:-2,hot=ps.some(p=>p.h);
      /* m＝抵幾盤：炙燒抵兩盤、特快軌抵一盤半 */const m=n+Math.floor(ps.reduce((a,p)=>a+(p.z?1:0)+(S.ln[p.b]==='fast'?.5:0),0));L.forEach(q=>V[q[0]].p[q[1]]={e:1.1+R()*1});S.plates+=n;if(n>S.top)S.top=n;
      S.combo++;S.ct=6;const v=Math.round(m*10*(1+Math.max(0,n-3)*.14)*(1+Math.min(12,S.combo-1)*.08)*(hot?2:1)*tipX());S.sc+=v;
      /* 送給誰：點這色又最急的；全金盤隨便送；選擇障礙要跟上一疊不同色 */let bi=-1,bs=1e9;S.seats.forEach((g,i)=>{if(!g||g.st!==1||g.k===6||g.pty)return;const w=g.o.findIndex(q=>q.n>0&&(!q.ex||n===q.n)&&(q.c===c||c===-2||q.c<0&&g.last!==c));if(w<0)return;const u=g.p/g.mp+(g.o[w].c<0?.35:0);if(u<bs){bs=u;bi=i}});
      let kind='pack';if(S.pty){const P=S.pty,q=P.o.find(q=>q.n>0&&(q.c===c||c===-2));if(q){q.n=Math.max(0,q.n-m);kind='eat';bi=Math.floor(R()*3);const g=S.seats[bi];if(g){g.hop=1;g.fat=Math.min(1,g.fat+n*.04);g.say=pick(R,n>=8?SAY.big:SAY.ok);g.sy=1.2}if(P.o.every(q=>!q.n)){const v=Math.round((150+P.t/P.mt*150)*(1+lv()*.06)*tipX());S.sc+=v;emit('pty',{v,r:P.r});if(P.r<1)party(1);else{S.pty=null;S.seats.forEach((g,i)=>{if(g)bye(i,1)})}}}}
      else if(bi>=0){const g=S.seats[bi],q=g.o.find(q=>q.n>0&&(q.c===c||c===-2||q.c<0&&g.last!==c));kind='eat';const was=q.n;q.n=Math.max(0,q.n-(q.c<0?1:q.ex?q.n:m));g.last=c;g.fat=Math.min(1,g.fat+n*.045);g.hop=1;g.p=Math.min(g.mp,g.p+g.mp*(.16+.15*(S.up.snack|0)));
        if(hot){g.p-=g.mp*.12;g.fire=1.3;g.say=pick(R,SAY.hot)}else g.say=pick(R,n>=8?SAY.big:SAY.ok);g.sy=1.3;if(q.c>=0&&n>=was+4){S.sc+=20;emit('extra',{i:bi,v:20})}if(!need(g))bye(bi,1)}
      else{const x=S.seats.find(g=>g&&g.st===1&&g.k===5&&g.o[0].c===c);if(x){x.say=`要剛好 ${x.o[0].n} 盤`;x.sy=1.6}const w=S.seats.findIndex(g=>g&&g.st===1&&g.k===3&&g.last===c);if(w>=0){S.seats[w].say=pick(R,SAY.no);S.seats[w].sy=1.6}}
      /* 評論員：不管送給誰，符合題目就算 */if(S.cri&&S.cri.g.st===1){const K=S.cri,x={sp:ps.some(p=>p.h||p.g),cb:S.combo,ln:new Set(ps.map(p=>p.b)).size};if(CQ[K.q[K.i]][1](n,x)){K.i++;K.g.hop=1;K.g.p=Math.min(K.g.mp,K.g.p+K.g.mp*.25);emit('cri',{i:K.i});if(K.i>=3){S.rev+=3;S.revs.push(3);const s=S.seats.indexOf(K.g);K.g.o=[];if(s>=0)bye(s,1);K.g.say='三顆星！';S.cri=null}}}
      if(S.ft<=0){S.fv+=n*(1+.2*(S.up.shout|0));if(S.fv>=34){S.fv=0;S.ft=7+3*(S.up.shout|0);const w=S.seats.filter(g=>g&&g.st===1).flatMap(g=>g.o.filter(q=>q.c>=0&&q.n>0).map(q=>q.c));const a=w.length?w[0]:Math.floor(R()*cn());let b=w.find(q=>q!==a);if(b===undefined)b=(a+1)%cn();S.fc=[a,b];V.forEach(l=>l.p.forEach(p=>{if(p.c!==undefined&&!p.g){p.c=S.fc[Math.floor(R()*2)];p.h=0;p.t=.2+R()*.3}}));emit('fever')}}
      if(n>=(S.up.gold?5:6)){const f=[];V.forEach((l,b)=>l.p.forEach((p,i)=>{if(p.c!==undefined&&!p.g&&vis(pos(b,i)[0]))f.push([b,i])}));for(let k=0;k<1+(n>=10?1:0)&&f.length;k++){const z=f.splice(Math.floor(R()*f.length),1)[0];V[z[0]].p[z[1]]={c:0,g:1,t:0};emit('gold',{x:pos(...z)[0],y:pos(...z)[1]})}}
      emit('serve',{ps,n,c,v,to:bi,kind,hot,combo:S.combo})}
    /* ---- 時間 ---- */
    S.choose=k=>{if(!S.pick)return;const u=S.pick[k];if(!u)return;if(u[0]==='heart')S.life=Math.min(3,S.life+1);else if(u[0]==='star'){S.star=Math.floor(R()*3);S.up.star=1}else S.up[u[0]]=(S.up[u[0]]|0)+1;S.pick=null;S.night++;S.come=0;S.ph='open';S.pt=0;S.seats=[null,null,null];setup();emit('up',{u})};
    /* 師傅的招式：一晚一次 */S.skill=()=>{if(S.ph!=='run'||S.chef<0||!S.sk||S.chain.length)return false;S.sk=0;const k=S.chef;if(k===0){const w=(S.pty?S.pty.o:S.seats.filter(g=>g&&g.st===1).flatMap(g=>g.o)).filter(q=>q.c>=0&&q.n>0).sort((a,b)=>b.n-a.n)[0],c=w?w.c:Math.floor(R()*cn());V.forEach(l=>l.p.forEach(p=>{if(p.c!==undefined&&!p.g&&R()<.8){p.c=c;p.t=.2+R()*.3}}))}else if(k===1)S.frz=6;else if(k===2){S.seats.forEach(g=>{if(g&&g.st===1)g.p=Math.min(g.mp,g.p+g.mp*.4)});if(S.pty)S.pty.t=Math.min(S.pty.mt,S.pty.t+S.pty.mt*.3)}else V.forEach(l=>l.p.forEach(p=>{if(p.c!==undefined)p.z=1}));emit('skill',{k});return true};
    S.step=dt=>{S.t+=dt;S.pt+=dt;if(S.ph==='pick'||S.ph==='end')return;if(S.frz>0)S.frz-=dt;
      const s=spd();V.forEach((l,b)=>{const o=l.p.map((p,i)=>pos(b,i)[0]);const K=S.ln[b];if(K==='flip'&&S.ph==='run'&&!S.chain.length&&(l.ft-=dt)<=0){l.ft=6;l.d*=-1;emit('flip',{b})}let mv=l.d*l.v*s*dt*(K==='fast'?1.9:1);if(K==='sear')l.p.forEach((p,i)=>{if(p.c!==undefined&&!p.g&&!(p.z>=1)){p.z=(p.z||0)+dt/7;if(p.z>=1)emit('sear',{b,i})}});l.off=((l.off+mv)%LEN+LEN)%LEN;
        l.p.forEach((p,i)=>{const x=pos(b,i)[0];if(Math.abs(x-o[i])>LEN/2){if(S.chain.some(q=>q[0]===b&&q[1]===i)||p.z>=1&&p.c!==undefined&&R()<.6)return;if(p.e!==undefined||p.cat===undefined&&R()<.55)l.p[i]=Object.assign(roll(),{t:1})}
          p=l.p[i];if(p.e!==undefined){p.e-=dt;if(p.e<=0&&!(S.cat&&S.cat.b===b&&S.cat.i===i))l.p[i]=roll()}else if(p.t<1)p.t=Math.min(1,p.t+dt*3.4)})});
      if(S.chain.length){S.lt+=dt;/* 盤子快轉出畫面、拉太遠或想太久，就自動送出 */const far=S.chain.some((q,k)=>{const a=pos(...q);if(!vis(a[0]))return true;if(!k)return false;const b=pos(...S.chain[k-1]);return hyp(a[0]-b[0],a[1]-b[1])>S.reach()+52});if(far||S.lt>8){emit('auto');S.up_()}}
      if(S.ph==='open'){if(S.pt>1.5){S.ph='run';S.sp=0}return}
      if(S.combo&&!S.chain.length&&(S.ct-=dt)<=0)S.combo=0;if(S.ft>0){S.ft-=dt;if(S.ft<=0)emit('fevend')}
      if(S.pty&&S.ft<=0&&(S.pty.t-=dt*(S.chain.length?.75:1))<=0){S.pty=null;S.life--;S.left++;S.combo=0;S.seats.forEach((g,i)=>{if(g){g.st=3;g.a=0;g.say=pick(R,SAY.mad);g.sy=1.6}});emit('mad',{i:1})}
      if(S.evn===1&&!S.cw&&S.come>=2&&!S.seats[1]){S.cw=1;const g=guest();Object.assign(g,{f:9,k:6,o:[{c:-9,n:1,m:1}],p:0,say:'我隨便看看',sy:2});g.mp=g.p=70-Math.min(25,lv());S.seats[1]=g;S.cri={g,i:0,q:shuffle(R,lv()<8?[0,1,2,4]:[0,1,2,3,4,5]).slice(0,3)};emit('come',{i:1,cri:1});return}
      S.sp-=dt;S.seats.forEach((g,i)=>{if(!g&&S.evn===1&&!S.cw&&i===1&&S.come>=2)return;if(!g){if(S.come<total()&&S.sp<=0){S.seats[i]=guest();S.come++;S.sp=1.1;emit('come',{i})}return}
        g.a+=dt;g.sy-=dt;if(g.hop>0)g.hop-=dt*2.2;if(g.fire>0)g.fire-=dt;if(g.st===0&&g.a>.55){g.st=1;g.a=0}
        else if(g.st===1&&g.pty){}else if(g.st===1){if(S.ft<=0)g.p-=dt*(S.chain.length?.75:1);if(g.p<g.mp*.3&&!g.hu){g.hu=1;g.say=pick(R,SAY.hurry);g.sy=1.6;emit('hurry',{i})}if(g.p>g.mp*.45)g.hu=0;if(g.p<=0){if(g.k===6){const n=S.cri?S.cri.i:0;S.rev+=n;S.revs.push(n);S.cri=null;g.st=n?2:3;g.a=0;g.say=n?`${n} 顆星，還行`:'沒有星星';g.sy=1.8;emit('crie',{n})}else bye(i,0)}}
        else if(g.st>1&&g.a>1.25)S.seats[i]=null});
      /* 偷吃貓：坐在帶子上轉，一盤接一盤吃 */
      if(S.cat){const k=S.cat,q=pos(k.b,k.i);k.x=q[0];k.y=q[1];k.a+=dt;if(k.go){k.go+=dt;if(k.go>1.7){S.cat=null;V[k.b].p[k.i]=roll()}}else{k.e-=dt;if(k.e<=0){k.e=2;const w=[1,-1].map(d=>(k.i+d+N)%N).find(i=>V[k.b].p[i].c!==undefined&&!S.chain.some(q=>q[0]===k.b&&q[1]===i));if(w!==undefined){const z=pos(k.b,w);emit('nom',{x:z[0],y:z[1],c:V[k.b].p[w].c});V[k.b].p[w]={e:2.5};if(++k.n>=4)k.go=1}}if(k.x<-60||k.x>455){S.cat=null;V[k.b].p[k.i]=roll()}}}
      else if(lv()>2&&!S.chain.length&&(S.catT-=dt)<=0){S.catT=(S.sh===1?12:19)+R()*8;const b=Math.floor(R()*4),L=[];for(let i=0;i<N;i++){const x=pos(b,i)[0];if(V[b].d>0?x>10&&x<110:x>290&&x<390)L.push(i)}if(L.length){const i=L[0],q=pos(b,i);V[b].p[i]={e:99,cat:1};S.cat={b,i,x:q[0],y:q[1],a:0,e:1.6,n:0,go:0};emit('meow')}}
      if(S.life<=0&&S.ph==='run'){S.ph='end';S.chain=[];emit('end',{win:0})}
      else if(S.come>=total()&&S.seats.every(g=>!g)){if(S.only){S.ph='end';emit('end',{win:1});return}S.ph='pick';S.chain=[];const L=UP.filter(u=>u[0]==='heart'?S.life<3:u[0]==='gold'||u[0]==='star'?!S.up[u[0]]:(S.up[u[0]]|0)<4),z=shuffle(R,L.slice()).slice(0,3);if(S.life<2&&!z.some(u=>u[0]==='heart'))z[2]=UP[8];S.pick=z;emit('night')}};
    return S}
  /* 自動玩家：找最長的一串。q 是手速（秒／盤），測難度與試玩用 */
  function plan(S){const want=new Map();let ex=new Map();S.seats.forEach(g=>{if(g&&g.st===1&&g.k===5&&g.o[0].n>0)ex.set(g.o[0].c,g.o[0].n)});if(S.pty)S.pty.o.forEach(o=>{if(o.n>0)want.set(o.c,4)});S.seats.forEach(g=>{if(!g||g.st!==1)return;g.o.forEach(o=>{if(o.n<=0)return;const u=2-g.p/g.mp;if(o.c>=0)want.set(o.c,Math.max(want.get(o.c)||0,u*3));else for(let c=0;c<5;c++)if(c!==g.last)want.set(c,Math.max(want.get(c)||0,u*2))})});
    let best=null,bs=0;const A=[];for(let b=0;b<4;b++)for(let i=0;i<8;i++){const p=S.at(b,i),x=S.pos(b,i)[0];if(p&&p.c!==undefined&&p.t>=.5&&x>44&&x<356&&!S.hid(b,x))A.push([b,i,p,...S.pos(b,i)])}
    for(const s of A){if(s[2].g)continue;const c=s[2].c,seen=new Set([s]),P=[s];for(;;){const l=P[P.length-1];let z=null,zd=-1;for(const q of A){if(seen.has(q)||!(q[2].g||q[2].c===c)||hyp(q[3]-l[3],q[4]-l[4])>S.reach()-8)continue;const d=-A.filter(w=>!seen.has(w)&&w!==q&&(w[2].g||w[2].c===c)&&hyp(w[3]-q[3],w[4]-q[4])<S.reach()-8).length;if(d>zd||!z){zd=d;z=q}}if(!z)break;seen.add(z);P.push(z)}
      if(P.length<3)continue;if(ex.has(c)&&P.length>ex.get(c))P.length=ex.get(c);const v=P.length*(1+(want.get(c)||0));if(v>bs){bs=v;best=P}}
    return best&&best.map(q=>[q[0],q[1]])}
  return{NM,COL,BY,SEAT,TY,UP,LN,EV,CF,CQ,make,plan}})();
if(typeof window!=='undefined')window.KTC=KTC;
/*UI*/
const KTN=(()=>{
  const {T}=XK,SHOP=[['街角小店',0,'三條街外都聞得到醋飯香，最好上手'],['港口夜市',60,'偷吃貓很多，小費多三成'],['雲端旋轉廳',200,'帶子快、顏色多，小費多六成'],['地下環道屋',400,'第一晚就有兩條特殊軌道，小費多八成'],['溫泉旅館',700,'每三晚一次特別夜，評論員愛來，小費兩倍'],['末班餐車',1100,'每兩晚就有包場、評論員或停電，小費 2.3 倍']];
  const NEW={2:'新客人：急驚風、大胃王。有「辣」的盤子小費加倍，但會嗆到客人',3:'選擇障礙每疊都要不同顏色；偷吃貓來了，點牠趕走',4:'雙拼客一次點兩種顏色',5:'點菜客要剛好的盤數，多一盤少一盤都不收',6:'客人越來越餓，連長一點才夠吃'};
  const sub=(S,d)=>{const L=S.ln.filter(Boolean),e=S.evn>=0?`${KTC.EV[S.evn][0]}：${KTC.EV[S.evn][1]}`:'';return e||NEW[S.night]||(L.length?`${KTC.LN[L[S.night%L.length]][0]}：${KTC.LN[L[S.night%L.length]][1]}`:d||'')};
  const PT=[523,587,659,784,880,1047,1175,1319,1568,1760];
  /* 沒有立體材質機時的簡單盤子 */
  const plate=(c,x,y,k,r)=>{c.fillStyle='#0005';c.beginPath();c.ellipse(x,y+5,r,r*.62,0,0,7);c.fill();c.fillStyle=k>4?'#ffd84a':KTC.COL[k];c.beginPath();c.ellipse(x,y,r,r*.64,0,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();c.fillStyle='#fff';c.beginPath();c.ellipse(x,y-2,r*.55,r*.26,0,0,7);c.fill();c.fillStyle=k>4?'#ff8a1e':shade(KTC.COL[k],-.1);c.beginPath();c.roundRect(x-r*.52,y-r*.42,r*1.04,r*.32,r*.14);c.fill()};
  function start(n,el,ui){
    const fc=FREE.run('conveyor'),S=KTC.make(fc?{sh:fc.sh|0,chef:fc.ch===undefined?-1:fc.ch}:{night:Math.min(9,1+Math.floor(n/60)),only:1}),X={},FX={fly:[],pops:[],shake:0};let fin=0,ban={t:0,n:S.night,sub:sub(S)},tip=fc?!fc.old:n<3,bw=0,plan=null,pi=0;
    const say=(x,y,s,c,z)=>PX.txt(x,y,s,c,z||16);
    const ev=()=>{for(const e of S.ev.splice(0)){
      if(e.k==='link')beep(PT[Math.min(9,e.n-1)],.07,'triangle',.06);else if(e.k==='unlink')beep(330,.05);else if(e.k==='few'){beep(200,.08,'sine',.05);say(200,560,'要連 3 盤以上','#ffd9a8',16)}
      else if(e.k==='serve'){const tx=e.to>=0?KTC.SEAT[e.to]+38:352,ty=e.to>=0?236:604;FX.fly.push({ps:e.ps,tx,ty,t:0,to:e.to,c:e.c,n:e.n});tip=0;if(e.n>=7)FX.shake=.25;if(e.n>=6)JOY.pop(`一疊 ${e.n} 盤！`,'#ffd166',e.n>=12?'全店都站起來看':e.n>=9?'客人倒吸一口氣':'送你一盤萬用金盤');say(e.to>=0?KTC.SEAT[e.to]:300,e.to>=0?150:560,`+${e.v}`,e.hot?'#b8ff8a':'#ffe27a',17+Math.min(9,e.n));if(e.kind==='pack')say(300,582,'沒人點，外帶',"#d8c8b8",13);if(e.combo>2)say(60,560,`連續上菜 ×${e.combo}`,'#8affd8',15);[0,1,2].forEach(k=>beep([660,880,1175][k]*(1+Math.min(e.n,12)*.02),.09,'sine',.05,k*.05))}
      else if(e.k==='done'){say(KTC.SEAT[e.i],184,`小費 +${e.v}`,'#8affb0',18);[784,988,1319].forEach((f,k)=>beep(f,.14,'triangle',.05,.1+k*.07))}
      else if(e.k==='mad'){FX.shake=.35;beep(150,.3,'sawtooth',.05);say(KTC.SEAT[e.i],168,'氣走了！','#ff8a7a',20)}
      else if(e.k==='come')beep(1047,.06,'sine',.035);else if(e.k==='hurry')beep(440,.08,'square',.02);
      else if(e.k==='fever'){JOY.pop('開賣囉！','#ff9a3a','只剩兩種顏色，盡量連長！');[523,659,784,1047].forEach((f,k)=>beep(f,.14,'square',.03,k*.07))}
      else if(e.k==='gold'){FX.pops.push({x:e.x,y:e.y,t:0});beep(1568,.16,'sine',.05,.12)}
      else if(e.k==='meow'){say(200,560,'偷吃貓來了，點牠！','#ffd166',16);beep(700,.12,'sine',.05);beep(520,.16,'sine',.05,.1)}else if(e.k==='nom'){beep(260,.06,'square',.03);say(e.x,e.y-20,'喵嗚','#ffd9a8',14)}else if(e.k==='cat'){say(e.x,e.y-30,`趕跑了 +${e.v}`,'#ffe27a',16);beep(900,.08);beep(1200,.08,'triangle',.05,.07)}
      else if(e.k==='pty'){say(200,150,`包場 +${e.v}`,'#ffe27a',24);JOY.pop(e.r?'包場大成功！':'再加點一輪！','#ffd166');[659,880,1175].forEach((f,k)=>beep(f,.16,'triangle',.05,k*.08))}else if(e.k==='cri'){JOY.pop(`第 ${e.i} 顆星`,'#ffe27a',e.i>2?'評論員站起來鼓掌':'評論員點點頭');beep(1319,.2,'sine',.05)}else if(e.k==='crie')say(200,160,e.n?`評論 ${e.n} 顆星`:'沒有星星','#ffe27a',20);else if(e.k==='flip')beep(380,.05,'square',.02);else if(e.k==='skill'){const q=KTC.CF[e.k2===undefined?S.chef:0];JOY.pop(q[1]+'！','#8affd8',q[2]);beep(880,.2,'triangle',.06)}
      else if(e.k==='night'){[523,659,784,1047,1319].forEach((f,k)=>beep(f,.16,'triangle',.05,k*.08))}
      else if(e.k==='up'){beep(988,.12);ban={t:0,n:S.night,sub:sub(S,`${e.u[1]}：${e.u[2]}`)}}
      else if(e.k==='end'){fin=e.win?.9:1.3}}};
    const over=()=>{const w=S.ph==='end'&&S.life>0;if(!fc)return w?A.end(ui,true,S.life>=3?3:2,`招待 ${S.served} 位客人・小費 ${S.sc}`):A.end(ui,false,0,`招待了 ${S.served} 位・最高一疊 ${S.top} 盤`,'三位客人氣走了');
      const k=S.night-1;fc.sc=[S.sc,k,S.served,S.plates,S.top,S.met,S.rev,S.revs];A.end(ui,k>=2,k>=9?3:k>=5?2:1,`撐過 ${k} 晚・小費 ${S.sc}`,'今晚打烊')};
    const card=i=>[30,232+i*88,340,76];
    const A=arena(el,{
      down(x,y){if(S.ph==='pick'){if(S.pt>.4)S.pick.forEach((u,i)=>{if(S.pick&&inR(x,y,card(i)))S.choose(i)});ev();return}if(S.chef>=0&&x>326&&y>572&&y<640){if(!S.skill())beep(170,.06);ev();return}S.down(x,y);ev()},
      move(x,y,dx,dy){if(!S.chain.length)return;const k=Math.max(1,Math.ceil(hyp(dx,dy)/14));for(let i=k-1;i>=0;i--)S.move(x-dx*i/k,y-dy*i/k);ev()},
      up(x,y,a,b,cancel){if(S.ph==='run')S.up_();ev()},
      update(dt){if(fin){fin-=dt;S.seats.forEach(g=>{if(g)g.a+=dt});if(fin<=0){fin=0;over()}}else{const p0=S.ph;S.step(dt);if(S.ph==='pick'&&p0!=='pick')S.pt=0;ev()}ban.t+=dt;FX.shake=Math.max(0,FX.shake-dt);FX.fly=FX.fly.filter(f=>(f.t+=dt)<1.5);FX.pops=FX.pops.filter(f=>(f.t+=dt)<.7)},
      draw(c){KTA.draw(c,A,{x:X,S,FX,ban,tip,card,fc,plate,T})}});
    if(A.step)A._S=S;
    return{destroy:A.stop,gift(){if(A.done||fin)return'';S.seats.forEach(g=>{if(g&&g.st===1)g.p=g.mp});if(S.life<3)S.life++;return'請客人喝熱茶，耐心全部補滿'},_S:S,
      /* 自動試玩：每次呼叫做一個動作 */_bot(){if(S.ph==='pick'){if(S.pt>.6)S.choose(0);ev();return}if(S.ph!=='run')return;if(!plan){if(S.cat&&!S.cat.go&&S.cat.a>1.5)S.down(S.cat.x,S.cat.y-10);plan=KTC.plan(S);pi=0;if(!plan)return;const q=S.pos(...plan[0]);A.ptr.x=q[0];A.ptr.y=q[1];S.down(...q);pi=1;if(S.sk&&S.chef>=0&&S.seats.some(g=>g&&g.st===1&&g.p<g.mp*.35)){S.up_();S.skill();plan=null}}else if(pi<plan.length&&S.chain.length){const q=S.pos(...plan[pi++]);A.ptr.x=q[0];A.ptr.y=q[1];S.move(...q)}else{S.up_();plan=null}ev()}}}
  return{start,SHOP,plate}})();

/* ---------- 大廳：選店、熟客本、疊盤稱號 ---------- */
{const ID='conveyor',{SHOP,plate}=KTN,GN=['火尾狐','潮汐龜','森林鹿','光羽鷹','影爪狼','泥石怪','冰晶鰻','熔岩獸','日冕獅','夜夢魘'],TT=[[6,'手很穩的學徒'],[8,'疊盤好手'],[10,'平衡大師'],[12,'盤子摩天樓'],[15,'消防隊來關切'],[20,'請勿靠近']],num=v=>Number(v||0).toLocaleString('en-US'),add1=(s,k,v)=>s[k]=(s[k]|0)+v;
 const guest=s=>(s.g|0)+Math.floor(prog(GAMES.find(g=>g.id===ID)).stars/6),op=(s,i)=>guest(s)>=SHOP[i][1],cur=s=>op(s,s.sh|0)?s.sh|0:0,co=[2,6,12,20],cop=(s,i)=>(s.rs|0)>=co[i],ch=s=>s.ch!==undefined&&s.ch>=0&&cop(s,s.ch)?s.ch:cop(s,0)&&s.ch===undefined?0:-1,go=i=>{const s=FREE.of(ID);s.sh=i;FREE.go(ID,{nm:SHOP[i][0],sh:i,ch:ch(s),old:s.run|0,best:(s.b||{})['s'+i]|0})};
 const pl=(c,k,x,y,r)=>typeof KTA!=='undefined'&&KTA.plate?KTA.plate(c,x,y,k,r):plate(c,x,y,k,r);
 FREE.add(ID,{desc:'四條帶子一直轉，手指滑過同色的盤子把它們連起來，連 3 盤以上放手，就會疊成一疊送到客人面前。客人等太久會生氣走掉，走三位就打烊。每撐過一晚挑一樣升級，看你能開到第幾晚、一疊能疊多高。',
  prog:s=>s.run?`最久開到第 ${((s.b||{}).n|0)+1} 晚`:'',stat:s=>[[num(Math.max(0,...SHOP.map((_,i)=>i).map(i=>(s.b||{})['s'+i]|0))),'最多小費'],[(s.b||{}).n|0,'撐過幾晚'],[s.top|0,'最高一疊']],
  main:s=>[`開店・${SHOP[cur(s)][0]}`,()=>go(cur(s))],
  art:(c,a,w,h)=>{const i=+a.slice(1),t=performance.now()/1e3;const g=c.createLinearGradient(0,0,0,h);(a[0]==='g'?['#6a4028','#2a1610']:[['#7a4426','#2c150c'],['#274a78','#101c38'],['#6a4a9a','#1c1440'],['#2a6a5a','#0c2420'],['#a85a3a','#3a1410'],['#3a3a5a','#12121e']][i]).forEach((k,j)=>g.addColorStop(j,k));c.fillStyle=g;c.fillRect(0,0,w,h);if(a[0]==='g'){XK.beast(c,w/2,h*.55,h*.8,i,t,0);return}
    [.36,.74].forEach((y,j)=>{c.fillStyle='#4a5262';c.fillRect(0,h*y-h*.16,w,h*.32);c.fillStyle='#aab4c8';c.fillRect(0,h*y-h*.17,w,1.6);for(let k=-1;k<4;k++){const sp=w*.42,x=((k*sp+t*(j?-9:12)*(1+i*.4))%(sp*4)+sp*4)%(sp*4)-sp*.6;pl(c,[0,1,2,3,4][(k+j*2+i+6)%5],x,h*y,h*.17)}})},
  html:s=>{const j=cur(s),nx=SHOP.findIndex((_,i)=>!op(s,i)),mt=s.met||{},tn=TT.find(q=>(s.top|0)<q[0]);return FREE.sec('今晚在哪開店',nx>0?`再招待 ${SHOP[nx][1]-guest(s)} 位開${SHOP[nx][0]}`:'六間都開了',SHOP.map((q,i)=>`<button class="flr${i===j?' on':''}" data-f="go:${i}"${op(s,i)?'':' disabled'}>${FREE.cv('s'+i,84,72)}<span><b>${q[0]}</b><small>${op(s,i)?q[2]:`招待過 ${q[1]} 位客人就會開`}</small></span><em>${(s.b||{})['s'+i]?num(s.b['s'+i])+'<small>最多小費</small>':op(s,i)?'開店 ›':''}</em></button>`).join(''))+
   FREE.sec('師傅',`評論星星 ${s.rs|0} 顆`,`<p>第 4 晚起有特別夜，評論員給的星星會累積，請師傅來幫忙。每晚可以用一次招式。</p><div class="flc">${KTC.CF.map((q,i)=>`<button ${cop(s,i)?`data-f="ch:${i}"`:'disabled'}${ch(s)===i?' class="on"':''}><b>${cop(s,i)?q[0]:'還沒來'}</b><small>${cop(s,i)?`${q[1]}：${q[2]}`:`星星 ${co[i]} 顆會來`}</small></button>`).join('')}</div>`)+
   FREE.sec('疊盤稱號',tn?`一疊 ${tn[0]} 盤就有「${tn[1]}」`:'全部拿到',`<div class="flc">${TT.map(q=>`<button disabled style="${(s.top|0)>=q[0]?'opacity:1':''}"><b>${(s.top|0)>=q[0]?q[1]:'？？？'}</b><small>一疊 ${q[0]} 盤</small></button>`).join('')}</div>`)+
   FREE.sec('熟客本',`認識 ${GN.filter((_,k)=>mt[k]).length}／10 位`,`<div class="flc">${GN.map((q,k)=>`<button disabled style="${mt[k]?'opacity:1':''}">${mt[k]?FREE.cv('g'+k,64,60):''}<b>${mt[k]?q:'？？？'}</b><small>${mt[k]?`吃飽 ${mt[k]} 次`:'還沒來過'}</small></button>`).join('')}</div>`)},
  click:(k,v,s,re)=>{if(k==='ch'){s.ch=ch(s)===+v?-1:+v;FREE.sv();re()}else go(+v)},
  done:(c,win,st,s)=>{const [sc,k,g,p,top,met,rv]=c.sc||[0,0,0,0,0,{}],r0=s.rs|0,g0=guest(s),o=s.top|0;add1(s,'run',1);add1(s,'g',g);add1(s,'p',p);add1(s,'rs',rv|0);c.nc=co.findIndex(q=>q>r0&&q<=(s.rs|0));s.met=s.met||{};for(const f in met)s.met[f]=(s.met[f]|0)+met[f];s.top=Math.max(o,top);c.tt=TT.filter(q=>q[0]<=top&&q[0]>o).pop();FREE.chase(s,'n',k);const t=FREE.chase(s,'s'+c.sh,sc);c.nb=s.nb;c.nw=SHOP.findIndex(q=>q[1]>g0&&q[1]<=guest(s));const n=SHOP.find(q=>q[1]>guest(s)),m=TT.find(q=>q[0]>s.top);
    return t.replace(/ 分/g,' 元')+(c.nc>=0?`・${KTC.CF[c.nc][0]}來店裡幫忙了`:c.tt?`・新稱號「${c.tt[1]}」`:c.nw>0?`・開了${SHOP[c.nw][0]}`:n?`・再 ${n[1]-guest(s)} 位客人開${n[0]}`:m?`・差 ${m[0]-s.top} 盤拿「${m[1]}」`:'')},
  after:c=>({t:c.nb?'破紀錄了！':c.tt?`${c.tt[1]}！`:'今晚打烊',ob:c.nw>0?[`去${SHOP[c.nw][0]}開店`,()=>go(c.nw)]:['再開一晚',()=>go(c.sh)]})})}
