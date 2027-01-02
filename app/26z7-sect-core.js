/* ===== 師父，地掃好了：規則 SEC（不碰畫面，可以在 node 單獨跑自動玩家：/mnt/project-files/sect/tools/sim.js） ===== */
const SEC=(()=>{const {ST,NP,GF,PL,JB,SK,EN,WD,OR,TR,UP,AC,IT,RK}=SED,KEY='puzzlebox.sect',KS=Object.keys(ST),T=36;
let M=null,R=null,rnd=Math.random;
const base=()=>({v:1,life:0,fp:0,fpT:0,up:{},or:{},end:{},ev:{},mem:{},tell:{},sk:{},bond:{},wd:{},ct:{},ac:{},run:null,dr:null,hist:[],day:0,last:[],rp:0,ro:{},rc:{},cr:{},sg:0,nd:0,ring:0,lv:0,es:{},oc:{},best:0,dd:null,dn:0,qn:0});
const get=()=>{if(M)return M;let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}M=Object.assign(base(),s&&s.v?s:{});R=M.run;return M};
/* _t：雲端同步整份選較新的 */
const save=()=>{get();M.run=R;M._t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(M))}catch(e){}};
const clampN=(v,a,b)=>v<a?a:v>b?b:v,pick=l=>l[Math.floor(rnd()*l.length)],up=k=>M.up[k]|0,ct=(k,n=1)=>{M.ct[k]=(M.ct[k]||0)+n};

/* ---------- 劇情檔解析 ---------- */
const EV={},ED={};
const eff=s=>s.trim().split(/\s+/).filter(Boolean).map(t=>{let m=t.match(/^(.+?):(.+)$/);if(m)return[m[1],m[2]];m=t.match(/^(.+?)([+-]\d+)$/);if(m)return[m[1],+m[2]];return[t,1]});
const line=(s,E)=>{const m=s.match(/^(.*?)\{([^{}]*)\}\s*$/);if(m){E.push(...eff(m[2]));s=m[1]}return s.trim()};
/* 一行對話拆成 誰、表情、說什麼 */
const say=s=>{let m=s.match(/^([賀鐵數豆辣千更柳歸驢])(笑|怒|驚)?：(.+)$/);if(m)return{w:m[1],m:m[2]||'',t:m[3]};m=s.match(/^〔(.+?)〕：(.+)$/);if(m)return{o:m[1],t:m[2]};m=s.match(/^我：(.+)$/);if(m)return{w:'我',t:m[1]};return{t:s}};
/* 選項後面的大括號：要求、代價、判定 */
const choice=s=>{const o={t:s,req:[],cost:[],chk:null,eff:[],L:[],P:null,F:null};const m=s.match(/^(.*?)\{([^{}]*)\}\s*$/);if(!m)return o;o.t=m[1].trim();
 for(const t of m[2].trim().split(/[\s;]+/)){let q;if(/^(m|f|!f|e|r):/.test(t)||/[<>]=/.test(t))o.req.push(t);else if(t==='付清')o.pay=1;else if((q=t.match(/^([力身氣智嘴藝](?:\/[力身氣智嘴藝])*)(\d+)$/)))o.chk={k:q[1].split('/'),d:+q[2]};else if((q=t.match(/^戰:(.)$/)))o.duel=q[1];else if((q=t.match(/^(銀|臉|良|精)([+-]\d+)$/)))o.cost.push([q[1],+q[2]]);else o.eff.push(...eff(t))}return o};
const parse=()=>{for(const blk of SEV.map(f=>f()).join('\n').split(/^=== /m).slice(1)){const L=blk.split('\n').map(s=>s.trim()).filter(Boolean),[id,pl,cond,w]=L[0].split('|');const e=EV[id]={id,pl:pl?pl.split(','):[],cond:cond?cond.split(';').filter(Boolean):[],w:w==='wB'?0:+(w||'w0').slice(1),B:w==='wB',L:[],C:[]};let c=null,to=e.L;
  for(const s of L.slice(1)){if(s[0]==='*'){c=choice(s.slice(1).trim());e.C.push(c);to=c.L;c.E=c.eff}else if(c&&s[0]==='+'){c.P={L:[],E:[]};to=c.P.L;c.P.L.push(say(line(s.slice(1),c.P.E)));c._=c.P.E}else if(c&&s[0]==='-'){c.F={L:[],E:[]};c.F.L.push(say(line(s.slice(1),c.F.E)));to=c.F.L;c._=c.F.E}else{const E=c?(to===c.L?c.eff:c._):[];const q=line(s,E);if(q)to.push(say(q))}}}
 for(const blk of (SEN()+SEN2()+SEN3()).split(/^=== /m).slice(1)){const L=blk.split('\n').map(s=>s.trim()).filter(Boolean),[id,n,cond,hint,fp,bg,who]=L[0].split('|');const e=ED[id]={id,n,cond:cond?cond.split(';'):[],hint,fp:+fp,bg,who:(who||'').split(',').filter(Boolean),L:[],ep:''};for(const s of L.slice(1))s.startsWith('評：')?e.ep=s.slice(2):e.L.push(say(s))}};
/* 劇情等真的要玩才解析，首頁不用背。一般的地方事件留一部分到後面幾生才出現，每一生都有沒看過的 */
let rd=0;const ready=()=>{if(rd)return;rd=1;parse();Object.values(EV).filter(e=>e.w&&!e.cond.length&&e.pl.length===1&&!PN[e.pl[0]]).forEach((e,i)=>{if(i%4===3)e.cond.push('世>='+(3+(i>>2)%8))});};

