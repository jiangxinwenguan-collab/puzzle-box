/* ===== 紅線換檔：車輛動力、對手榜、場地 SH =====
   SH.spec(零件,調校,場地)→規格；SH.car(規格)→狀態；SH.step(規格,狀態,操作,dt)；SH.run(規格,技術)→{t,…}；SH.world(場地)→模型。 */
const SH=(()=>{const {V,M,mb,lerp,sm}=RK;
/* 零件六類，各 0～8 級 */
const PT=[['en','引擎','馬力更大'],['tu','渦輪','高轉速更有力，等級越高越快充飽'],['gb','變速箱','換檔的空檔更短'],['ty','輪胎','起步抓地更好'],['no','氮氣','氣瓶更大、推力更強'],['li','輕量化','車子更輕，全程都快']];
/* 引擎型式：紅線、扭力高峰位置、寬度、聲音 */
const EN=[{n:'直列四缸',rl:8200,pk:.72,w:.75,cy:2,d:'中高轉有力，好上手'},{n:'V6',rl:7200,pk:.6,w:.85,cy:3,d:'每個轉速都平均',at:4},{n:'V8',rl:6200,pk:.42,w:.9,cy:4,d:'低轉就很有力，容易打滑',at:8},{n:'轉子',rl:9600,pk:.86,w:.62,cy:3.4,d:'紅線前最猛，換檔要準',at:12}];
/* 場地：長度、坡度、濕、霧 */
const VN=[
{id:'dock',n:'舊碼頭直線',D:400,sky:'dusk',sl:0,wet:0,night:.75,g:'port',d:'四百公尺，平坦乾燥',sc:[1.6,.95,.62],up:[.32,.32,.48],dn:[.2,.17,.2],fog:[160,900,.8],ex:.46,c:'#ff8a3a'},
{id:'rain',n:'河堤雨夜',D:400,sky:'moon',sl:0,wet:1,night:.8,g:'city',d:'路面全濕，輪胎容易打滑',sc:[.2,.24,.36],up:[.13,.16,.26],dn:[.09,.1,.13],fog:[70,520,.8],ex:.1,c:'#4ab8ff'},
{id:'hill',n:'楓林上坡',D:300,sky:'gold',sl:.055,wet:0,night:0,g:'wood',d:'三百公尺上坡，扭力吃香',sc:[1.9,1.6,1.25],up:[.4,.42,.5],dn:[.2,.18,.15],fog:[170,1000,.7],ex:1,c:'#e86a2a'},
{id:'salt',n:'鹽漠跑道',D:800,sky:'clear',sl:0,wet:0,night:0,g:'sand',d:'八百公尺，拚尾速和氮氣',sc:[2,1.85,1.6],up:[.42,.5,.62],dn:[.3,.27,.22],fog:[260,1500,.7],ex:1,c:'#28a8b8'},
{id:'fog',n:'霧鎖高架',D:200,sky:'moon',sl:0,wet:.35,night:1,g:'city',d:'只有兩百公尺，起步決勝負',sc:[.18,.18,.3],up:[.13,.13,.24],dn:[.09,.08,.12],fog:[24,230,.96],ex:.13,c:'#c86aff'}];
/* 對手榜：第 20 名往上打。c 車型、e 引擎、s 專長、q 技術、r 反應秒數、w 說話 */
const RV=[
['阿嘟','剛領駕照',0,0,'heavy',.5,.42,'借我爸的車來跑，別太認真喔。'],['小虎牙','急性子',2,0,'foul',.56,.24,'燈還沒亮我就想衝了！'],['老鄭','修車師傅',3,1,'tire',.6,.36,'輪胎顧好，比什麼都重要。'],['紅姐','碼頭王',6,2,'launch',.68,.27,'碼頭這條線，我說了算。'],
['雨傘','外送員',8,0,'rain',.62,.3,'下雨天？我每天都在跑。'],['阿寶','甜點師',1,1,'late',.66,.32,'前面讓你，後面見真章。'],['蘇打','調音師',2,0,'shift',.72,.29,'聽引擎聲就知道該換檔了。'],['水鬼','河堤王',5,2,'rain',.76,.26,'水越深，我越快。'],
['楓糖','林場小開',4,2,'launch',.72,.27,'上坡就是要有力氣。'],['石頭','搬運工',5,2,'heavy',.74,.3,'我車重，但是停不下來。'],['貓步','攝影師',6,1,'bluff',.78,.25,'第一回合先讓你看看風景。'],['山主','上坡王',7,2,'launch',.82,.22,'山路上沒有人贏過我。'],
['沙丘','探險家',4,1,'late',.78,.28,'跑道這麼長，急什麼。'],['針車','裁縫',2,3,'shift',.84,.24,'我換檔跟針腳一樣密。'],['電仔','工程師',9,1,'launch',.84,.18,'沒有聲音，你不會知道我起步了。'],['鹽王','尾速王',7,3,'late',.87,.23,'八百公尺，最後兩百才是比賽。'],
['夜燈','電台主持',10,3,'nos',.86,.21,'今晚的歌，獻給第二名。'],['影子','沒人認識',6,3,'bluff',.9,.2,'……'],['白狼','退役車手',11,1,'shift',.93,.19,'比賽是機器的事，輸贏是人的事。'],['紅線','榜首',10,3,'nos',.97,.17,'這條線以後，就是我的地盤。']].map((q,i)=>({i,n:q[0],k:q[1],c:q[2],e:q[3],s:q[4],q:q[5],r:q[6],w:q[7],v:i>>2,boss:i%4===3}));
const SP={heavy:['車重穩定','起步普通，全程不失誤'],foul:['急著起步','反應很快，但是常常偷跑'],tire:['輪胎顧得好','不容易打滑'],launch:['起步猛','前六十公尺最強，先別慌'],rain:['雨天高手','濕地幾乎不打滑'],late:['後勁強','氮氣留到最後三分之一'],shift:['換檔精準','每一檔都換在綠區'],bluff:['會藏實力','第一回合放水，之後越跑越快'],nos:['氮氣大師','氣瓶特別大，抓地穩了就開']};
/* 對手的零件：總級數跟著名次走，專長多分一點 */
const parts=i=>{const R=RV[i],t=Math.round(i*1.75),o={en:0,tu:0,gb:0,ty:0,no:0,li:0},fav={heavy:['en','ty'],foul:['ty','en'],tire:['ty','li'],launch:['ty','en'],rain:['ty','tu'],late:['no','tu'],shift:['gb','en'],bluff:['en','li'],nos:['no','tu']}[R.s],K=PT.map(p=>p[0]);for(let k=0;k<t;k++){const f=k%3===0?fav[(k/3|0)%2]:K[k%6];o[f]=Math.min(8,o[f]+1)}return o};
function spec(P,tn,vn,mul=1){const e=EN[tn.e|0],D=vn.D,ms=1240*(1-.035*P.li)*(tn.m||1),pw=118e3*(1+.2*P.en)*mul,tb=.1+.055*P.tu,lag=1.05-.085*P.tu,rl=e.rl,R=.32,eq=pw*(1+tb*.75),trap=Math.pow(3*eq*D/ms,1/3)*.86,vt=trap*1.1/(tn.g||1),SPD=[.21,.36,.52,.68,.84,1],G=SPD.map(s=>rl*Math.PI/30/(vt*s)),pk=pw/(rl*Math.PI/30*[.62,.7,.78,.86,.94].reduce((a,x)=>a+x*Math.max(.12,1-Math.pow((x-e.pk)/e.w,2)),0)/5)*.93;
  const pr=tn.p||0,mu=(1.0+.085*P.ty)*(1-.07*pr)*(1-(vn.wet||0)*.3*(tn.rain?.25:1)),S={P,e,ms,pw,tb,lag,rl,R,vt,G,pk,mu,roll:.014*(1-.4*pr),D,sl:vn.sl,na:.34+.035*P.no,nt:1.5+.2*P.no,sh:1-.075*P.gb,vn};
  S.tq=(x,b)=>x>=1?0:Math.max(.12,1-Math.pow((x-e.pk)/e.w,2))*pk*(1+tb*b*sm(.3,.75,x));
  /* 每一檔最好的換檔轉速：下一檔推力追上來的地方，追不上就是紅線前 */
  S.ix=G.map((g,k)=>{if(k===5)return 2;for(let x=.56;x<.96;x+=.005){const N=grip(S,{heat:1,v:x*rl*Math.PI/30/g}),f=(y,q)=>Math.min(N*1.02,S.tq(y,1)*q*.9);if(f(x,g)<=f(x*G[k+1]/g,G[k+1])*1.005)return x}return .955});S.lx=.6;let b=1e9;for(let x=.34;x<.95;x+=.04){const t=run(S,1,{lx:x,no:9}).t;if(t<b){b=t;S.lx=x}}return S}
const car=()=>({x:0,v:0,k:-1,rp:.12,b:0,sp:0,sh:0,nos:1,no:0,a:0,heat:.7,t:0,ck:0,lim:0,q:[],bn:0});
/* 操作 c：{th 油門, up 升檔, no 氮氣} */
const grip=(S,C)=>{const d=Math.min(1,Math.abs(C.heat-1)/.75);return S.mu*(1-.16*Math.pow(d,1.25))*9.81*S.ms*.8*(1+C.v*.0022)};
const judge=(S,C)=>{const d=C.rp-S.ix[C.k];return Math.abs(d)<=.028?2:Math.abs(d)<=.075?1:d<0?0:-1};
function step(S,C,c,dt,ev){C.t+=dt;if(C.k<0){/* 空檔：油門控制轉速 */const tg=c.th?.99:.12;C.rp+=(tg-C.rp)*Math.min(1,dt*(c.th?1.5:2.1));C.b+=((c.th?C.rp*.5:0)-C.b)*Math.min(1,dt/S.lag);return}
  if(C.sh>0){C.sh-=dt;if(C.sh<=0){C.sh=0;ev&&ev('in',C)}}else if(c.up&&C.k<5){const j=judge(S,C);C.q.push(j);C.k++;C.sh=[.3,.17,.075][Math.max(0,j)]*S.sh;C.ck=0;if(j===2)C.bn=.45;ev&&ev('shift',C,j)}
  const g=S.G[C.k],w0=S.rl*Math.PI/30,rw=C.v*g/w0,on=c.th&&C.sh<=0;/* 離合器：起步時引擎轉速先高於輪速 */
  let F=0;if(C.sh>0)C.rp+=(rw-C.rp)*Math.min(1,dt*16);else{const nr=rw*(1+C.sp);if(C.k===0&&nr<C.rp&&!C.ck){C.rp-=dt*(.42-.25*(on?S.tq(C.rp,C.b)/S.pk:0));if(C.rp<=Math.max(nr,.2)){C.ck=1}}else{C.ck=1;C.rp+=(Math.max(.16,nr)-C.rp)*Math.min(1,dt*22)}}
  C.lim=0;if(on){let q=S.tq(Math.min(C.rp,.999),C.b);if(C.rp>=.995){q*=.12;C.lim=1}if(C.no>0)q*=1+S.na;F=q*g*(C.k===0&&!C.ck?1.12*(.4+.6*sm(.2,.62,C.rp)):1)*.9;if(C.bn>0){C.bn-=dt;F*=1.07}}
  const N=grip(S,C);C.tr=F/N;if(F>N){C.sp=Math.min(1.1,C.sp+dt*(F/N-1)*1.9+dt*.1);F=N*(1-.36*clamp((C.sp-.14)*1.5,0,1))}else C.sp=Math.max(0,C.sp-dt*(on?2.5:7));
  if(c.no&&C.nos>0&&C.sh<=0){if(!C.no)ev&&ev('nos',C);C.no=1;C.nos=Math.max(0,C.nos-dt/S.nt)}else C.no=0;
  C.b+=((on?1:.45)-C.b)*Math.min(1,dt/S.lag);
  const a=(F-.36*C.v*C.v-S.roll*S.ms*9.81*(C.v>.3?1:0)-S.ms*9.81*S.sl*(C.v>.02||F>0?1:0))/S.ms;C.a+=(a-C.a)*Math.min(1,dt*9);C.v=Math.max(0,C.v+a*dt);C.x+=C.v*dt}
const launch=C=>{C.k=0;C.ck=0;C.t=0};
/* 電腦車手：q 技術、o 專長 */
function drive(S,C,q,o,r){const c={th:1,up:0,no:0};if(C.k<0)return c;if(o.nx===undefined||o.nk!==C.k){o.nk=C.k;o.nx=S.ix[C.k]+(1-q)*(r()-.5)*.36}if(C.rp>=Math.min(.993,o.nx)&&C.k<5&&C.ck)c.up=1;if(C.sp>lerp(1.2,.2,q))o.lf=1;if(C.sp<.06)o.lf=0;if(o.lf)c.th=0;const at=o.no===undefined?.22:o.no;if(at<2&&C.x>S.D*at&&C.k>0&&(C.tr||0)<.82)c.no=1;return c}
function run(S,q=1,o={}){const r=o.r||(()=>.45),C=car();C.heat=o.heat||1;C.rp=o.lx||S.lx;C.b=C.rp*.5;launch(C);const p=Object.assign({},o);let s6=0;while(C.x<S.D&&C.t<60){step(S,C,drive(S,C,q,p,r),1/60);if(!s6&&C.x>60)s6=C.t;if(o.g&&(Math.round(C.t*60)%6===0))o.g.push(C.v)}return{t:C.t,v:C.v,s6,q:C.q}}
/* ---------- 場地 ---------- */
const HW=6.4,Y=(vn,z)=>vn.sl*Math.max(-30,z);
function world(vn,sd=1){const r=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(sd*7919+31),D=vn.D,z0=-70,z1=D+420,g=mb(),p=mb(),f=mb(),ft=mb(),gl=mb(),UP=[0,1,0],y=z=>Y(vn,z),nt=vn.night,nr=V.nrm([0,1,-vn.sl]);
  const strip=(B,a,b,mt,c,h,za=z0,zb=z1,st=8)=>{B.mat(mt);for(let z=za;z<zb;z+=st){const e=Math.min(zb,z+st);B.quad([b,y(z)+h,z],[a,y(z)+h,z],[a,y(e)+h,e],[b,y(e)+h,e],c,nr)}},RC2=vn.wet?[.5,.53,.6]:nt?[.82,.84,.92]:[1,1,1.02];
  strip(g,-HW,HW,vn.g==='sand'?20:21,RC2,0);/* 起跑區的黑胎痕 */for(const x of[-3.2,3.2])for(const s of[-.72,.72])for(let k=0;k<3;k++)strip(g,x+s-.13+k*.02,x+s+.13-k*.02,13,['#15161a','#17181c','#1a1b20'][k],.008+k*.002,-16+k*2,18+k*26,6);
  for(const x of[-HW+.25,HW-.25])strip(g,x-.07,x+.07,13,'#e8ecf0',.012);for(let z=-20;z<z1;z+=6)strip(g,-.08,.08,13,'#ffd35a',.012,z,z+3.2,3.2);
  const chk=(z,n,c1,c2)=>{for(let a=0;a<n;a++)for(let b=0;b<2;b++){const w=HW*2/n;strip(g,-HW+a*w,-HW+(a+1)*w,13,(a+b)%2?c1:c2,.016,z+b*.8,z+b*.8+.8,.8)}};strip(g,-HW,HW,13,'#ffffff',.016,0,.35,.35);chk(D,16,'#14161c','#ffffff');
  /* 路肩、地面 */const G0=vn.g==='wood'?52:vn.g==='sand'?57:32,gc=vn.g==='wood'?[1.15,1,.7]:vn.g==='sand'?[1.25,1.2,1.15]:vn.wet?[.42,.45,.52]:[.6,.62,.68];for(const s of[-1,1]){const a=s*HW,b=s*(HW+70);g.mat(G0);for(let z=z0-120;z<z1+300;z+=30){const q=(x,z,h)=>[x,y(Math.min(z,z1))+h,z],P=[q(a,z,-.02),q(b,z,vn.g==='wood'?5*Math.sin(z*.01)+4:0),q(b,z+30,vn.g==='wood'?5*Math.sin((z+30)*.01)+4:0),q(a,z+30,-.02)];s>0?g.quad(P[1],P[0],P[3],P[2],gc,UP):g.quad(P[0],P[1],P[2],P[3],gc,UP)}}
  f.mat(G0);for(const s of[-1,1])for(let k=0;k<14;k++)for(let z=-500;z<z1+900;z+=100){const h=(x,z)=>y(clamp(z,z0,z1))+(vn.g==='sand'?Math.max(0,(x-420)*.2)*(1+Math.sin(z*.011+s)*.6):vn.g==='wood'?6+sm(80,600,x)*(60+40*Math.sin(z*.008+s*2)+20*Math.sin(x*.02)):0)-.1,x=70+k*70,q=(x,z)=>[s*x,h(x,z),z],a=q(x,z),b=q(x+70,z),c=q(x+70,z+100),d=q(x,z+100),n=V.nrm([-(b[1]-a[1])*s,70,-(d[1]-a[1])*.7]);s>0?f.quad(b,a,d,c,gc,n):f.quad(a,b,c,d,gc,n)}
  /* 護牆、輪胎牆 */for(const s of[-1,1])for(let z=z0;z<z1;z+=4){const x=s*(HW+.5);p.mat(32).box(x,y(z+2)+.42,z+2,.36,.86,3.92,nt?[.7,.72,.8]:[.95,.95,.94],.7,1);if((z|0)%16===2||(z|0)%16===-14)p.mat(7).box(x-s*.17,y(z+2)+.5,z+2,.05,.36,3.6,[vn.c,'#e8ecf2','#20242e'][Math.abs(z/16|0)%3]);if(z%8===2||z%8===-6)p.mat(12).box(x,y(z)+1.6,z,.06,1.5,.06,'#8a929e');p.box(x,y(z+2)+2.3,z+2,.04,.04,4,'#8a929e').box(x,y(z+2)+1.6,z+2,.03,.03,4,'#8a929e')}
  /* 起跑燈桿：黃三、綠、紅，畫面會蓋上發光點 */const T0=2.6;p.mat(13).box(0,y(T0)+1.1,T0,.16,2.2,.16,'#1a1c22').box(0,y(T0)+1.75,T0-.02,1.1,1.75,.16,'#14161c');for(let k=0;k<5;k++)for(const s of[-1,1])p.mat(0).cyl(s*.3,y(T0)+2.42-k*.33,T0-.12,.13,.08,'#2a2d36','z',.12,14);p.mat(7).box(0,y(T0)+2.76,T0,1.25,.2,.24,vn.c);
  /* 起點、終點龍門 */const gate=(z,c,fin)=>{for(const s of[-1,1])p.mat(12).box(s*(HW+1.3),y(z)+3.6,z,.5,7.4,.5,'#8a929e').box(s*(HW+1.3),y(z)+3.6,z+1.2,.3,7.4,.3,'#8a929e');p.mat(12).box(0,y(z)+7.1,z+.6,HW*2+3.4,.24,.24,'#8a929e').mat(7).box(0,y(z)+6.4,z,HW*2+3,1.5,.4,c);if(fin){const n=24;for(let a=0;a<n;a++)for(let b=0;b<2;b++)p.mat(13).box(-HW+a*HW*2/(n-1),y(z)+6.08+b*.6,z-.22,HW*2/(n-1),.6,.03,(a+b)%2?'#14161c':'#ffffff')}for(let a=-5;a<=5;a++)p.mat(4).box(a*1.1,y(z)+5.5,z-.05,.5,.1,.22,'#fff2d8')};gate(6,vn.c,0);gate(D,'#e8452c',1);
  /* 距離牌 */for(let z=100;z<D;z+=100)for(const s of[-1,1]){p.mat(12).box(s*(HW+1),y(z)+1.8,z,.1,3.6,.1,'#8a929e').mat(7).box(s*(HW+1),y(z)+3.4,z,1.5,.8,.08,'#1f56a8').mat(4);for(let k=0;k<z/100&&k<7;k++)p.box(s*(HW+1)-.54+k*.18,y(z)+3.4,z-.05,.09,.42,.02,'#ffffff');strip(g,-HW,HW,13,'#5ab8ff',.014,z,z+.22,.22)}
  /* 觀眾台與人群 */const SK=['#e0b090','#b07850','#7a5238','#f0c8a8'],CL=[vn.c,'#ffffff','#f0b030','#2a5ac8','#3a9a6a','#2c3040','#c84a6a'],man=(x,Y0,z)=>{const c=CL[r()*7|0],h=.92+r()*.16,u=r()<.3;p.mat(13).lathe(x,Y0+.72*h,z,[[.19,0],[.24,.32],[.13,.6]],c,7).box(x,Y0+.36*h,z,.24,.74*h,.2,['#2a3246','#4a4238','#1c1e26'][r()*3|0],.9,.8).ball(x,Y0+1.5*h,z,.13,.15,.135,SK[r()*4|0],8).ball(x,Y0+1.58*h,z,.14,.11,.145,['#1c1614','#4a3020','#241c1a','#c8a060'][r()*4|0],7);if(u)[-1,1].forEach(s=>p.box(x+s*.2,Y0+1.62*h,z,.07,.6,.07,c))};
  const stand=(s,z,L)=>{for(let k=0;k<5;k++){const x=s*(HW+4+k*1.4);p.mat(32).box(x,y(z)+.35+k*.42,z,1.4,.7+k*.84,L,[.75,.77,.82]);for(let q=0;q<L/.95;q++)if(r()<.76)man(x,y(z)+.7+k*.84-.35,z-L/2+.5+q*.95)}p.mat(12);for(const q of[-L/2+.4,0,L/2-.4])p.box(s*(HW+10.4),y(z)+4.6,z+q,.22,9.2,.22,'#7a828e');p.mat(7).box(s*(HW+7),y(z)+9,z,8,.22,L+1,vn.c);p.mat(4);for(let q=-L/2+3;q<L/2;q+=6)p.box(s*(HW+4),y(z)+8.8,z+q,.5,.1,1.6,'#fff2d8')};stand(-1,24,30);stand(1,20,24);stand(-1,D-24,26);
  for(let q=0;q<(D>600?70:46);q++){const s=r()<.5?-1:1,z=48+r()*(D-90);man(s*(HW+1.3+r()*1.4),y(z),z)}
  /* 路燈 */for(let z=-40;z<z1;z+=36)for(const s of[-1,1]){const x=s*(HW+2.6);p.mat(12).cyl(x,y(z)+4.2,z,.09,8.4,'#5a626e','y',.06,8).box(x-s*1.2,y(z)+8.4,z,2.6,.1,.12,'#5a626e').mat(nt>.3?4:13).box(x-s*2.2,y(z)+8.3,z,.7,.08,.3,'#ffe9c0');if(nt>.3)gl.mat(4)}
  /* 圍場：停在旁邊的車、貨櫃、樹、大樓 */
  if(vn.g==='port'){const cc=['#b8452c','#2a5a8a','#3a7a4a','#c89a2a','#8a8f98','#5a3a6a'];for(const s of[-1,1])for(let z=60;z<z1;z+=13.2){const n=1+(r()*3.4|0),x=s*(HW+16+r()*3);for(let k=0;k<n;k++){const c=cc[r()*6|0];p.mat(7).box(x,y(z)+1.3+k*2.62,z,2.5,2.6,12.2,c);p.mat(13);for(let a=-5;a<=5;a++)p.box(x-s*1.27,y(z)+1.3+k*2.62,z+a*1.1,.06,2.3,.16,shade(c,-.25))}}for(let k=0;k<4;k++){const x=(k%2?1:-1)*(62+k*8),z=120+k*(D/4),c='#d8642a';p.mat(7).box(x-8,20,z,1.4,40,1.4,c).box(x+8,20,z,1.4,40,1.4,c).box(x-8,20,z+14,1.4,40,1.4,c).box(x+8,20,z+14,1.4,40,1.4,c).box(x,40,z+7,18,2,16,c).box(x-(k%2?1:-1)*18,42,z+7,64,1.8,2.4,c)}}
  if(vn.g==='city'||vn.g==='port')for(let q=0;q<(vn.g==='port'?60:150);q++){const s=r()<.5?-1:1,x=s*((vn.g==='port'?95:26)+r()*(vn.g==='port'?160:150)),z=-90+r()*(z1+380),w=14+r()*13,h=16+r()*58;f.mat([36,37,36,39][r()*4|0]).box(x+s*w/2,h/2-1,z,w,h,w*(.8+r()*.5),nt?[.85,.88,1]:[1,1,1]).mat(13).box(x+s*w/2,h-.6,z,w+.6,1,w+.6,'#2a2e38');if(r()<.45)f.mat(4).box(x-s*.2,h*.6,z,.3,2+r()*5,w*.5,[vn.c,'#ff5aa0','#ffc83a','#5ae0ff'][r()*4|0])}
  if(vn.g==='wood')for(let q=0;q<620;q++){const s=r()<.5?-1:1,d=9+Math.pow(r(),1.6)*170,z=-90+r()*(z1+300),k=['aut0','aut1','aut0','wide'].filter(k=>RR.UV[k]);RR.plant(ft,(k.length?k:Object.keys(RR.UV))[r()*Math.max(1,k.length)|0],s*(HW+d),y(clamp(z,z0,z1))+(d<70?d/70*(5*Math.sin(z*.01)+4):6+sm(80,600,d)*(60+40*Math.sin(z*.008+s*2)))-.5,z,8+r()*6,1,r()<.5)}
  if(vn.g==='sand')for(let q=0;q<70;q++){const s=r()<.5?-1:1,x=s*(30+r()*260),z=r()*z1;if(RR.UV.rock)RR.plant(ft,r()<.6&&RR.UV.bush?'bush':'rock',x,0,z,1.2+r()*2,1,r()<.5)}
  /* 補給帳棚 */for(const s of[-1,1])for(let k=0;k<3;k++){const z=-22-k*9,x=s*(HW+6);p.mat(12);for(const a of[-2.4,2.4])for(const b of[-3,3])p.box(x+a,y(z)+1.3,z+b,.08,2.6,.08,'#c8ced8');p.mat(7).box(x,y(z)+2.9,z,5.4,.8,6.6,[vn.c,'#e8ecf2','#2a3248'][k],.35,.35);p.mat(13).box(x+s*1.4,y(z)+.5,z,1,1,2.6,'#c8281e').box(x-s*.4,y(z)+.28,z+1.8,.6,.56,.6,'#1a1c22')}
  const env={sky:vn.sky,sun:RR.sunDir(vn.sky),sc:vn.sc,up:vn.up,dn:vn.dn,fog:vn.fog,ex:vn.ex,wet:vn.wet,night:nt};return{g,p,f,ft,env,y,lamp:nt>.3?Array.from({length:Math.ceil((z1+40)/36)},(_,i)=>-40+i*36):[]}}
return{PT,EN,VN,RV,SP,parts,spec,car,step,launch,drive,run,judge,grip,world,HW}})();