/* ---------- 條件 ---------- */
const LM=()=>SEG.mod(R.lv|0);
const debt=()=>Math.max(0,1000+LM().debt-80*up('key')-(R.paid|0));
const val=k=>{if(k in R.st)return R.st[k];if(k in R.rel)return R.rel[k];switch(k){case'世':return M.life+1;case'年':return Math.floor(R.t/12)+1;case'季':return Math.floor(R.t%12/3)+1;case'武':return R.sk.length;case'睡':return R.cn.room|0;case'山':return R.cn.hill|0;case'工':return R.cn.town|0;case'旬':return R.t+1;case'欠':return debt()}return R[k]||0};
const ok=c=>{let m;if((m=c.match(/^分:(.)$/)))return R.ro===m[1];if(c.startsWith('抽:'))return!!(R.pk&&R.pk[c.slice(2)]);if((m=c.match(/^(!?)(m|f|e|r):(.+)$/))){const v=m[2]==='m'?M.mem[m[3]]:m[2]==='f'?R.f[m[3]]:m[2]==='e'?R.dn[m[3]]:M.ev[m[3]];return m[1]?!v:!!v}
 if((m=c.match(/^世道(.)$/)))return R.wd===m[1];if((m=c.match(/^(年|季)(\d)$/)))return val(m[1])===+m[2];
 if((m=c.match(/^(.+?)(>=|<=)(-?\d+)$/))){const v=m[1].split('+').reduce((a,k)=>a+val(k),0);return m[2]==='>='?v>=+m[3]:v<=+m[3]}return false};
const all=L=>L.every(ok);

/* ---------- 成長 ---------- */
const rp=k=>{let n=0;for(let i=0;i<M.rp;i++)if(RP[i][2]===k)n+=RP[i][3];return n},rpC=()=>M.rp<RP.length?Math.round(40*Math.pow(1.34,M.rp)/5)*5:0,rpBuy=()=>{get();const c=rpC();if(!c||M.fp<c)return false;M.fp-=c;M.rp++;save();return true};
const wm=k=>(WD[R.wd][2]||{})[k],tm=k=>R.tr.reduce((a,t)=>a*((TR[t][3]||{})[k]||1),1),ta=k=>R.tr.reduce((a,t)=>a+((TR[t][3]||{})[k]||0),0);
const grow=(k,v)=>{const s=R.st[k];if(v>0){v*=(1+.04*up('gr')+.01*(rp('gr')+rp('all')))*(wm(k)||1)*tm(k)*tm('all')*(((OR[R.or][3]||{}).m||{})[k]||1);if(ta('low')&&R.精<30)v*=2;v*=s>=80?.55:s>=60?.78:1}R.st[k]=clampN(s+v,0,100);return R.st[k]-s};
const mxE=()=>100+8*up('mx')+rp('mx')+ta('mx')+((OR[R.or][3]||{}).mx||0);
/* 改一個數字，回傳實際變化（給畫面跳字） */
const add=(k,v)=>{if(k in ST)return grow(k,v);if(k in NP){if(v>0)v*=.34*(1+.06*up('rel')+.01*rp('rel'))*LM().rel;const a=R.rel[k];R.rel[k]=clampN(a+v,-5,12);if(R.rel[k]>=10&&a<10)ct('hearts');return R.rel[k]-a}
 if(k==='精'){const a=R.精;R.精=clampN(a+v,0,mxE());return R.精-a}if(k==='銀'){if(v>0)v=Math.round(v*tm('pay'));const a=R.銀;R.銀=Math.max(0,a+v);return R.銀-a}
 if(k==='名'){if(v>0)v=Math.round(v*(wm('名')||1)*tm('名'));R.名=Math.max(0,R.名+v);return v}if(k==='勤'){R.勤+=v;R.勤總+=v;ct('duty',v);return v}
 if(k==='還'){const c=Math.min(v,debt());R.paid=(R.paid||0)+c;return c}if(k==='職'){R.職=clampN(R.職+v,0,4);return v}R[k]=(R[k]||0)+v;return v};
const learn=id=>{if(!SK[id]||R.sk.includes(id))return false;R.sk.push(id);M.sk[id]=1;if(R.eq.length<slots())R.eq.push(id);if(R.study===id)R.study=null;return true};
const slots=()=>R.職>=3?4:3;
/* 套用一串效果。回傳 {ch:[[代號,變化]],nt:[字],next:{duel|ev|end}} */
const apply=E=>{const o={ch:[],nt:[],next:null};for(const[k,v]of E){
  if(k==='f')R.f[v]=1,/^交心/.test(v)&&(M.bond[v.slice(2)]||(M.bond[v.slice(2)]=1,o.nt.push(`和${NP[v.slice(2)].n}交心了`)));
  else if(k==='記'){if(!M.mem[v]){M.mem[v]=1;o.nt.push('這件事，下一世也會記得')}}
  else if(k==='武'){if(learn(v))o.nt.push(`學會絕活「${SK[v][0]}」`)}
  else if(k==='接')o.next={ev:v};else if(k==='終')o.next={end:v};else if(k==='戰')o.next={duel:v};
  else{const d=add(k,v);if(Math.abs(d)>.04)o.ch.push([k,d])}}return o};

/* ---------- 一生 ---------- */
const draft=()=>{ready();get();if(!M.dr){const n=3+up('tr'),L=Object.keys(TR),o=[];while(o.length<n){const k=pick(L),q=TR[k][2];if(o.includes(k)||rnd()<q*.3)continue;o.push(k)}let w=Object.keys(WD);const un=w.filter(k=>!M.wd[k]&&k!=='平');const wk=!M.life?'平':rnd()<.55&&un.length?pick(un):pick(w);M.dr={tr:o,wd:wk,qs:SEG.roll(rnd,M.life)};save()}return M.dr};
const start=o=>{get();const dy=o.day?SEG.daily(HD()):null;if(dy)o=Object.assign({},o,dy);const d=dy?{tr:[dy.tr],wd:dy.wd,qs:dy.qs}:draft(),lv=dy?dy.lv:clampN(o.lv|0,0,M.lv),or=o.or&&OR[o.or]?o.or:'撿',O=OR[or][3]||{},wd=o.wd&&up('wd')&&M.wd[o.wd]?o.wd:d.wd,tr=[o.tr&&d.tr.includes(o.tr)?o.tr:d.tr[0]],tv=TR[tr[0]][3]||{};
 const ro=dy?'半':o.ro&&RO[o.ro]&&M.life>=RO[o.ro][2]?o.ro:'半';M.ro[ro]=1;
 R={ro,lv,qs:d.qs||[],day:dy?HD():0,lost:0,rr:0,gn:0,bn:0,t:0,st:{},rel:{},精:100,銀:30+40*up('sil')+(O.銀||0),名:0,良:O.良||0,臉:2*up('face')+(O.臉||0),勤:0,勤總:0,職:0,f:{},dn:{},sk:[],eq:[],cn:{},q:[],or,wd,tr,ap:2,prog:0,study:null,gift:{},buy:{},paid:0,ev:0,new:0,win:0,log:[]};
 for(const k of KS)R.st[k]=8+SEG.mod(lv).st+2*up('st')+rp('st')+(O[k]||0)+(tv.st||0)+Math.floor(rnd()*4);for(const k in NP)R.rel[k]=tv[k]||0;if(O.f)R.f[O.f]=1;if(O.f==='舊識')R.rel.更=2;if(tv.sk)learn(tv.sk);
 (o.sk||[]).slice(0,up('sk')).forEach(k=>M.sk[k]&&learn(k));M.wd[wd]=1;R.精=mxE();R.ap=aps();jobs();R.q=[RO[ro][3]];if(M.life&&!dy){draw();plan()}mkt();M.dr=null;save();return R};
const aps=()=>2+(ta('ap')&&R.t%3===0?1:0)+(R.t%12===0?up('ap'):0);
const jobs=()=>{const y=Math.floor(R.t/12),L=JB.map((j,i)=>i).filter(i=>i<5+y*4||rnd()<.25),o=[];while(o.length<3){const i=pick(L);if(!o.includes(i))o.push(i)}R.jb=o};
const jobPay=i=>Math.round(JB[i][1]*(.75+R.st[JB[i][2]]/60)*(wm('pay')||1));
/* 固定日子的大事 */
/* 同一天的大事換版本：第一次一定是原本那個，之後沒看過的先出來 */
const alt=id=>{const A=AL[id];if(!A||!M.ev[id])return id;const u=A.filter(k=>!M.ev[k]);if(u.length)return pick(u);const L=[id,...A].filter(k=>!M.last.includes(k));return pick(L.length?L:[id])};
const DAY={2:['預算'],5:['債主'],8:['來訪'],11:['年終','過年'],14:['送信'],17:['歸西誤會'],20:['小會'],23:['半本'],24:['休息日'],26:['失竊'],29:['金不換再來','大選擇'],32:['武林大會'],35:['債期','收尾']};
const beats=t=>{const D=R.sd||DAY,G=+Object.keys(D).find(k=>D[k].includes('大選擇'));return[...(RO[R.ro||'半'][4][t]?[RO[R.ro][4][t]]:[]),...(D[t]||[]).map(k=>k==='來訪'&&R.f.聽風?'來訪聽風':k),...(t===Math.min(34,G+2)&&R.f.赴考?['考官']:[])].map(alt)};
/* 第二生起，大事的日期每一生重排，再加幾件這一生才有的大事。先後有關係的（債主→再來、來訪→送信、書出現→書不見）順序不變 */
const least=(L,n,k=x=>x)=>{const o=[],a=L.map(x=>[x,(M.ev[k(x)]?10:0)+(M.last.includes(k(x))?10:0)+rnd()*6]).sort((x,y)=>x[1]-y[1]);for(const q of a)if(o.length<n)o.push(q[0]);return o};
const plan=()=>{const D={11:['年終','過年'],35:['債期','收尾']},ro=R.ro==='半'?{}:RO[R.ro][4],put=(k,a,b)=>{const F=[];for(const lo of[a,1]){for(let t=lo;t<=b;t++)if(!D[t]&&!ro[t])F.push(t);if(F.length)break}const W=F.filter(t=>!D[t-1]&&!D[t+1]),t=pick(W.length?W:F);D[t]=k;return t};
 put(['債主'],3,9);put(['金不換再來','大選擇'],22,30);put(['武林大會'],26,33);const mo=Object.keys(R.pk).find(k=>/^鬼.$/.test(k));if(mo)put([mo+'末'],18,28);
 const v=put(['來訪'],3,15),b=put(['半本'],6,21);put(['送信'],v+1,24);put(['失竊'],b+2,32);
 const X={預算:[1,12],歸西誤會:[5,30],小會:[6,28],休息日:[12,33]},xs=Object.keys(X).sort(()=>rnd()-.5);xs.slice(0,2).forEach(k=>put([k],...X[k]));least(Object.keys(SVBIG),3).forEach(k=>put([k],SVBIG[k][1],SVBIG[k][2]));R.sd=D};
/* 這一生抽到的祕密（一個要查或要勸的，兩個別人的心事，人不重複）和十四件麻煩 */
const draw=()=>{const A=SVSCL(),w=x=>x[0]+'一',o=[],add1=f=>{const L=A.filter(x=>f(x)&&!o.some(q=>q[1]===x[1]||[...q[2]].some(c=>x[2].includes(c))));if(L.length)o.push(least(L,1,w)[0])};
 add1(x=>x[1]===(rnd()<.55?'鬼':'仇'));if(!o.length)add1(x=>'鬼仇'.includes(x[1]));add1(x=>!'鬼仇'.includes(x[1])&&(M.life>1||x[1]!=='記'));if(M.life>1)add1(x=>!'鬼仇'.includes(x[1]));
 R.pk={};o.forEach(x=>R.pk[x[0]]=1);const c={};least(SVMXL(),40,x=>'麻'+x[0]).filter(x=>!c[x[1]]&&(c[x[1]]=1)).slice(0,14).forEach(x=>R.pk[x[0]]=1)};
const secs=()=>Object.keys((R&&R.pk)||{}).filter(k=>/^[欠記離藏替鬼仇]/.test(k)&&R.dn[k+'一']);
const clues=()=>{const k=secs().find(k=>k[0]==='鬼');return k?['一','二','三'].map((n,i)=>R.dn[k+n]?SVD().CLU[k[1]][i]:'').filter(Boolean):[]};
const NEXT=[[5,'債主上門'],[8,'絕頂宗來訪'],[11,'年終考核'],[14,'掌門託你送信'],[17,'一封白色的帖子'],[20,'半山小會'],[23,'祖師堂的牆'],[26,'有東西不見了'],[29,'金不換再來'],[32,'武林大會'],[35,'三年到了']];
const nextOf=()=>{const o=[];for(const t in R.sd)for(const k of R.sd[t])if(k!=='過年'&&k!=='大選擇'&&k!=='收尾'){const d=+Object.keys(DAY).find(x=>DAY[x].includes(k)),q=NEXT.find(x=>x[0]===d);o.push([+t,SVBIG[k]?SVBIG[k][0]:/^鬼/.test(k)?'抓出內鬼':q?q[1]:k==='預算'?'門派報帳':'放假一天'])}return o.sort((a,b)=>a[0]-b[0])};
const coming=()=>{const n=(R.sd?nextOf():NEXT).find(q=>q[0]>=R.t);return n?{n:n[1],d:n[0]-R.t}:null};
const need=()=>[2,2,1,1,0][R.職]+LM().duty;
/* 可以做這件事嗎 */
const cost=p=>{let e=PL[p].e;if(p==='yard')e=Math.min(0,e+ta('yd')+(wm('yd')||0));return e};
const can=p=>p==='room'||R.精+cost(p)>=0;
/* 後面幾生才開放的地方 */
const open=p=>!PN[p]||M.life>=PN[p],mkt=()=>{const c=Object.keys(SW),g=Object.keys(SG);R.mk={c:pick(c),g:[]};const q=SW[R.mk.c];R.mk.g=[rnd()<.8?q[1]:q[2]];while(R.mk.g.length<3){const k=pick(g);if(!R.mk.g.includes(k))R.mk.g.push(k)}R.mk.g.sort(()=>rnd()-.5)};
const act=(p,sub)=>{if(R.ap<=0||!can(p)||!open(p))return null;R.ap--;R.cn[p]=(R.cn[p]||0)+1;const o={p,ch:[],nt:[],sub},a=(k,v)=>{const d=add(k,v);if(Math.abs(d)>.04)o.ch.push([k,d])},g=n=>n*(.8+rnd()*.4),low=R.精<20&&!ta('low')?.6:1;
 if(p==='room'){a('精',PL.room.e+ta('rest')+(wm('rest')||0)+LM().rest);a('氣',g(.8))}else{a('精',cost(p))}
 if(p==='yard'){a('勤',1+(wm('duty')||0));a(pick(['力','氣','身']),g(1)*low)}
 else if(p==='drill'){const k='力身氣'.includes(sub)&&sub?sub:'力';a(k,g(3.1)*low);a(pick(['力','身','氣'].filter(x=>x!==k)),g(.6)*low)}
 else if(p==='kitchen'){a('藝',g(3)*low);if(rnd()<.35)a('精',12)}
 else if(p==='lib'){a('智',g(2.6)*low);if(R.study){const q=(12+R.st.智*.3)*(wm('lib')||1)*tm('lib');R.prog+=q;if(R.prog>=SK[R.study][3]){const id=R.study;R.prog=0;learn(id);o.nt.push(`學會絕活「${SK[id][0]}」`);o.sk=id}else o.nt.push(`研究「${SK[R.study][0]}」${Math.floor(R.prog)}／${SK[R.study][3]}`)}}
 else if(p==='town'){const i=R.jb.includes(+sub)?+sub:R.jb[0];a('銀',jobPay(i));a(JB[i][2],g(1.5)*low);o.job=i}
 else if(p==='tea'){a('銀',-3);a('嘴',g(3)*low);if(rnd()<.4)a('名',1)}
 else if(p==='hill'){a(pick(KS),g(1.8)*low);if(rnd()<.45)a('銀',4+Math.floor(rnd()*12))}
 /* 擺攤：sub＝貨＋價（0 便宜 1 公道 2 獅子大開口）。猜中客人要什麼、肯付多少，才賣得好 */
 else if(p==='stall'){const k=SG[sub&&sub[0]]?sub[0]:R.mk.g[0],pr=clampN(+(sub||'x1')[1]||0,0,2),g0=SG[k],w=SW[R.mk.c],fit=k===w[1]?1:k===w[2]?.6:.25,pm=[.7,1,1.6][pr],wl=pr<=w[3]?1:.38,n=Math.round(10*fit*wl*(pr===0?1.25:1)*(.85+rnd()*.3)*(1+R.st[g0[3]]/160)),inc=Math.round(n*g0[2]*pm*.42*(wm('pay')||1)-g0[1]);a('銀',inc);a(g0[3],g(1.6)*low);M.cr[R.mk.c]=M.cr[R.mk.c]||{};M.cr[R.mk.c][k]=fit===1?3:fit>.5?2:1;if(n>M.sg)M.sg=n;o.nt.push(fit===1&&wl===1?`賣掉 ${n} 份，還有人排隊`:fit===1?`大家都想要，可是嫌貴，只賣掉 ${n} 份`:fit>.5?`賣掉 ${n} 份，普普通通`:`只賣掉 ${n} 份，今天的人不吃這套`);if(R.ap>0){const t=R.mk.c;mkt();if(R.mk.c===t)mkt()}}
 else if(p==='visit'){o.v=sub==='west'?'west':'peak';a(o.v==='peak'?pick(['身','智']):pick(['氣','藝']),g(3)*low);a(o.v==='peak'?'千':'歸',1)}
 else if(p==='night'){R.ng={d:0,L:[]}}
 else if(p==='ring'){R.rg={n:0,hp:null,pk:{},w:0}}
 /* 跟那裡的人變熟 */
 const rp=.5+.05*up('rel')+ta('rel')+(wm('rel')||0),w=pick(PL[p].np);if(w&&!'night ring visit'.includes(p)&&rnd()<rp){a(w,1);o.w=w}
 const id=p==='night'||p==='ring'?null:roll(o.v||p);if(id)R.q.push(id);if(R.ap<=0)R.end=1;save();return o};
/* 抽一個事件：人物故事優先；沒看過的比較容易出現，上一世剛看過的比較少 */
const roll=p=>{const L=[];for(const id in EV){const e=EV[id];if(R.dn[id]||!(e.pl.includes(p)||e.pl.includes('any')))continue;if(!all(e.cond))continue;L.push(e)}
 const B=L.filter(e=>e.B);if(B.length&&rnd()<.88)return pick(B).id;const ch={hill:.82,tea:.68,room:.36,yard:.55,town:.62,stall:.5,peak:.8,west:.8,night:.42,ring:.5}[p]||.58;if(rnd()>ch+(p==='hill'&&wm('hill')||0)+(p==='room'&&wm('dream')||0))return null;
 const W=L.filter(e=>!e.B&&e.w).map(e=>[e.id,e.w*(M.ev[e.id]?M.last.includes(e.id)?.12:1:5)*(e.cond.some(c=>c[0]==='世'&&c[1]==='道')?1.6:1)]),s=W.reduce((x,q)=>x+q[1],0);if(!s)return null;let r=rnd()*s;for(const q of W)if((r-=q[1])<=0)return q[0];return null};
/* 一旬結束：季末結算、大事、往下一旬 */
const nextTurn=()=>{R.end=0;const t=R.t;let sum=null;if(t%3===2){const n=need(),good=R.勤>=n,pay=good?12+R.職*12+Math.floor(R.名/4)+12*up('pa'):0;sum={good,need:n,got:R.勤,pay,t};if(pay)add('銀',pay);if(!good){add('名',-2);add('臉',1+ta('face'));R.pen=1}R.勤=0;R.gift={};
  const tot=KS.reduce((a,k)=>a+R.st[k],0),Q=[[8,90],[22,150],[42,210],[70,270]][R.職];if(Q&&!R.f.不升&&R.名>=Q[0]&&tot>=Q[1])R.q.push('升遷')}
 R.q.push(...beats(t));R.adv=1;save();return sum};
const advance=()=>{R.adv=0;if(R.t>=T-1){R.fin=1;save();return}R.t++;R.ap=Math.max(1,aps()-(R.pen?1:0));R.pen=0;R.buy={};if(R.t%3===0)jobs();mkt();save()};
/* 夜路：一間一間往前走，隨時可以收手；被抓到就全部還回去 */
const nRisk=()=>clampN(Math.round(6+R.ng.d*8.5-R.st.身*.22-luck()*.4-LM().ck),2,90),nGo=()=>{const n=R.ng;if(rnd()*100<nRisk()){R.ng=null;const q=apply([['臉',3],['名',-2],['精',-8]]);const e=roll('night');if(e)R.q.push(e);save();return{bad:1,ch:q.ch}}const i=clampN(Math.floor(n.d*1.15+rnd()*2.2),0,SN.length-1),q=SN[i];n.d++;n.L.push(i);let rc=null;if(n.d>=4&&rnd()<.3+.08*n.d){const un=RCP.map((x,j)=>j).filter(j=>!M.rc[j]);if(un.length){rc=pick(un);n.rc=(n.rc||[]).concat(rc)}}save();return{i,q,rc}},nEnd=()=>{const n=R.ng;R.ng=null;M.nd=Math.max(M.nd,n.d);const q=apply(n.L.flatMap(i=>eff(SN[i][2])));(n.rc||[]).forEach(j=>{M.rc[j]=1;q.nt.push(`收據：${RCP[j][0]}`)});if(n.d>2){const z=apply([['更',1],['良',-1]]);q.ch.push(...z.ch)}const e=roll('night');if(e)R.q.push(e);save();return q};
/* 擂台連戰：體力不會回來，中間挑一樣幫忙 */
const rFoe=()=>{const T=[['痞','雞','賊'],['豆','絕','賊'],['絕','鐵','債'],['教','債','鏢'],['琴','鏢','影'],['千','金','影'],['主','金','千'],['頂','主'],['賀','夢','頂']],g=R.rg;return pick(T[Math.min(T.length-1,g.n)])},rPick=()=>{const L=RG.map(q=>q[0]),o=[];while(o.length<3){const k=pick(L);if(!o.includes(k))o.push(k)}return o},rTake=k=>{const g=R.rg;if(k==='硬'||k==='厚')g.pk[k]=(g.pk[k]|0)+1;else g.nx=k;save()},rEnd=()=>{const g=R.rg;R.rg=null;M.ring=Math.max(M.ring,g.n);const q=apply(g.n?[['銀',Math.round(14*g.n*(1+g.n*.18))],['名',g.n],[pick(['力','身','氣']),1+g.n*.5]]:[['臉',2],['氣',1]]);const e=roll('ring');if(e)R.q.push(e);save();return q};
/* 現在該做什麼：ev 事件｜fin 選收尾｜turn 旬末｜free 自由行動 */
const phase=()=>(ready(),!R)?'none':R.ng?'night':R.rg?'ring':R.q.length?'ev':R.fin?'fin':R.adv?'adv':R.end?'turn':'free';

/* ---------- 事件 ---------- */
const luck=()=>2*up('luck')+rp('luck')+ta('luck')+((OR[R.or][3]||{}).luck||0);
const chance=c=>{const v=Math.max(...c.chk.k.map(k=>R.st[k]));return clampN(Math.round(50+(v-c.chk.d)*2.4+luck()+LM().ck),8,100)};
const REQN=s=>{const m=s.match(/^(.+?)(>=|<=)(-?\d+)$/);if(!m)return'';const k=m[1],n=ST[k]?ST[k][0]:NP[k]?`和${NP[k].n}的交情`:k==='名'?'名聲':k==='臉'?'臉皮':k==='職'?'身分':k;return k==='職'?`${RK[+m[3]]}${m[2]==='>='?'以上':'以下'}`:`${n} ${m[3]}${m[2]==='>='?'':' 以下'}`};
const opts=id=>EV[id].C.map((c,i)=>{const o={i,t:c.t,ok:true,nd:'',mem:0};for(const q of c.req){if(/^!?(m|f|e|r):/.test(q)){if(!ok(q))return null;if(q[0]==='m')o.mem=1}else if(!ok(q)){if(q[0]==='世')return null;o.ok=false;o.nd=REQN(q)}}
  for(const[k,v]of c.cost)if(v<0&&(k==='銀'||k==='臉')&&R[k]<-v){o.ok=false;o.nd=`${k==='銀'?'銀兩':'臉皮'} ${-v}`}
  if(c.pay){o.cost=`銀兩 ${debt()}`;if(R.銀<debt()){o.ok=false;o.nd=`還差 ${debt()-R.銀} 兩`}}else if(c.cost.length)o.cost=c.cost.map(([k,v])=>`${{銀:'銀兩',臉:'臉皮',良:'良心',精:'精神'}[k]} ${v>0?'+':'−'}${Math.abs(v)}`).join('、');
  if(c.chk){o.p=chance(c);o.k=c.chk.k}if(c.duel)o.duel=c.duel;if(!c.P&&!c.F&&c.eff.some(e=>e[0]==='終'))o.end=1;return o}).filter(Boolean);
/* 擲一次：回傳過了沒（不改任何數字）；有臉皮可以再擲 */
const test=(id,i)=>{const c=EV[id].C[i];if(!c.chk)return true;let p=rnd()*100<chance(c);if(!p&&ta('fluke')&&rnd()<ta('fluke'))p=true;return p};
const settle=(id,i,win)=>{const c=EV[id].C[i],o={ch:[],nt:[],L:[],next:null},mix=q=>{o.ch.push(...q.ch);o.nt.push(...q.nt);if(q.next)o.next=q.next};
 mix(apply(c.cost));if(c.pay){R.銀-=debt();R.paid=(R.paid||0)+debt()}
 if(c.P||c.F){const b=win?c.P:c.F;o.L=b.L;mix(apply(b.E));if(!win){ct('fail');const f=ta('face');if(f)mix(apply([['臉',f]]))}if(c.L.length)o.L=[...c.L,...o.L]}else o.L=c.L;mix(apply(c.eff));
 if(R.q[0]===id)R.q.shift();R.dn[id]=1;R.ev++;if(!M.ev[id]){M.ev[id]=1;R.new++}if(M.ev[id])M.oc[id+i]=(M.oc[id+i]|0)|(win?1:2);
 if(o.next&&o.next.ev)R.q.unshift(o.next.ev);if(o.next&&o.next.end)R.over=o.next.end;save();return o};
const reCost=()=>LM().rr;
const reroll=()=>{if(R.臉<reCost())return false;R.臉-=reCost();R.rr=(R.rr|0)+1;return true};

/* ---------- 小店 ---------- */
const price=v=>Math.round(v*(wm('buy')||1)*LM().buy);
const buy=k=>{const it=IT[k],c=price(it[1]);if(R.銀<c||R.buy[k])return null;R.銀-=c;R.buy[k]=1;R.bn=(R.bn|0)+1;const o={ch:[['銀',-c]],nt:[]};if(k==='酒')R.酒=1;else for(const q in it[3]){const d=add(q,it[3][q]);o.ch.push([q,d])}save();return o};
const gift=k=>{const w=Object.keys(NP).find(n=>NP[n].g===k),c=price(GF[k][1]);if(R.銀<c||R.gift[w])return null;R.銀-=c;R.gift[w]=1;R.gn=(R.gn|0)+1;const d=add(w,2);save();return{ch:[['銀',-c],[w,d]],nt:[]}};
const repay=v=>{v=Math.min(v,R.銀,debt());if(v<=0)return null;R.銀-=v;R.paid+=v;if(!R.f.還過){R.f.還過=1}add('數',v>=50?1:0);if(!debt())R.f.還清=1;save();return{ch:[['銀',-v]],nt:[debt()?`還欠 ${debt()} 兩`:'師門的債還清了！']}};
const setStudy=k=>{if(!studyable(k))return;if(R.study!==k){R.study=k;R.prog=0}save()};
const studyable=k=>{const s=SK[k];if(!s[3]||R.sk.includes(k))return false;const m=s[4].match(/^(.)(\d+)$/);return!m||R.st[m[1]]>=+m[2]};
const equip=k=>{const i=R.eq.indexOf(k);if(i>=0)R.eq.splice(i,1);else{if(R.eq.length>=slots())R.eq.shift();R.eq.push(k)}save()};

/* ---------- 過招 ----------
   打贏嘴、嘴贏閃、閃贏打；「大」是大招，只有閃得掉。對手出招前一定有小動作，看過就會記住（M.tell，下一世也記得） */
const MV=['打','閃','嘴'],BEAT={打:'嘴',嘴:'閃',閃:'打'};
const duel=(k,g)=>{const e=EN[k],s=R.st,em=wm('en')||1,lm=LM(),lie=(e.lie||0)+lm.lie,D={k,e,r:0,qi:Math.min(5,1+ta('qi')),hp:0,mx:0,eh:0,em:0,see:(s.智>=20)+(s.智>=45)+(s.智>=70),burn:0,stun:0,dz:0,kn:0,took:0,log:[],over:0,cur:null};
 D.mx=D.hp=Math.round((42+s.力*.35+s.氣*.6)*(1+.06*up('hp')+.01*rp('hp'))*tm('hp')*(R.酒?1.25:1));R.酒=0;D.em=D.eh=Math.round(e.hp*em*1.3*lm.hp);D.atk=e.at*em*1.25*lm.at;D.lie=lie;
 /* 連戰：接著上一場的體力和挑到的東西 */if(g){D.em=D.eh=Math.round(D.eh*(.62+g.n*.05));if(g.hp!=null)D.hp=Math.min(D.mx,g.hp);if(g.nx==='包')D.hp=Math.min(D.mx,Math.round(D.hp+D.mx*.4));if(g.nx==='熱')D.qi=Math.max(3,D.qi);if(g.nx==='眼')D.see+=2;if(g.nx==='吼')D.stun=1;D.pw=1+.25*(g.pk.硬|0);D.gd=Math.pow(.8,g.pk.厚|0);g.nx=0}
 /* 似曾相識：一開始就看得懂一半 */if(ta('kn'))e.tl.forEach((q,i)=>{if(i%2===0)M.tell[k+i]=M.tell[k+i]||1});
 D.next=()=>{let i,g=0;do{i=Math.floor(rnd()*e.tl.length)}while(D.cur&&(i===D.cur.i&&++g<3||e.tl[i][1]==='大'&&D.cur.mv==='大'));const mv=e.tl[i][1];let real=mv;if(lie&&rnd()<lie)real=pick(MV.filter(m=>m!==mv));D.cur={i,mv,real,tx:e.tl[i][0],kn:!!M.tell[k+i],sure:0};if(D.kn>0){D.kn--;D.cur.sure=1}if(D.stun>0){D.stun--;D.cur.st=1}D.r++};
 D.look=()=>{if(!D.see||D.cur.sure)return false;D.see--;D.cur.sure=1;return true};
 D.skills=()=>R.eq.map(id=>({id,n:SK[id][0],c:SK[id][1],d:SK[id][2],ok:D.qi>=SK[id][1]}));
 const red=()=>1-s.氣*.003,at=(k0)=>({打:7+s.力*.17,閃:5.5+s.身*.17,嘴:5.5+s.嘴*.17})[k0];
 /* 出手。回傳這一回合發生的事，給畫面演 */
 D.go=(a,sk)=>{const c=D.cur,E0=D.atk*(D.dz?.5:1),o={a,sk,en:c.st?'愣':c.real,me:0,he:0,heal:0,tx:'',w:0,lie:c.real!==c.mv};D.dz=0;let me=0,he=0,en=o.en;
  const hitMe=m=>{me+=E0*m*red()*(.9+rnd()*.2)};
  if(sk){const S=SK[sk];D.qi-=S[1];const P=at('打'),B=at('閃'),Z=at('嘴'),H=6+s.藝*.17,G=6+s.氣*.17;let block=0;
   switch(sk){case'扇風':he=P*1.1;break;case'鐵頭':he=P*1.7;me+=4;break;case'踏水':block=1;D.qi=Math.min(5,D.qi+2);break;case'龜息':block=1;o.heal=D.mx*.3;break;case'長舌':he=Z*1.6;break;case'算帳':he=8+D.took*.5;D.took=0;break;case'油鍋':he=H*1.3;D.burn=3;break;case'半掌':he=rnd()<.5?P*1.8:P*.9;break;case'白眼':he=3;D.kn=1;D.dz=1;break;case'借力':block=2;break;case'分身':he=B*2.2;break;case'定身':he=Z*1.3;D.stun=1;break;case'食療':o.heal=D.mx*.45;break;case'看破':D.kn=3;he=H*.5;break;case'三更':he=B*1.2;R.銀+=6;o.steal=6;break;case'千尺':he=B*2.1;break;case'重鎚':he=P*2.3;break;case'麻辣':he=H*1.5;D.burn=5;break;case'歸西':he=G*1.6;o.heal=he*.5;break;case'說死':he=Z*2.2;D.kn=1;break;case'全掌':he=(P+G)*1.6;break;case'掃塵':he=P*2.6;o.heal=D.mx*.3;break}
   if(en!=='愣'){const q=E0*(en==='大'?1.9:en==='打'?1:.6)*red();if(block===2)he+=q*1.5;else if(!block)me+=q*.7}o.w=he>0||block?1:0}
  else if(en==='愣'){he=at(a)*1.15;o.w=1;D.qi=Math.min(5,D.qi+1)}
  else if(en==='大'){if(a==='閃'){he=at('閃')*.6;o.w=1;D.qi=Math.min(5,D.qi+1)}else{hitMe(1.9);if(a==='打')he=at('打')*.8;o.w=-1}}
  else if(BEAT[a]===en){he=at(a);o.w=1;D.qi=Math.min(5,D.qi+1)}
  else if(a===en){if(a==='打'){he=at('打')*.55;hitMe(.55)}else if(a==='嘴'){if(s.嘴>=D.atk*4){he=at('嘴')*.6;o.w=1}else{hitMe(.5);o.w=-1}}else D.qi=Math.min(5,D.qi+1)}
  else{hitMe(en==='打'?1:.75);o.w=-1}
  he*=(.92+rnd()*.16)*(D.pw||1);me*=D.gd||1;if(D.burn>0){D.burn--;o.burn=4+s.藝*.05;he+=o.burn}
  o.me=Math.round(me);o.he=Math.round(he);o.heal=Math.round(Math.min(o.heal,D.mx-D.hp+o.me));D.hp=clampN(D.hp-o.me+o.heal,0,D.mx);D.eh=Math.max(0,D.eh-o.he);D.took+=o.me;
  /* 記住這個小動作 */if(en!=='愣'&&!o.lie&&!M.tell[k+c.i]){M.tell[k+c.i]=1;o.tell=1}
  if(D.eh<=0)D.over=1;else if(D.hp<=0)D.over=-1;else if(D.r>=40)D.over=D.eh/D.em<D.hp/D.mx?1:-1;if(D.over){ct(D.over>0?'duel':'lost');if(g){g.hp=D.hp;if(D.over>0)g.n++}if(D.over>0)R.win++;else R.lost=(R.lost|0)+1;save()}else D.next();return o};
 D.next();return D};

/* ---------- 收尾 ---------- */
const ends=()=>Object.values(ED).filter(e=>e.id==='普通'||e.cond.length&&e.cond[0]!=='x'&&all(e.cond));
/* 沒還清又沒有寬限：門派散了，很多路走不了 */
const finals=()=>{const L=ends().filter(e=>!R.f.倒閉||!['掌門','學堂','師兄','合併','一半','掃神','驢背','還清'].includes(e.id));return L.sort((a,b)=>(M.end[a.id]?1:0)-(M.end[b.id]?1:0)||b.fp-a.fp)};
/* 星：走過一顆，第三重以上兩顆，第八重以上三顆 */
const star=id=>!M.end[id]?0:(M.es[id]|0)>=8?3:(M.es[id]|0)>=3?2:1;
const finish=id=>{const e=ED[id],first=!M.end[id],lv=R.lv|0,sc=SEG.score(R,e),P=[[first?`第一次走到「${e.n}」`:`又走到「${e.n}」`,first?e.fp:Math.ceil(e.fp/3)],[`新遇到 ${R.new} 件事`,Math.floor(R.new/5)],[`名聲 ${Math.round(R.名)}`,Math.min(20,Math.floor(R.名/20))]];const b=Object.keys(R.f).filter(k=>k.startsWith('交心')).length;if(b)P.push([`和 ${b} 個人交心`,b*2]);if(R.win)P.push([`打贏 ${R.win} 場`,Math.floor(R.win/2)]);
 const qs=(R.qs||[]).map(q=>{const ok=SEG.done(q,R,{e,first});if(ok){P.push([`題目：${SEG.txt(q)}`,q[2]]);M.qn++}return[q,ok]});if(lv)P.push([`第 ${lv} 重江湖，多 ${lv*10}%`,Math.round(P.reduce((a,q)=>a+q[1],0)*lv*.1)]);
 const d=HD();if(M.day!==d){M.day=d;P.push(['今天的第一生',5])}if(R.day){const o=M.dd&&M.dd.d===R.day?M.dd.s:0;if(!o){M.dn++;P.push(['今天的一生',8])}M.dd={d:R.day,s:Math.max(o,sc.s)}}
 const s=P.reduce((a,q)=>a+q[1],0),s0=star(id);M.fp+=s;M.fpT+=s;M.life++;M.end[id]=(M.end[id]||0)+1;M.es[id]=Math.max(M.es[id]|0,lv);M.last=Object.keys(R.dn);const rec=sc.s>M.best&&M.life>1;M.best=Math.max(M.best,sc.s);let lvup=0;if(!R.day&&lv===M.lv&&sc.b>=SEG.need(lv)){M.lv++;lvup=M.lv}
 M.hist.unshift({id,or:R.or,tr:R.tr[0],wd:R.wd,y:Math.floor(R.t/12)+1,nm:Math.round(R.名),fp:s,sc:sc.s,lv});M.hist.length=Math.min(M.hist.length,20);const Q={id,e,first,P:P.filter(q=>q[1]>0),s,R,sc,qs,rec,lvup,star:star(id),s0};R=null;M.run=null;if(!Q.R.day)M.dr=null;save();return Q};
const HD=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
const upc=k=>UP[k][3]+UP[k][4]*up(k)+Math.floor(up(k)**2*.8);
const upBuy=k=>{get();const c=upc(k);if(up(k)>=UP[k][2]||M.fp<c)return false;M.fp-=c;M.up[k]=up(k)+1;M.dr=null;save();return true};
const orBuy=k=>{get();if(M.or[k]||M.fp<OR[k][2])return false;M.fp-=OR[k][2];M.or[k]=1;save();return true};
const acv=k=>({life:M.life,end:Object.keys(M.end).length,ev:Object.keys(M.ev).length,sk:Object.keys(M.sk).length,bond:Object.keys(M.bond).length,mem:Object.keys(M.mem).length,tell:Object.keys(M.tell).length,lv:M.lv,star:Object.keys(M.end).reduce((a,k)=>a+star(k),0),rp:M.rp,rc:Object.keys(M.rc).length,ring:M.ring,nd:M.nd,ro:Object.keys(M.ro).length,oc:Object.values(M.oc).reduce((a,v)=>a+(v&1)+(v>>1&1),0),best:M.best,dn:M.dn,qn:M.qn})[k]??(M.ct[k]||0);
const acGot=i=>!!M.ac[AC[i][0]+AC[i][1]],acTake=i=>{const a=AC[i];if(acGot(i)||acv(a[0])<a[1])return false;M.ac[a[0]+a[1]]=1;M.fp+=a[4];M.fpT+=a[4];save();return true};
return{secs,clues,KEY,T,NE:47,ready,get EV(){ready();return EV},get ED(){ready();return ED},KS,get,save,run:()=>(get(),R),phase,draft,start,act,can,cost,nextTurn,advance,coming,need,opts,test,settle,reroll,reCost,chance,duel,finals,finish,val,debt,price,buy,gift,repay,setStudy,studyable,equip,slots,learn,mxE,jobPay,upc,upBuy,orBuy,acv,acGot,acTake,up,quit(){R=null;M.run=null;save()},drop(){M=null;R=null},rng(f){rnd=f},rp,rpC,rpBuy,star,HD,open,nRisk,nGo,nEnd,rFoe,rPick,rTake,rEnd}})();
