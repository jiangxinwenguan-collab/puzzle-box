/* ===== 後院挖到地心：規則 DGM（不碰畫面，node 也能跑） =====
   W=DGM.make({p 第幾顆星球,seed,M 玩家的東西,sv 這顆星球挖過的紀錄,at 從第幾層電梯出發,day 今天的洞})
   W.step(dt,ix,iy)：ix,iy 是搖桿 -1～1。發生的事丟進 W.ev，畫面自己拿去做特效。
   格子 T：0 空 1 石頭 2 硬石 3 大石頭（會掉） 4 沙（會掉） 5 氣球菇 6 冰 7 磚 8 鐵板 9 大水晶 10 挖不動 11 硬殼 12 封印 13 石門 14～16 三種顏色的軟糖
   O：0 沒有、1～24 礦、40 遺物 */
const DGM=(()=>{const {LH,W:WD,LY,OR,UP,PI,PT,RS,PL,BS,MK,BF,PN,N}=DGD,H=N*LH,hy=Math.hypot,TAU=Math.PI*2;
const rn=s=>{let h=(s|0)^0x9e3779b9;return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const h2=(x,y,s)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const vn=(x,y,s)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,p=u*u*(3-2*u),q=v*v*(3-2*v);return(h2(a,b,s)*(1-p)+h2(a+1,b,s)*p)*(1-q)+(h2(a,b+1,s)*(1-p)+h2(a+1,b+1,s)*p)*q};
const HM=[0,1,2.2,5,.6,.5,.8,2.4,3,1.8,1e18,6,1e18,1e18,.8,.8,.8];
const pw=(p,b)=>Math.pow(b,p);
const hardOf=(y,p=0,hd=1)=>{const d=Math.max(0,y)/LH;return 6*Math.pow(2.05,Math.min(N,d))*pw(p,60)*hd};
const valOf=(o,p=0)=>OR[o].v*pw(p,80);
const cost=(k,l)=>Math.round(UP[k].b*Math.pow(UP[k].g,l));
const upMax=(k,p=0)=>UP[k].m+(k==='drill'?26:k==='batt'||k==='cargo'||k==='hull'?18:k==='cool'?4:1)*p;
/* 這顆星球第 i 層是哪一種地層：地球照順序，之後會洗牌（地心永遠最後） */
const PM={},theme=(i,p=0)=>{if(!p)return i;let a=PM[p];if(!a){a=LY.slice(0,N-1).map((q,j)=>j);const r=rn(p*977+5);for(let j=a.length-1;j>0;j--){const k=Math.floor(r()*(j+1));[a[j],a[k]]=[a[k],a[j]]}a.push(N-1);PM[p]=a}return a[Math.max(0,Math.min(N-1,i))]};
const pln=p=>p<PN.length?PN[p]:PN[1+(p-1)%(PN.length-1)];
/* 這顆星球有哪些機關：自己的一種，第三顆起再混一種學過的，第九顆起三種一起來 */
const mech=p=>{if(!p)return[];const K=Object.keys(DGD.MX),o=p<PN.length?[PN[p].m]:[],L=K.filter(k=>!o.includes(k)&&(p>=PN.length||K.indexOf(k)<p-1)),r=rn(p*733+9),n=p<2?1:p<PN.length?2:3;while(o.length<n&&L.length)o.push(L.splice(Math.floor(r()*L.length),1)[0]);return o};
/* 把升級、零件、遺物、夥伴、技能、祝福加在一起 */
function stats(M,bf){const B={},ad=(k,v)=>B[k]=(B[k]||0)+v,pt={};(M.eq||[]).forEach(i=>{const s=(M.pt||{})[i]|0;if(!s)return;const st=star(s);pt[PT[i].k]=PT[i].v[st-1]});
  RS.forEach((r,i)=>{if([0,1,2,3,4].every(j=>(M.rl||{})[i*5+j]))ad(r[0],r[1])});const pl=M.pal;if(pl>=0&&pl!==null&&(M.pl||{})[pl])ad(PL[pl].f,PL[pl].v*(M.pl[pl]+2));DGD.SK.forEach(s=>{const l=(M.sk||{})[s[0]]|0;if(l)ad(s[0],l*s[4])});(bf||[]).forEach(b=>ad(b[0],b[1]));
  const L=k=>(M.up||{})[k]|0,P=k=>pt[k]||0,g=k=>B[k]||0;
  return{pt,B,dps:14*Math.pow(1.17,L('drill'))*(1+g('dmg')/100),en:55*(1+.09*Math.min(40,L('batt'))+.02*Math.max(0,L('batt')-40))*(1+g('en')/100),cap:Math.floor((10+3*L('cargo'))*(1+(P('fat')+g('cap'))/100)),hp:80*Math.pow(1.135,L('hull'))*(1+(P('arm')+g('hp'))/100),
    v:4.8*(1+.07*L('motor'))*(1+g('spd')/100),eye:(3.3+.27*L('lamp'))*(1+(P('eye')+g('eye'))/100),ret:.13*Math.pow(.92,L('winch'))*(1-P('rope')/100),rr:(5+.8*L('radar'))*(1+P('nose')/100),rc:Math.max(7,20-.9*L('radar')),bn:2+Math.floor(L('bomb')/2)+P('moreb'),br:1.6+.11*L('bomb')+P('bigb'),
    cool:L('cool')+g('cool'),cold:P('cold')/100,luck:P('luck')+g('luck'),pay:1+(P('pay')+g('pay'))/100,combo:1+(P('comb')+g('combo'))/100,chest:1+g('chest')/100,brsh:1+(P('brsh')+g('brsh'))/100,king:1+(P('king')+g('king'))/100,heal:P('heal')/10+g('heal')*.1}}
const star=n=>{let s=0;for(const q of DGD.NS)if(n>=q)s++;return s};
const slots=M=>2+[2,5,8].filter(l=>Math.max(M.best||0,M.top||0)>=l).length+((M.sk||{}).slot|0);

/* ---------- 造地 ---------- */
function gen(W,i,salt){const [gC,gR]=(W.sv.gq||{})[i]||[W.st.chest,W.st.brsh];const {T,O,pl}=W,th=theme(i,W.p),L=LY[th],y0=i*LH,r=rn(W.seed+i*7919+salt*104729),I=(x,y)=>(y0+y)*WD+x,sd=W.seed+i*31+salt*17,E=[],add=(k,x,y,o)=>{const e=Object.assign({k,x,y:y0+y,i,n:E.length},o);E.push(e);return e},ri=(a,b)=>a+Math.floor(r()*(b-a+1));
  const bs=BS.find(b=>b.at===i),end=bs?LH-19:LH-3;
  for(let y=0;y<LH;y++)for(let x=0;x<WD;x++){const k=I(x,y);O[k]=0;W.lq[k]=0;if(x===0||x===WD-1){T[k]=10;continue}let t=vn(x*.21,y*.21,sd+1)>.72-.011*i?2:1;if(y>3&&y<end-1&&vn(x*.17,y*.2,sd)>.80-.42*L.cv)t=0;T[k]=t}
  const set=(x,y,t)=>{if(x>0&&x<WD-1&&y>=0&&y<LH){T[I(x,y)]=t;O[I(x,y)]=0}},at=(x,y)=>x<=0||x>=WD-1||y<0||y>=LH?10:T[I(x,y)];
  /* 特殊材質成片長 */
  const pat=(t,q,s,f=.19)=>{for(let y=3;y<end;y++)for(let x=1;x<WD-1;x++)if(T[I(x,y)]&&vn(x*f,y*f,sd+s)>.84-q*.5)T[I(x,y)]=t};
  if(L.sand)pat(4,L.sand,3);if(L.ice)pat(6,L.ice,4);if(L.bri)pat(7,L.bri*.7,5,.14);if(L.met)pat(8,L.met*.8,6,.12);
  const CV=(x,y,w,h,t)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++)set(x+a,y+b,t)};
  /* 礦脈 */
  const big=pl.vein||1,nv=i?66:84;for(let v=0;v<nv;v++){let x=ri(2,WD-3),y=ri(i?4:2,end-1),d=r()*.5+(y/LH)*.5,c=r(),o=2*i+(c<.16?-2:c<.44?-1:c<.44+.44-.12*d?0:1);if(o<0)o=r()<.5?0:1;if(o>23)o=23;let n=Math.round((1.6+r()*3.6)*big)+(c>.88?0:1);for(let q=0;q<n*3&&n>0;q++){const t=at(x,y);if(t&&t<9&&t!==5&&t!==3&&!O[I(x,y)]){O[I(x,y)]=o+1;n--}x+=ri(-1,1);y+=r()<.6?ri(-1,1):0;x=Math.max(1,Math.min(WD-2,x));y=Math.max(2,Math.min(end-1,y))}}
  const scat=(t,q)=>{for(let y=5;y<end;y++)for(let x=1;x<WD-1;x++)if((T[I(x,y)]===1||T[I(x,y)]===2)&&!O[I(x,y)]&&r()<q)T[I(x,y)]=t};
  scat(3,L.bo);if(L.gas)scat(5,L.gas);
  if(L.cry||pl.cry)for(let v=0;v<16*L.cry;v++){let x=ri(2,WD-3),y=ri(5,end-3);for(let q=0;q<7;q++){if(at(x,y)<9)set(x,y,9);x+=ri(-1,1);y+=ri(-1,1)}}
  /* 藏起來的水或岩漿 */
  const wq=(L.wat||0)+(pl.wet&&!L.lav?.7:0),pool=(n,t)=>{for(let v=0;v<n;v++){const w=ri(2,4),h=ri(1,3),x=ri(2,WD-4-w),y=ri(7,end-5);for(let b=-h;b<=h;b++)for(let a=-w;a<=w;a++)if((a/w)**2+(b/h)**2<=1.1&&at(x+a,y+b)<10){set(x+a,y+b,0);W.lq[I(x+a,y+b)]=1;W.lt[I(x+a,y+b)]=t}}};
  if(wq)pool(Math.round(wq*11),1);if(L.lav)pool(Math.round(L.lav*12),2);
  /* 房間：先挖空，再放東西；U 記住用過的地方，不互相蓋到 */
  const U=[],spot=(w,h,a=6,b=end-3,g=r)=>{for(let q=0;q<40;q++){const x=2+Math.floor(g()*(WD-4-w)),y=a+Math.floor(g()*(b-h-a+1));if(!U.some(u=>x<u[0]+u[2]+1&&x+w+1>u[0]&&y<u[1]+u[3]+1&&y+h+1>u[1])){U.push([x,y,w,h]);return[x,y]}}return null};
  const wall=L.bri?7:L.met?8:2,room=(w,h,f,a,b)=>{const s=spot(w+2,h+2,a,b);if(!s)return;const [x,y]=s;CV(x,y,w+2,h+2,wall);CV(x+1,y+1,w,h,0);for(let q=y;q<y+h+2;q++)for(let p=x;p<x+w+2;p++)W.lq[I(p,q)]=0;f(x+1,y+1)};
  const RM=(pl.room||1),cn=(pl.chest||1)*gC;/* 寶箱和遺物數量在第一次走到那層時定下來，地圖才不會變 */
  /* 電梯站 */CV(13,0,7,4,0);if(i||1){for(let x=13;x<20;x++)for(let y=0;y<4;y++)W.lq[I(x,y)]=0;if(i)add('stn',16,2);U.push([12,0,9,5])}
  for(let q=0;q<3;q++)room(3,2,(x,y)=>add('batt',x+1,y+1),q*16+7,q*16+24);
  {const n=Math.floor(2.3*cn+r());for(let q=0;q<n;q++)room(3,2,(x,y)=>{const c=r();add('chest',x+1,y+1,{q:Math.min(3,(c<.55?0:c<.88?1:2)+(i>7&&r()<.35?1:0))});if(r()<.5&&i>1)add('mob',x,y+1,{m:th})})}
  room(5,2,(x,y)=>{add('camp',x+1,y+1);add('note',x+3,y+1,{j:i*3});add('bat2',x+4,y+1)},8,end-10);
  for(let q=0;q<2;q++)room(2,1,(x,y)=>add('note',x,y,{j:i*3+1+q}));
  for(let q=0;q<Math.round(RM);q++)room(3,3,(x,y)=>add('stat',x+1,y+2));
  if(i%2||RM>1)room(4,2,(x,y)=>add('shop',x+1,y+1));if(r()<.45*RM)room(3,2,(x,y)=>add('slot',x+1,y+1));
  if(i>1)room(3,2,(x,y)=>{const a=add('port',x+1,y+1);room(3,2,(p,q)=>{const b=add('port',p+1,q+1);a.to=b.n;b.to=a.n},end-22,end-2)},6,24);
  /* 寶庫：石門擋著，拉桿在附近另一個小房間 */
  if(i)for(let q=0;q<Math.round(RM);q++)room(4,3,(x,y)=>{const d=add('door',x+4,y+1);CV(x-1,y-1,6,5,10);CV(x,y,4,3,0);set(x+4,y+1,13);set(x+4,y+2,10);add('chest',x+1,y+2,{q:2+(r()<.3+i*.05?1:0)});add('chest',x+2,y+2,{q:1});add('coin',x+3,y+2);const lx=x>WD/2?ri(3,x-4):ri(x+8,WD-4);let ly=Math.max(6,Math.min(end-3,y+ri(-7,7)));for(let u=0;u<14&&U.some(k=>lx>=k[0]-1&&lx<=k[0]+k[2]&&ly>=k[1]-1&&ly<=k[1]+k[3]);u++)ly=6+(ly+5)%(end-10);CV(lx-1,ly-1,3,2,0);set(lx,ly+1,7);U.push([lx-1,ly-1,3,3]);add('lever',lx,ly,{to:d.n})});
  /* 困住的夥伴 */room(3,2,(x,y)=>{add('pal',x+1,y+1,{j:th});add('mob',x,y+1,{m:th})},18,end-4);
  /* 遺物：包在石頭裡 */{const n=Math.floor(2.2*gR+r());for(let q=0,z=0;q<n&&z<200;z++){const x=ri(2,WD-3),y=ri(6,end-2),t=at(x,y);if((t===1||t===2||t===4||t===6||t===7)&&!O[I(x,y)]){O[I(x,y)]=40;q++}}}
  /* 陷阱 */
  if(L.arr)for(let q=0;q<9;q++)room(6,1,(x,y)=>{const s=r()<.5?0:1;set(s?x+6:x-1,y,7);add('arr',s?x+6:x-1,y,{d:s?-1:1});if(r()<.5){const o=ri(1,4);O[I(x+o,y+1)]=Math.min(24,2*i+2)}});
  if(L.las)for(let q=0;q<9;q++)room(5,3,(x,y)=>{add('las',x+2,y-1,{d:1,o:r()*3});set(x+2,y-1,10);const k=r();if(k<.4)add('coin',x+4,y+2);else if(k<.6)add('chest',x+4,y+2,{q:1})});
  /* 怪物 */{const n=Math.round((i?7:3)*(pl.mob||1));for(let q=0,z=0;q<n&&z<300;z++){const x=ri(2,WD-3),y=ri(i?8:14,end-3);if(!at(x,y)&&!W.lq[I(x,y)]&&!E.some(e=>hy(e.x-x,e.y-y0-y)<3)){add('mob',x,y,{m:th});q++}else if(z>200&&at(x,y)<3){CV(x-1,y,3,1,0);add('mob',x,y,{m:th});q++}}}
  /* 星球自己的機關 */const MC=W.mc;
  if(MC.candy){for(let y=4;y<end;y++)for(let x=1;x<WD-1;x++){const k=I(x,y);if(T[k]>0&&T[k]<3&&!O[k]&&vn(x*.23,y*.23,sd+71)>.56)T[k]=14+Math.floor(vn(x*.34+9,y*.34,sd+72)*2.99)}}
  if(MC.shade)for(let q=0;q<3;q++)add('mob',ri(3,WD-4),ri(14,end-3),{m:12});
  if(MC.vent)for(let q=0;q<5;q++){const s=spot(1,9,6,end-3);if(s){CV(s[0],s[1],1,9,0);if(r()<.6)CV(s[0]-1,s[1],3,2,0);add('vent',s[0],s[1]+8)}}
  if(MC.mag)for(let q=0;q<3;q++)room(2,2,(x,y)=>add('mag',x,y+1,{c:0}));
  if(MC.nest)for(let q=0;q<3;q++)room(4,3,(x,y)=>{add('mob',x+1,y+1,{m:13});add('mob',x+3,y+2,{m:th})});
  if(MC.alien&&i%2===0)room(3,2,(x,y)=>{add('alien',x+1,y+1);add('mob',x,y+1,{m:th})},14,end-4);
  /* 裝飾：鐘乳石、冰錐、發光菇 */
  for(let y=5;y<end-1;y++)for(let x=1;x<WD-1;x++){if(at(x,y)||E.some(e=>Math.abs(e.x-x)<1&&Math.abs(e.y-y0-y)<2))continue;const u=at(x,y-1),d=at(x,y+1);if(L.stal&&u&&u<9&&!d&&r()<L.stal*.28)add('stal',x,y,{c:L.ice?1:0});else if((L.mush||i===0&&0)&&d&&d<9&&d!==3&&r()<L.mush*.3)add('mush',x,y,{c:ri(0,2)})}
  /* 最下面：硬殼，或守門的大房間 */
  if(bs){const a=LH-17;CV(7,a,19,13,0);CV(1,a-1,6,14,10);CV(26,a-1,6,14,10);for(let x=6;x<27;x++){set(x,LH-4,10);if(x>6&&x<26&&at(x,a-1)>2)set(x,a-1,1)}for(let x=1;x<WD-1;x++)for(let y=LH-3;y<LH;y++)set(x,y,y===LH-3?10:i===N-1?10:1);for(let x=14;x<19;x++){set(x,LH-4,12);set(x,LH-3,12)}for(let y=a;y<LH-4;y++)for(let x=6;x<27;x++)W.lq[I(x,y)]=0;
    if(!(W.sv.bs||{})[i])add('boss',16,LH-9,{b:BS.indexOf(bs)});else for(let x=14;x<19;x++){set(x,LH-4,0);set(x,LH-3,0)}if(i===N-1)add('core',16,LH-6)}
  else for(let y=LH-3;y<LH;y++)for(let x=1;x<WD-1;x++){set(x,y,11);if(y>LH-3||r()<.2)set(x,y,y===LH-1?2:11)}
  /* 少見的大房間：用另一組亂數放在最後面，舊存檔的地圖才不會跑掉 */
  const g=rn(W.seed*3+i*977+salt*131+4242);if(i&&g()<.72){const K=Object.keys(DGD.RO),k=K[Math.floor(g()*K.length)],[w,h]={vault:[9,5],den:[9,4],lake:[9,5],geode:[7,7],fair:[9,3],roll:[15,2],batt:[7,2]}[k],s=(()=>{for(let q=0;q<12;q++){const s=spot(w+2,h+2,6,end-1,g);if(s)return s}})();if(s){const x=s[0]+1,y=s[1]+1;for(const e of E)if(e.x>=x-1&&e.x<=x+w&&e.y-y0>=y-1&&e.y-y0<=y+h)e.gone=1;CV(x-1,y-1,w+2,h+2,2);CV(x,y,w,h,0);for(let b=y-1;b<=y+h;b++)for(let a=x-1;a<=x+w;a++)W.lq[I(a,b)]=0;
    const m=x+(w>>1),B=y+h-1;add('rare',m,y+(h>>1),{r:k,w:w/2+.6,h:h/2+.6});
    if(k==='vault')for(let b=0;b<h;b++)for(let a=0;a<w;a++){if((a-4)**2/20+(b-2)**2/6<=1){set(x+a,y+b,1);O[I(x+a,y+b)]=Math.min(24,2*i+2)}}
    else if(k==='den'){for(const a of[0,2,6,8])add('mob',x+a,y+1+(a%4?1:0),{m:th});add('chest',m,B,{q:3})}
    else if(k==='lake'){for(let b=1;b<h;b++)for(let a=0;a<w;a++){const z=I(x+a,y+b);W.lq[z]=1;W.lt[z]=1}for(const a of[1,4,7])add('chest',x+a,B,{q:a===4?2:1})}
    else if(k==='geode'){for(let b=0;b<7;b++)for(let a=0;a<7;a++){const d=hy(a-3,b-3);if(d<3.7&&d>1.3)set(x+a,y+b,9);else if(d>=3.7)set(x+a,y+b,1)}add('chest',m,y+3,{q:2})}
    else if(k==='fair'){add('shop',x+1,B-1);add('slot',x+4,B);add('stat',x+7,B)}
    else if(k==='roll'){for(let a=2;a<12;a+=2)set(x+a,y-1,3);add('chest',x+w-2,B,{q:3});add('coin',x+7,B)}
    else for(let a=0;a<w;a+=2)add('bat2',x+a,B)}}
  return E}

const b64={e:u=>{let s='';for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)},d:s=>{const t=atob(s),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u}};
function make(o){const p=o.p|0,pl=pln(p),M=o.M,sv=o.sv||{},W={p,pl,seed:o.seed|0,M,sv,day:o.day||0,ev:[],t:0,T:new Uint8Array(WD*H),O:new Uint8Array(WD*H),lq:new Float32Array(WD*H),lt:new Uint8Array(WD*H),dm:new Float32Array(WD*H),E:[],bf:[],rocks:[],blt:[],fuse:[],later:[],ct:{},mc:Object.fromEntries(mech(p).map(k=>[k,1])),bk:new Set(),tide:null,st:null,G:{},ping:null,dirty:1};
  const {T,O,lq,lt,dm}=W,ev=(t,a)=>{const e=a||{};e.t=t;W.ev.push(e)},R=rn((o.seed|0)+Date.now()%1e6*(o.day?0:1)+77),ix=(x,y)=>y*WD+x;
  const re=()=>{const s=stats(M,W.bf);s.eye*=pl.dark?.55:1;s.en*=pl.en||1;s.bn+=pl.bomb||0;s.pay*=pl.pay||1;W.st=s;return s};re();
  const dug=new Uint8Array(Math.ceil(WD*H/8));sv.tk=sv.tk||{};sv.sl=sv.sl||{};
  for(let i=0;i<N;i++)W.G[i]=gen(W,i,sv.sl[i]|0);
  if(sv.dug){const d=b64.d(sv.dug);for(let k=0;k<WD*H;k++)if(d[k>>3]>>(k&7)&1){dug[k>>3]|=1<<(k&7);T[k]=0;O[k]=0}}
  for(let i=0;i<N;i++){const tk=new Set(sv.tk[i]||[]);for(const e of W.G[i]){if(e.k==='pal'&&(W.day||(M.pl||{})[e.j]))continue;if(tk.has(e.n)){if(e.k==='door')T[ix(e.x,e.y)]=0;if(e.k==='lever')e.on=1;else continue}e.id=i+':'+e.n;W.E.push(e)}}
  W.stn=Object.assign({0:1},sv.stn);
  const take=e=>{if(e.n>=0)(sv.tk[e.i]=sv.tk[e.i]||[]).push(e.n);e.gone=1},hard=y=>hardOf(y,p,pl.hard||1),thp=k=>hard((k/WD|0))*HM[T[k]]*(O[k]&&T[k]<9?1.45:1),val=q=>valOf(q,p);
  const S=at=>at?{x:16,y:at*LH+2}:{x:16,y:-1},s0=S(o.at|0);
  const P=W.P={x:s0.x,y:s0.y,vx:0,vy:0,dx:0,dy:1,a:Math.PI/2,en:W.st.en,hp:W.st.hp,bag:{},n:0,val:0,cb:0,cbT:0,cbO:-1,bn:W.st.bn,rt:0,inv:0,rush:0,dr:null,last:0,cash:0,dug:0,ores:0,mx:0,wet:0,hot:0,up:0};
  W.hard=hard;W.val=val;W.hpOf=thp;W.re=()=>{const a=W.st,s=re();P.en=Math.min(s.en,P.en+Math.max(0,s.en-a.en));P.hp=Math.min(s.hp,P.hp+Math.max(0,s.hp-a.hp))};
  const solid=(x,y)=>x<1||x>WD-2||y>=H?10:y<0?(y<-1?10:0):T[ix(x,y)],lay=y=>Math.max(0,Math.min(N-1,Math.floor(y/LH)));W.solid=solid;W.lay=lay;W.th=i=>theme(i,p);
  const upd=y=>{const L=LY[theme(lay(y),p)];return!!(L.up||pl.up)};W.isUp=upd;
  W.sta=()=>{let b=0;for(const k in W.stn){const q=+k;if(q&&q*LH+2<=P.y+1&&q>b)b=q}return b};W.ret=()=>{if(W.tix)return 0;const b=W.sta();return Math.max(0,P.y-(b?b*LH+2:-1))*W.st.ret*(P.al?2:1)};
  const C=(k,n=1)=>W.ct[k]=(W.ct[k]||0)+n;
  const hurt=(d,why)=>{if(P.inv>0||W.over||P.dash>0&&why!=='heat')return;if(P.bub>0&&why!=='heat'){P.bub--;P.inv=.8;ev('bub',{});return}d*=why==='lava'||why==='heat'?1-W.st.cold:1;P.hp-=d;if(why!=='heat'){P.inv=.9;ev('ouch',{d,why})}if(P.hp<=0)die('hull')};
  const dmgAt=(y,q=1)=>9*Math.pow(1.5,Math.max(0,y)/LH)*pw(p,8)*q;W.dmgAt=dmgAt;
  const die=w=>{if(W.over)return;W.over=w;let l=0;if(w!=='home'&&!W.ins){for(const k in P.bag){const c=Math.ceil(P.bag[k]/2);P.bag[k]-=c;l+=c}P.n-=l}ev('over',{w,l})};
  W.home=()=>{if(W.over)return false;const c=W.ret();if(P.en<c&&P.y>-.5)return false;P.en-=c;if(P.al){take(P.al);W.sc=(W.sc||0)+1;C('alien')}W.over='home';ev('over',{w:'home',l:0});return true};
  const put=(q,n)=>{P.bag[q]=(P.bag[q]||0)+n;P.n+=n};W.give=(q,n)=>{n=Math.min(n,W.st.cap-P.n);if(n>0)put(q,n);return Math.max(0,n)};
  const pick=(q,x,y)=>{const kb=ix(x,y);if(W.bk.has(kb)){W.bk.delete(kb);P.cash+=val(q);ev('bake',{x,y,v:val(q)})}if(W.xe&&W.xe.k==='dark')P.cash+=val(q);let n=R()*100<W.st.luck?2:1;if(n>1)ev('luck',{x,y});if(P.cbO===q&&P.cbT>0)P.cb++;else P.cb=Math.max(0,P.cbT>0?Math.floor(P.cb*.6):0);P.cbO=q;P.cbT=4.5;const bo=val(q)*n*Math.min(.9,P.cb*.06)*W.st.combo;if(bo>=1){P.cash+=bo;C('combo$',bo)}C('ore',n);P.ores+=n;W.ct.cb=Math.max(W.ct.cb||0,P.cb);if(W.st.pt.sip)P.en=Math.min(W.st.en,P.en+W.st.pt.sip);
    for(let j=0;j<n;j++){if(P.n<W.st.cap)put(q,1);else{let m=99;for(const k in P.bag)if(P.bag[k]>0)m=Math.min(m,+k);if(m<q){P.bag[m]--;P.n--;put(q,1);ev('swap',{q:m})}else ev('full')}}ev('ore',{q,x,y,n,cb:P.cb,bo})};
  /* 挖碎一格。s：0 自己挖的 1 連帶的 */
  const brk=(x,y,s)=>{const k=ix(x,y),t=T[k],q=O[k];if(!t||t===10||t===12||t===13)return;T[k]=0;O[k]=0;dm[k]=0;dug[k>>3]|=1<<(k&7);W.dirty=1;P.dug++;C('dug');ev('brk',{x,y,q,ty:t,s});
    if(q>0&&q<40){pick(q-1,x,y);const a=W.st.pt;if(!s){if(a.boom&&R()*100<a.boom)W.later.push({t:.05,f:()=>boom(x,y,1.5,0,1)});if(a.chain&&R()*100<a.chain){const L=[];for(let b=-5;b<6;b++)for(let c=-5;c<6;c++)if((b||c)&&y+b>=0&&y+b<H&&x+c>0&&x+c<WD-1&&O[ix(x+c,y+b)]===q)L.push([hy(b,c),x+c,y+b]);L.sort((a,b)=>a[0]-b[0]);L.slice(0,3).forEach((l,i)=>W.later.push({t:.1+i*.08,f:()=>{if(O[ix(l[1],l[2])]===q){ev('zap',{x,y,X:l[1],Y:l[2]});brk(l[1],l[2],1)}}}))}}}
    else if(q===40)relic(x,y);else if(!s&&t<3&&W.st.pt.wand&&R()*100<W.st.pt.wand){const i=lay(y);ev('wand',{x,y});pick(Math.min(23,2*i+(R()<.3?1:0)),x,y)}
    /* 軟糖：同色相連的全部爆掉 */
    if(t>13&&!s){const L=[[x,y]],S=new Set([k]);for(let i=0;i<L.length&&L.length<60;i++)for(const [a,b] of D4){const X=L[i][0]+a,Y=L[i][1]+b,z=ix(X,Y);if(Y>=0&&Y<H&&!S.has(z)&&T[z]===t){S.add(z);L.push([X,Y])}}const n=L.length;L.slice(1).forEach(([X,Y],i)=>W.later.push({t:.05+i*.022,f:()=>{if(solid(X,Y)===t)brk(X,Y,1)}}));if(n>3){const v=val(2*lay(y))*n*Math.min(3,.12+n*.03);W.later.push({t:.08+n*.022,f:()=>{P.cash+=v;ev('jelly',{x,y,n,v})}});W.ct.jel=Math.max(W.ct.jel||0,n)}}
    if(t===5){ev('gas',{x,y});W.fuse.push({x,y,t:.75,r:2.1,k:'gas'})}
    if(t===6)for(const [a,b] of D4){const z=solid(x+a,y+b);if(z===6)W.later.push({t:.07+R()*.05,f:()=>{if(solid(x+a,y+b)===6&&R()<.62)brk(x+a,y+b,1)}})}
    if(t===9)for(let b=-2;b<3;b++)for(let a=-2;a<3;a++)if(solid(x+a,y+b)===9)W.later.push({t:.06+hy(a,b)*.07,f:()=>{if(solid(x+a,y+b)===9)brk(x+a,y+b,1)}});if(t===9){P.cash+=val(2*lay(y))*.5;C('cry')}
    if(t===11&&!s)ev('crust',{x,y});if(W.st.pt.pigg&&P.dug%50===0){const v=val(2*lay(y))*4*W.st.pt.pigg;P.cash+=v;ev('gold',{x,y,v,w:'撲滿'})}};
  const D4=[[1,0],[-1,0],[0,1],[0,-1]];
  const relic=(x,y)=>{const i=theme(lay(y),p),L=[0,1,2,3,4].filter(j=>!(M.rl||{})[i*5+j]&&!(W.nr||[]).includes(i*5+j));if(!L.length||W.day){const v=val(2*lay(y))*12;P.cash+=v;ev('gold',{x,y,v,w:'重複的遺物，賣給館長'});return}const j=i*5+L[Math.floor(R()*L.length)];(W.nr=W.nr||[]).push(j);C('relic');ev('relic',{x,y,j})};
  const boom=(x,y,r,own,q=0)=>{ev('boom',{x,y,r,q});const pw_=W.st.dps*9;for(let b=-Math.ceil(r);b<=r;b++)for(let a=-Math.ceil(r);a<=r;a++){if(hy(a,b)>r+.1)continue;const X=Math.round(x+a),Y=Math.round(y+b);if(X<1||X>WD-2||Y<0||Y>=H)continue;const k=ix(X,Y),t=T[k];if(!t)continue;if(t===5){if(a||b)W.fuse.push({x:X,y:Y,t:.2,r:2,k:'gas'});T[k]=0;W.dirty=1;continue}dm[k]+=pw_;if(dm[k]>=thp(k))brk(X,Y,1)}
    for(const e of W.E)if((e.k==='mob'&&e.hp||e.k==='boss'&&e.on)&&hy(e.x-x,e.y-y)<r+.6+(e.k==='boss'?1.2:0))hit(e,W.st.dps*(e.k==='boss'?4:9));if(!own&&hy(P.x-x,P.y-y)<r+.3&&!q)hurt(dmgAt(y,1.6),'boom')};W.boom=boom;
  W.bomb=()=>{if(P.bn<1||W.over)return false;P.bn--;C('bomb');W.fuse.push({x:Math.round(P.x),y:Math.round(P.y),t:.95,r:W.st.br,k:'bomb'});ev('drop');return true};
  W.radar=far=>{if(!far&&P.rt>0||W.over)return false;if(!far)P.rt=W.st.rc;const r=far||W.st.rr,L=[];for(const e of W.E)if(!e.gone&&['chest','pal','batt','note','lever','stat','shop','port','slot'].includes(e.k)&&!e.on&&hy(e.x-P.x,e.y-P.y)<r)L.push({x:e.x,y:e.y,k:e.k});const i=lay(P.y);for(let y=Math.max(0,Math.floor(P.y-r));y<=P.y+r&&y<H;y++)for(let x=1;x<WD-1;x++){const q=O[ix(x,y)];if((q===40||q>2*i&&q<40)&&hy(x-P.x,y-P.y)<r)L.push({x,y,k:q===40?'relic':'ore',q:q-1})}W.ping={t:0,L,r,x:P.x,y:P.y};ev('ping',{n:L.length});return true};
  const hit=(e,d)=>{d*=W.st.king;if(e.daze>0)d*=2;if(e.tr==='shell')d*=e.daze>0?1.6:.55;if(e.tr==='rich'&&W.t>(e.rt||0)){e.rt=W.t+.5;const v=val(2*e.i)*1.5;P.cash+=v;ev('gold',{x:e.x+R()*2-1,y:e.y-1,v})}e.hp-=d;e.fl=1;ev('hit',{x:e.x,y:e.y,d,b:e.k==='boss'});if(e.k==='boss')(sv.bh=sv.bh||{})[e.i]=Math.max(.01,e.hp/e.mh);if(e.hp<=0&&!e.gone)kill(e)};
  const kill=e=>{e.gone=1;if(e.k==='mob'){if(e.n>=0&&e.i!==undefined&&!e.tmp)take(e);C('kill');if(e.m===13){W.E.push({k:'chest',x:e.x,y:e.y,i:e.i,n:910+e.n,q:R()<.35?2:1});C('nest');ev('nest',{x:e.x,y:e.y})}const v=val(2*lay(e.y))*(e.mv||1)*(e.m===13?12:pl.mob?4:1.5)*(.7+R()*.6);P.cash+=v;ev('die',{x:e.x,y:e.y,m:e.m,v});if(R()<.16){P.en=Math.min(W.st.en,P.en+W.st.en*.08);ev('spark',{x:e.x,y:e.y})}}
    else{take(e);sv.bs=sv.bs||{};sv.bs[e.i]=1;C('boss');W.boss=null;for(const q of W.E)if(q.tmp)q.gone=1;W.blt.length=0;W.rocks.length=0;W.beams=[];const v=val(Math.min(23,2*e.i+1))*60*(DGD.TR[e.tr]&&DGD.TR[e.tr].v||1);P.cash+=v;const c=e.i===N-1?3:0,sc=(e.i===N-1||p>0?1:0)+c+((M.sk||{}).star|0)*(e.i===N-1||p>0?1:0);ev('bdie',{x:e.x,y:e.y,b:e.b,v,sc,i:e.i});P.hp=W.st.hp;P.en=Math.min(W.st.en,P.en+W.st.en*.5);const y0=e.i*LH;for(let x=14;x<19;x++)for(const y of[LH-4,LH-3])if(e.i<N-1){T[ix(x,y0+y)]=0}W.dirty=1;W.E.push({k:'chest',x:14,y:y0+LH-5,i:e.i,n:900,q:3},{k:'chest',x:18,y:y0+LH-5,i:e.i,n:901,q:2})}};
  /* 直線看不看得到 */
  const los=(a,b,c,d)=>{const n=Math.ceil(hy(c-a,d-b)*2);for(let i=1;i<n;i++)if(solid(Math.round(a+(c-a)*i/n),Math.round(b+(d-b)*i/n)))return false;return true};
  const shoot=(x,y,a,v,k,d)=>W.blt.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,k,d,l:4});
  const fits=(x,y,r=.4)=>!solid(Math.round(x-r),Math.round(y-r))&&!solid(Math.round(x+r),Math.round(y-r))&&!solid(Math.round(x-r),Math.round(y+r))&&!solid(Math.round(x+r),Math.round(y+r));

  /* ---------- 守門的 ---------- */
  function bossStep(e,dt){const B=BS[e.b],y0=e.i*LH,ax0=8.3,ax1=24.7,ay0=y0+LH-15.5,ay1=y0+LH-6;if(!e.on){if(P.y>y0+LH-17.4&&P.y<y0+LH-4.5&&P.x>6.5&&P.x<26.5){e.on=1;/* 第一隻守門怪先讓玩家認識一次，其他的每次抽一個特性 */if(e.tr===undefined&&(p||e.b)){const K=Object.keys(DGD.TR);e.tr=K[Math.floor(R()*K.length)]}const tr=DGD.TR[e.tr]||{};e.z=tr.z||1;e.mh=hard(y0+LH)*64*(1+e.b*.06)*(e.b===5?.48:1)*(tr.hp||1);e.hp=e.mh*Math.min(1,((sv.bh||{})[e.i]||1)+.25);e.c=1.6;e.q=0;e.st='idle';W.boss=e;W.beams=[];ev('boss',{e})}return}
    if(hy(P.x-e.x,P.y-e.y)>24||P.y<y0+LH-21){e.on=0;W.boss=null;W.beams=[];for(const q of W.E)if(q.tmp)q.gone=1;return}
    e.fl=Math.max(0,(e.fl||0)-dt*6);e.c-=dt;const ph=e.hp<e.mh*.5?1.35:1,D=dmgAt(e.y,1.15);if(ph>1&&!e.rg){e.rg=1;ev('rage',{e});if(e.tr==='split')for(let j=-1;j<2;j++)W.E.push({k:'mob',x:Math.round(Math.max(9,Math.min(24,e.x+j*3))),y:y0+LH-9,i:e.i,n:-1,m:2,bz:e.b,tmp:1})}if(e.tr==='regen'&&!(e.daze>0))e.hp=Math.min(e.mh,e.hp+e.mh*.006*dt);if(e.tr==='fart'&&(e.ft=(e.ft||2)-dt)<=0){e.ft=2.8;W.fuse.push({x:Math.round(e.x),y:Math.round(e.y),t:1.2,r:2.1,k:'gas'})}e.daze=Math.max(0,(e.daze||0)-dt);e.op=Math.max(0,(e.op||0)-dt);
    const d=hy(P.x-e.x,P.y-e.y);
    if(e.st==='dash'){e.x+=e.vx*dt;e.y+=e.vy*dt;if(d<1.7*(e.z||1))hurt(D*1.3,'charge');if(e.x<ax0||e.x>ax1||e.y<ay0||e.y>ay1||e.c<=0){e.x=Math.max(ax0,Math.min(ax1,e.x));e.y=Math.max(ay0,Math.min(ay1,e.y));e.st='idle';e.daze=2.3/ph**.5*(e.tr==='sleepy'?1.8:1);e.c=e.daze+.5;ev('thud',{x:e.x,y:e.y})}return}
    if(e.st==='wind'){if(e.c<=0){const a=Math.atan2(P.y-e.y,P.x-e.x),v=11*ph**.5;e.vx=Math.cos(a)*v;e.vy=Math.sin(a)*v;e.st='dash';e.c=1.5}return}
    if(!e.daze){const wx=Math.sin(W.t*.6+e.b)*6.4+16.5,wy=(ay0+ay1)/2+Math.sin(W.t*.93)*2.6;e.x+=Math.max(-1,Math.min(1,wx-e.x))*1.7*dt*ph;e.y+=Math.max(-1,Math.min(1,wy-e.y))*1.7*dt*ph}
    if(e.c>0)return;const AL=p?B.a.concat(['charge','shot','fire','ring','beam','rain'].filter(a=>!B.a.includes(a))[(p*5+e.b)%3]):B.a,L2=AL.filter(a=>a!==e.lk),k=L2[Math.floor(R()*L2.length)];e.lk=k;/* 第二顆星球起每隻多一招 */e.op=.7;ev('atk',{k,e});const a=Math.atan2(P.y-e.y,P.x-e.x);e.c=2.1/ph/(e.tr==='fast'?1.4:1);
    if(k==='charge'){e.st='wind';e.c=.85/ph**.5;e.wa=a}
    else if(k==='rain')for(let j=0;j<6+2*(ph>1);j++){const x=j?8+Math.floor(R()*17):Math.round(P.x);W.later.push({t:j*.22/ph,f:()=>W.rocks.push({x,y:y0+LH-17,v:0,w:.75,k:'fall',d:D*.9})})}
    else if(k==='shot')for(let w=0;w<(ph>1?3:2);w++)W.later.push({t:.2+w*.35,f:()=>{const a=Math.atan2(P.y-e.y,P.x-e.x);for(let j=-1;j<2;j++)shoot(e.x,e.y,a+j*.28,5.6*ph**.5,e.b,D*.8)}});
    else if(k==='fire')for(let j=-2-(ph>1);j<3+(ph>1);j++)shoot(e.x,e.y,a+j*.27,4.6+Math.abs(j)*.3,'f',D*.9);
    else if(k==='ring'){const n=18,g=R()*TAU;for(let w=0;w<(ph>1?2:1);w++)W.later.push({t:w*.8,f:()=>{for(let j=0;j<n-4;j++)shoot(e.x,e.y,g+w*1.3+j/n*TAU,4.2,'f',D*.9)}})}
    else if(k==='mob'){for(let j=0;j<2+(ph>1);j++)W.E.push({k:'mob',x:9+Math.floor(R()*15),y:y0+LH-8-j,i:e.i,n:-1,m:theme(e.i,p),tmp:1})}
    else if(k==='beam'){const n=ph>1?3:2;for(let j=0;j<n;j++)W.beams.push({h:j%2===0,at:j%2===0?P.y+(j?2:0):P.x,t:-.95-j*.45,d:D,y0:y0+LH-17,i:e.i})}}
  function beams(dt){const L=W.beams;if(!L)return;for(const b of L){b.t+=dt;if(b.t>0&&b.t<.5&&Math.abs((b.h?P.y:P.x)-b.at)<.75)hurt(b.d,'beam')}W.beams=L.filter(b=>b.t<.5)}

  /* ---------- 怪物 ---------- */
  function mobStep(e,dt){if(e.ice>0){e.ice-=dt;e.fl=Math.max(0,(e.fl||0)-dt*6);if(!e.hp&&!e.gone)e.mh=e.hp=hard(e.y)*5.5;return}
    /* 影子怪：穿牆，被車燈照到就不動 */if(e.m===12){const dx=P.x-e.x,dy=P.y-e.y,d=hy(dx,dy);if(!e.hp){e.mh=e.hp=hard(e.y)*7;e.a=0}e.a+=dt;e.fl=Math.max(0,(e.fl||0)-dt*6);if(d>14)return;e.lit=d<W.st.eye+2.5&&(-dx*Math.cos(P.a)-dy*Math.sin(P.a))/Math.max(d,.1)>.55?1:0;e.f=dx>0?1:-1;if(d<.85&&P.inv<=0&&!e.lit)hurt(dmgAt(e.y,1.2),'mob');if(!e.lit&&d>.3&&P.y>3){const s=(d>6?1.9:1.35)*dt;e.x+=dx/d*s;e.y+=dy/d*s}return}
    /* 蟲巢 */if(e.m===13){const d=hy(P.x-e.x,P.y-e.y);if(!e.hp)e.mh=e.hp=hard(e.y)*16;e.fl=Math.max(0,(e.fl||0)-dt*6);if(d<9){e.c=(e.c===undefined?2:e.c)-dt;if(e.c<=0){e.c=5;if(W.E.filter(q=>q.nb===e&&!q.gone).length<5){const q={k:'mob',x:e.x+(R()-.5),y:e.y,i:e.i,n:-1,m:[0,2,5,6][Math.floor(R()*4)],tmp:1,nb:e};W.E.push(q);ev('hatch',{x:e.x,y:e.y})}}}return}
    const k=MK[e.m]||0,dx=P.x-e.x,dy=P.y-e.y,d=hy(dx,dy);if(!e.hp&&!e.gone){e.mh=e.hp=hard(e.y)*5.5;e.a=0;e.c=1+R();e.dir=R()<.5?1:-1}if(d>13)return;e.fl=Math.max(0,(e.fl||0)-dt*6);e.a+=dt;e.st=Math.max(0,(e.st||0)-dt);if(e.st>0)return;const mv=(a,b)=>{let q=0;if(fits(e.x+a,e.y,.36)){e.x+=a;q=1}if(fits(e.x,e.y+b,.36)){e.y+=b;q=1}return q};
    if(d<.85){if(P.inv<=0){hurt(dmgAt(e.y,.9),'mob');e.st=.5}}const see=d<7&&los(e.x,e.y,P.x,P.y),sp=1+.04*lay(e.y);
    if(k===1){e.c-=dt;if(see){e.f=dx>0?1:-1;const s=(e.c%2.4<.8?.4:2.1)*sp;mv(dx/d*s*dt,dy/d*s*dt+Math.sin(e.a*6)*.012)}else mv(Math.cos(e.a*.7+e.n)*.5*dt,Math.sin(e.a*1.1+e.n)*.5*dt)}
    else if(k===0){if(see)e.dir=dx>0?1:-1;e.f=e.dir;if(!mv(e.dir*1.15*sp*dt,0))e.dir*=-1;const up=upd(e.y)?-1:1;if(fits(e.x,e.y+up*.1,.3)&&!fits(e.x,e.y+up*.1+.0,.44)===false)e.y+=up*3*dt}
    else{e.f=dx>0?1:-1;if(see){e.c-=dt;if(e.c<.5&&!e.w){e.w=1;ev('aim',{x:e.x,y:e.y})}if(e.c<=0){e.w=0;e.c=2.5;shoot(e.x,e.y,Math.atan2(dy,dx),4.4,'m'+e.m,dmgAt(e.y,.8));ev('spit',{x:e.x,y:e.y})}}}}

  /* ---------- 會掉的石頭、水 ---------- */
  const shk=new Map();W.shk=shk;let fT=0,lT=0;
  function falls(dt){fT+=dt;if(fT<.06)return;const s=fT;fT=0;const cy=Math.round(P.y),x0=Math.max(1,Math.round(P.x)-11),x1=Math.min(WD-2,Math.round(P.x)+11);for(let y=Math.max(0,cy-13);y<Math.min(H,cy+14);y++){const u=upd(y)?-1:1;for(let x=x0;x<=x1;x++){const k=ix(x,y),t=T[k];if(t!==3&&t!==4)continue;const b=solid(x,y+u);if(b||Math.round(P.x)===x&&Math.round(P.y)===y+u&&P.inv>.5){shk.delete(k);continue}const q=(shk.get(k)||0)+s;if(q===s)ev('creak',{x,y});shk.set(k,q);if(q>(t===4?.35:.7)){shk.delete(k);T[k]=0;W.dirty=1;dug[k>>3]|=1<<(k&7);const o=O[k];O[k]=0;W.rocks.push({x,y,v:0,w:0,k:t===4?'sand':'rock',u,o,d:dmgAt(y,t===4?.7:1.8)})}}}}
  function rocks(dt){for(const r of W.rocks){if(r.w>0){r.w-=dt;continue}const u=r.u||1;r.v=Math.min(13,r.v+20*dt);let st=r.v*dt;while(st>0&&!r.gone){const s=Math.min(.3,st);st-=s;const ny=r.y+u*s;if(hy(P.x-r.x,(P.y-ny)*.9)<.8&&P.inv<=0){hurt(r.d,'rock');r.gone=1;ev('crash',{x:r.x,y:ny,k:r.k});break}for(const e of W.E)if(e.k==='mob'&&e.hp&&!e.gone&&hy(e.x-r.x,e.y-ny)<.8){hit(e,e.mh*2)}const c=Math.round(ny+u*.5);if(solid(r.x,c)){const k=ix(r.x,Math.round(ny));r.gone=1;if(r.k!=='fall'&&r.k!=='stal'&&!T[k]&&ny>=0&&(Math.round(P.x)!==r.x||Math.round(P.y)!==Math.round(ny))){T[k]=r.k==='sand'?4:3;O[k]=r.o||0;dm[k]=0;W.dirty=1;ev('land',{x:r.x,y:Math.round(ny),k:r.k})}else ev('crash',{x:r.x,y:ny,k:r.k});break}r.y=ny}}
    W.rocks=W.rocks.filter(r=>!r.gone)}
  function liquid(dt){lT+=dt;if(lT<.07)return;lT=0;const cy=Math.round(P.y),ya=Math.max(0,cy-15),yb=Math.min(H-1,cy+17);W.lqA=0;const u=upd(P.y)?-1:1,fl=(a,b,q)=>{lq[b]+=q;lq[a]-=q;lt[b]=lt[a]};for(let j=0;j<=yb-ya;j++){const y=u>0?yb-j:ya+j;for(let i=1;i<WD-1;i++){const x=(j&1)?i:WD-1-i,k=ix(x,y);let v=lq[k];if(v<.01){if(v)lq[k]=0;continue}if(T[k]){lq[k]=0;continue}W.lqA=1;const d=y+u;if(d>=0&&d<H){const b=ix(x,d);if(!T[b]&&lq[b]<1){const q=Math.min(v,1-lq[b]);fl(k,b,q);v=lq[k];if(v<.01)continue}}for(const s of(W.t*10&1)?[1,-1]:[-1,1]){const b=k+s;if(!T[b]&&lq[b]<v-.02){fl(k,b,(v-lq[b])*.35);v=lq[k]}}}}}

  /* ---------- 靠近就觸發的東西 ---------- */
  function touch(e){const k=e.k,y=e.y;
    if(k==='stn')return;
    if(k==='batt'){take(e);P.en=Math.min(W.st.en,P.en+W.st.en*.35);ev('batt',{x:e.x,y});return}if(k==='bat2'){take(e);P.en=Math.min(W.st.en,P.en+W.st.en*.2);ev('batt',{x:e.x,y});return}
    if(k==='mush'){take(e);P.en=Math.min(W.st.en,P.en+2.5);ev('mush',{x:e.x,y,c:e.c});return}
    if(k==='coin'){take(e);const v=val(2*e.i)*14;P.cash+=v;ev('gold',{x:e.x,y,v});return}
    if(k==='chest'){take(e);C('chest');const q=e.q,v=val(2*e.i+(q>1?1:0))*[6,12,24,45][q]*(.8+R()*.4);P.cash+=v;const c=R(),pt=[],rr=()=>{const z=R(),rar=z<[.06,.14,.28,.5][q]?2:z<[.36,.5,.7,.9][q]?1:0,L=[];PT.forEach((t,i)=>t.r===rar&&L.push(i));return L[Math.floor(R()*L.length)]};if(!W.day){if(c<[.5,.72,1,1][q])pt.push(rr());if(q===3||q===2&&R()<.4)pt.push(rr());if(q>2)pt.push(rr());W.np=(W.np||[]).concat(pt)}ev('chest',{x:e.x,y,q,v,pt});return}
    if(k==='note'){take(e);ev('note',{x:e.x,y,j:e.j});return}
    if(k==='lever'){if(e.on)return;e.on=1;(sv.tk[e.i]=sv.tk[e.i]||[]).push(e.n);const d=W.E.find(q=>q.i===e.i&&q.n===e.to&&q.k==='door');if(d){take(d);T[ix(d.x,d.y)]=0;W.dirty=1}C('door');ev('door',{x:e.x,y,d});return}
    if(k==='pal'){take(e);W.npl=e.j;ev('pal',{x:e.x,y,j:e.j});return}
    if(k==='mag'){if(e.on)return;e.on=1;take(e);e.gone=0;const n=(e.L||[]).length;(e.L||[]).forEach(q=>pick(q,Math.round(e.x),Math.round(y)));P.cash+=val(2*e.i)*6;C('mag');ev('magd',{x:e.x,y,n});return}
    if(k==='alien'){if(P.al)return;P.al=e;e.gone=1;ev('alien',{x:e.x,y});return}
    if(k==='stat'){if(e.on)return;e.on=1;take(e);e.gone=0;const L=BF.map((b,i)=>i),o=[];while(o.length<3)o.push(L.splice(Math.floor(R()*L.length),1)[0]);ev('stat',{o,x:e.x,y});return}
    if(k==='shop'||k==='slot'){if(e.on)return;e.on=1;ev(k,{e});return}
    if(k==='port'){if(P.pt>0)return;const q=W.E.find(z=>z.i===e.i&&z.n===e.to&&z.k==='port');if(!q)return;ev('port',{x:e.x,y,X:q.x,Y:q.y});P.x=q.x;P.y=q.y;P.pt=2.5;P.inv=.6;return}
    if(k==='core'){if(W.boss||!(sv.bs||{})[e.i])return;if(!e.on){e.on=1;ev('core',{x:e.x,y})}}}
  W.bless=i=>{const b=BF[i];if(b[0]==='fill')P.en=Math.min(W.st.en,P.en+W.st.en*.6);else if(b[0]==='bomb')P.bn+=3;else{W.bf.push(b);W.re()}if(b[0]==='hp')P.hp=W.st.hp;C('bless')};
  function traps(e,dt){if(e.k==='arr'){e.c=Math.max(0,(e.c||0)-dt);if(e.w>0){e.w-=dt;if(e.w<=0){shoot(e.x+e.d*.7,e.y,e.d>0?0:Math.PI,11,'arw',dmgAt(e.y,1));ev('arw',{x:e.x,y:e.y});e.c=3}}else if(!e.c&&Math.abs(P.y-e.y)<.5&&(P.x-e.x)*e.d>0&&Math.abs(P.x-e.x)<8&&los(e.x+e.d,e.y,P.x,P.y)){e.w=.4;ev('click',{x:e.x,y:e.y})}if(solid(e.x,e.y)===0)e.gone=1;return}
    if(e.k==='las'){const c=(W.t+e.o)%3.2;e.s=c<1.5?0:c<1.9?1:2;let y=e.y+1;while(y<e.y+9&&!solid(e.x,y))y++;e.len=y-e.y-1;if(e.s===2&&Math.abs(P.x-e.x)<.55&&P.y>e.y&&P.y<y)hurt(dmgAt(e.y,1.2),'beam');return}
    if(e.k==='stal'){if(!solid(e.x,e.y-1)){fall(e);return}if(Math.abs(P.x-e.x)<.75&&P.y>e.y+.4&&P.y<e.y+7&&los(e.x,e.y,e.x,P.y)){e.w=(e.w||0)+dt;if(e.w===dt)ev('creak',{x:e.x,y:e.y});if(e.w>.38)fall(e)}}}
  /* 氣泡柱、大磁鐵 */
  function gear2(e,dt){if(e.k==='vent'){let t=e.y;while(t>e.y-9&&!solid(e.x,t-1))t--;e.h=e.y-t+1;if(Math.abs(P.x-e.x)<.6&&P.y<=e.y+.3&&P.y>=t-.2){P.vent=.15;P.en=Math.min(W.st.en,P.en+W.st.en*.07*dt);if(P.y>t+.02)P.y=Math.max(t,P.y-3.2*dt)}return}
    if(e.on)return;const d=hy(P.x-e.x,P.y-e.y);if(d<7&&d>.9){const s=1.1*dt,a=(e.x-P.x)/d*s,b=(e.y-P.y)/d*s;if(!P.dr){if(fits(P.x+a,P.y,.38))P.x+=a;if(fits(P.x,P.y+b,.38))P.y+=b}}
    if(d<10){e.c-=dt;if(e.c<=0){e.c=.7;e.L=e.L||[];if(e.L.length<14){let b=null,bd=6.5;for(let y=Math.max(0,e.y-6);y<Math.min(H,e.y+7);y++)for(let x=Math.max(1,e.x-6);x<Math.min(WD-1,e.x+7);x++){const q=O[ix(x,y)],z=hy(x-e.x,y-e.y);if(q&&q<40&&z<bd){bd=z;b=[x,y,q]}}if(b){const z=ix(b[0],b[1]);O[z]=0;T[z]=0;dm[z]=0;dug[z>>3]|=1<<(z&7);W.dirty=1;e.L.push(b[2]-1);ev('suck',{x:b[0],y:b[1],X:e.x,Y:e.y,q:b[2]-1})}}}}}
  /* 岩漿漲潮 */let tT=38;function tide(dt){const q=W.tide;if(!q){if(P.y>6&&!W.boss)tT-=dt;if(tT<=0){tT=48;const b=Math.min(H-2,P.y+11);W.tide={t:-4,b,y:b,top:P.y-4};ev('tide',{})}return}q.t+=dt;if(q.t<0)return;q.y=q.t<6?q.b+(q.top-q.b)*(q.t/6):q.t<7.5?q.top:q.top+(q.b-q.top)*((q.t-7.5)/3);if(q.t<7)for(let y=Math.max(0,Math.ceil(q.y));y<Math.min(H,q.b);y++)for(let x=1;x<WD-1;x++){const k=ix(x,y);if(O[k]&&O[k]<40)W.bk.add(k)}if(P.y>q.y+.1)hurt(dmgAt(P.y,1.3)*Math.max(.3,1-W.st.cool*.05),'lava');if(q.t>10.5){W.tide=null;ev('tide0',{})}}
  /* 隨身道具 */
  W.gad=k=>{const g=DGD.GD.find(q=>q.k===k);if(!g||P.gt>0||W.over)return false;P.gt=g.cd*(W.gcd||1);C('gad');const e={k,x:P.x,y:P.y};
    if(k==='dash')P.dash=2;else if(k==='bub')P.bub=3,P.bt=15;else if(k==='stop')W.stop=5;else if(k==='crew')P.crew=10;
    else if(k==='ice'){const r=5.5;for(let y=Math.max(0,Math.floor(P.y-r));y<=Math.min(H-1,P.y+r);y++)for(let x=1;x<WD-1;x++){const z=ix(x,y);if(hy(x-P.x,y-P.y)<r&&!T[z]&&lq[z]>.25&&(Math.round(P.x)!==x||Math.round(P.y)!==y)){lq[z]=0;T[z]=6;dm[z]=0;W.dirty=1}else if(hy(x-P.x,y-P.y)<r)lq[z]=0}for(const q of W.E)if(q.k==='mob'&&!q.gone&&hy(q.x-P.x,q.y-P.y)<r+1)q.ice=4;W.blt.length=0;if(W.tide&&W.tide.t>0)W.tide.t=Math.max(W.tide.t,7.5)}
    else if(k==='torp')W.tp={x:P.x,y:P.y,dx:P.dx,dy:P.dy||(!P.dx?1:0),l:10};
    else if(k==='anc'){if(P.anc){e.X=P.anc[0];e.Y=P.anc[1];P.x=P.anc[0];P.y=P.anc[1];P.anc=null;P.inv=.8}else{P.anc=[P.x,P.y];P.gt=1.5}}ev('gad',e);return true};
  function gads(dt){P.gt=Math.max(0,(P.gt||0)-dt);P.dash=Math.max(0,(P.dash||0)-dt);P.vent=Math.max(0,(P.vent||0)-dt);W.stop=Math.max(0,(W.stop||0)-dt);if(P.bub&&(P.bt-=dt)<=0)P.bub=0;
    const q=W.tp;if(q){let st=15*dt;while(st>0&&W.tp){const s=Math.min(.25,st);st-=s;q.x+=q.dx*s;q.y+=q.dy*s;q.l-=s;const X=Math.round(q.x),Y=Math.round(q.y),t=solid(X,Y);if(t===10||t===12||t===13||q.l<0){W.tp=null;boom(q.x,q.y,1.4,1)}else if(t)brk(X,Y,1);for(const e of W.E)if((e.k==='mob'&&e.hp||e.k==='boss'&&e.on)&&!e.gone&&hy(e.x-q.x,e.y-q.y)<(e.k==='boss'?1.8:.9)){hit(e,W.st.dps*(e.k==='boss'?7:10));if(e.k==='boss'){W.tp=null;boom(q.x,q.y,1.4,1)}}}}
    if(P.crew>0){P.crew-=dt;P.cc=(P.cc||0)+dt;if(P.cc>.3){P.cc=0;let b=null,bd=4.6;const cx=Math.round(P.x),cy=Math.round(P.y);for(let y=Math.max(0,cy-5);y<Math.min(H,cy+6);y++)for(let x=Math.max(1,cx-5);x<Math.min(WD-1,cx+6);x++){const z=ix(x,y),d=hy(x-P.x,y-P.y);if(O[z]&&T[z]&&d<bd){bd=d;b=[x,y]}}if(b){ev('mole',{x:b[0],y:b[1]});brk(b[0],b[1],1)}}}}
  /* ---------- 突發事件：每趟隨機，不會連續兩次一樣；今天的洞沒有 ---------- */
  let xT=26+R()*30,xL='';const tile=(x,y)=>{const k=ix(x,y);T[k]=0;O[k]=0;dm[k]=0;lq[k]=0;dug[k>>3]|=1<<(k&7);W.dirty=1},ri=(a,b)=>a+Math.floor(R()*(b-a+1));
  /* 在附近挖出一個小房間，回傳左上角 */
  const hollow=(w,h)=>{const i=lay(P.y),lo=i*LH+4,hi=i*LH+LH-20,cx=Math.round(P.x),cy=Math.round(P.y);for(let q=0;q<90;q++){const x=cx+ri(-9,9-w),y=cy+ri(-6,7);if(x<2||x+w>WD-2||y<lo||y+h>hi||x<=cx+1&&x+w>=cx&&y<=cy+1&&y+h>=cy)continue;let ok=1;for(let b=0;b<h&&ok;b++)for(let a=0;a<w;a++)if(solid(x+a,y+b)>9&&solid(x+a,y+b)<14)ok=0;if(!ok||W.E.some(e=>!e.gone&&e.x>=x-1&&e.x<=x+w&&e.y>=y-1&&e.y<=y+h))continue;for(let b=0;b<h;b++)for(let a=0;a<w;a++)tile(x+a,y+b);return[x,y]}return null};
  const near=(r,f)=>{const L=[];for(let y=Math.max(1,Math.floor(P.y-r));y<=Math.min(H-2,P.y+r);y++)for(let x=2;x<WD-2;x++)if(hy(x-P.x,y-P.y)<r&&f(x,y,ix(x,y)))L.push([x,y]);for(let j=L.length-1;j>0;j--){const k=Math.floor(R()*(j+1));[L[j],L[k]]=[L[k],L[j]]}return L};
  const gift=(k,q)=>{const s=hollow(3,2);if(!s)return null;const e={k,x:s[0]+1,y:s[1]+1,i:lay(P.y),n:-1,q};W.E.push(e);return e};
  W.event=k=>{const i=lay(P.y),X=DGD.XE[k],rk=(x,y,z)=>T[z]>0&&T[z]<3&&!O[z],o={k};
    if(k==='rush'){const L=near(5.5,rk).slice(0,18);if(L.length<8)return false;L.forEach(([x,y])=>{O[ix(x,y)]=Math.min(24,2*i+1+(R()<.4?1:0))});o.L=L}
    else if(k==='quake'){o.e=gift('chest',R()<.3?2:1);if(!o.e)return false;near(8,(x,y,z)=>rk(x,y,z)&&!solid(x,y+1)&&Math.abs(x-P.x)>1.2).slice(0,7).forEach(([x,y])=>{T[ix(x,y)]=3})}
    else if(k==='drop'){o.e=gift('chest',R()<.25?3:R()<.5?2:1);if(!o.e)return false}
    else if(k==='visit'){o.e=gift(['shop','stat','slot'][ri(0,2)]);if(!o.e)return false}
    else if(k==='gop'){const s=hollow(2,2);if(!s)return false;W.E.push(o.e={k:'gop',x:s[0],y:s[1]+1,i,n:-1,c:0,d:[1,0]})}
    else if(k==='bats'){const s=hollow(6,3);if(!s)return false;for(let j=0;j<6;j++)W.E.push({k:'mob',x:s[0]+j,y:s[1]+j%3,i,n:-1,m:[2,2,9][j%3],mv:3});o.e={x:s[0]+3,y:s[1]+1}}
    else if(k==='crys'){const L=near(6,rk);if(L.length<20)return false;let [x,y]=L[0];for(let j=0;j<22;j++){if(x>1&&x<WD-2&&y>0&&y<H-1&&rk(x,y,ix(x,y)))T[ix(x,y)]=9;x+=ri(-1,1);y+=ri(-1,1)}}
    W.dirty=1;if(X.t)W.xe={k,t:X.t,c0:P.ores,e:o.e};C('evt');ev('xe',o);return true};
  function events(dt){const q=W.xe;if(q){q.t-=dt;if(q.k==='race'&&P.ores-q.c0>=10){W.xe=null;ev('xend',{k:q.k,ok:1,e:gift('chest',3)})}else if(q.k==='gop'&&q.e.gone)W.xe=null;else if(q.t<=0||W.boss){W.xe=null;if(q.k==='gop')q.e.gone=1;ev('xend',{k:q.k,ok:0})}return}
    if(W.day||W.boss||W.tide||P.y<6)return;if((xT-=dt)>0)return;const K=Object.keys(DGD.XE).filter(k=>k!==xL),k=K[Math.floor(R()*K.length)];if(W.event(k)){xL=k;xT=48+R()*45}else xT=4}
  /* 黃金地鼠：一邊挖洞一邊逃，追上就給錢 */
  function gopher(e,dt){const dx=e.x-P.x,dy=e.y-P.y,d=hy(dx,dy);if(d<1.05){take(e);const v=val(2*e.i+1)*40;P.cash+=v;C('gop');ev('gop',{x:e.x,y:e.y,v});return}
    e.c-=dt;const X=Math.round(e.x),Y=Math.round(e.y),ok=([a,b])=>{const x=X+a,y=Y+b,t=solid(x,y);return x>1&&x<WD-2&&y>e.i*LH+4&&y<e.i*LH+LH-20&&(t<10||t>13)};if(e.c<=0||!ok(e.d)){e.c=.5+R()*.9;const L=D4.filter(ok).map(q=>[q[0]*dx+q[1]*dy+R()*5,q]).sort((a,b)=>b[0]-a[0]);if(L.length)e.d=L[0][1];else return}
    const s=(d<9?3.3:1.2)*dt,[a,b]=e.d;if(a){e.x+=a*s;e.y+=Math.max(-s,Math.min(s,Y-e.y))}else{e.y+=b*s;e.x+=Math.max(-s,Math.min(s,X-e.x))}e.f=a||e.f||1;const x=Math.round(e.x),y=Math.round(e.y);if(solid(x,y)&&solid(x,y)<10){ev('mole',{x,y});tile(x,y)}}
  const fall=e=>{take(e);W.rocks.push({x:e.x,y:e.y,v:2,w:0,k:'stal',c:e.c,u:1,d:dmgAt(e.y,1.2)})};

  /* ---------- 走、挖 ---------- */
  function drive(dt,jx,jy){const m=Math.min(1,hy(jx,jy)),st=W.st;P.dr=null;P.mv=m>.15;if(!P.mv){P.run=0;P.rush=Math.max(0,P.rush-dt*2);P.vx*=.8;P.vy*=.8;if(st.pt.sun)P.en=Math.min(st.en,P.en+(st.pt.sun+.3)*dt);return}
    const X=Math.abs(jx),Y=Math.abs(jy),k=P.dy?1:0;let ax=X>Y*(k?1.6:.62)?0:1;const dx=ax?0:Math.sign(jx),dy=ax?Math.sign(jy):0;P.dx=dx;P.dy=dy;
    const ta=Math.atan2(jy,jx),sa=Math.atan2(dy,dx);let cx=Math.round(P.x),cy=Math.round(P.y),sp=st.v*(P.wet?.62:1)*m*(1+.8*(P.run||0));const op=(a,b)=>!solid(cx+a,cy+b),px=ax?1:0,py=ax?0:1;
    const free=op(dx,dy)&&op(px,py)&&op(-px,-py)&&op(dx+px,dy+py)&&op(dx-px,dy-py);P.ta=free?ta:sa;
    const ox=P.x,oy=P.y;
    if(free&&P.y>-.4){const a=jx/hy(jx,jy)*sp*dt,b=jy/hy(jx,jy)*sp*dt;if(fits(P.x+a,P.y,.38))P.x+=a;if(fits(P.x,P.y+b,.38))P.y+=b}
    else{/* 在坑道裡：自動對齊格子中央，才不會卡在角落 */const al=ax?P.x-cx:P.y-cy;let go=sp*dt;if(Math.abs(al)>.02){const q=Math.min(Math.abs(al),go);if(ax)P.x-=Math.sign(al)*q;else P.y-=Math.sign(al)*q;if(Math.abs(al)>.3)go=0}
      const c=ax?P.y:P.x,cc=ax?cy:cx,d=ax?dy:dx,of=(c-cc)*d,nt=solid(cx+dx,cy+dy);let lim=nt?.10:1;const q=Math.max(0,Math.min(go,lim-of));if(ax)P.y+=d*q;else P.x+=d*q;
      if(nt&&of>-.08&&Math.abs(al)<.34&&!(cy+dy<0)){const k=ix(cx+dx,cy+dy);P.dr={x:cx+dx,y:cy+dy,t:nt};if(nt===10||nt===12||nt===13){if(!P.no){P.no=.8;ev('no',{x:cx+dx,y:cy+dy,ty:nt})}}else{P.rush=Math.min(1,P.rush+dt*.35);const a=st.pt;let d=st.dps*(P.dash>0?6:1)*dt*(1+(a.rush||0)/100*P.rush)*(1+((dy>0?a.down:dx?a.side:0)||0)/100);if(dm[k]===0&&nt===11)ev('hard',{x:cx+dx,y:cy+dy});dm[k]+=d;if(a.crit){P.cr=(P.cr||0)+dt;if(P.cr>.2){P.cr=0;if(R()*100<a.crit&&nt!==11){dm[k]=1e30;ev('crit',{x:cx+dx,y:cy+dy})}}}
          const q=O[k];if(a.mag&&q>0&&q<40)for(const [u,v] of D4){const z=ix(cx+dx+u,cy+dy+v);if(cy+dy+v>=0&&cy+dy+v<H&&O[z]===q&&T[z]){dm[z]+=d*a.mag/100;if(dm[z]>=thp(z))brk(cx+dx+u,cy+dy+v,1)}}
          if(a.lasr){const u=cx+dx*2,v=cy+dy*2,z=ix(u,v),t=solid(u,v);if(t&&t<10||t===11){dm[z]+=d*a.lasr/100;if(dm[z]>=thp(z))brk(u,v,1)}}
          if(dm[k]>=thp(k))brk(cx+dx,cy+dy,0)}}}
    if(P.y>=-.5)P.y=Math.max(-1,P.y);else{P.y=Math.max(-1,P.y);P.x=Math.max(2,Math.min(WD-3,P.x))}P.run=P.dr?Math.max(0,(P.run||0)-dt*5):Math.min(1,(P.run||0)+dt*.7);P.vx=(P.x-ox)/Math.max(dt,1e-4);P.vy=(P.y-oy)/Math.max(dt,1e-4)}

  W.step=(dt,jx,jy)=>{if(W.over||W.pause)return;W.t+=dt;const st=W.st;P.inv=Math.max(0,P.inv-dt);P.rt=Math.max(0,P.rt-dt);P.pt=Math.max(0,(P.pt||0)-dt);P.no=Math.max(0,(P.no||0)-dt);if(P.cbT>0&&(P.cbT-=dt)<=0)P.cb=0;if(W.ping&&(W.ping.t+=dt)>7)W.ping=null;
    gads(dt);events(dt);if(W.over)return;drive(dt,jx,jy);if(W.mc.tide)tide(dt);const cy=Math.round(P.y),cx=Math.round(P.x),k=cy>=0?ix(cx,cy):-1,lv=k>=0?lq[k]:0;P.wet=lv>.3?lt[k]:0;if(P.wet===2)hurt(dmgAt(P.y,1.1)*(Math.max(.25,1-st.cool*.05)),'lava');
    const i=lay(P.y),L=LY[theme(i,p)],nh=(L.heat||0)+(pl.hot?pl.hot+Math.floor(i/2):0);P.hot=P.y>2?Math.max(0,nh-st.cool):0;if(P.hot)hurt(st.hp*.007*P.hot*dt,'heat');if(W.over)return;if(st.heal&&P.hp<st.hp)P.hp=Math.min(st.hp,P.hp+st.hp*st.heal/100*dt);
    P.deep=Math.max(P.deep||0,P.y);if(i>P.mx){P.mx=i;ev('layer',{i})}if(i&&!W.stn[i]){W.stn[i]=1;ev('stn',{i,x:16,y:i*LH+2})}
    if(P.y>-.5){const duck=M.pal===1;P.en-=(P.vent>0||W.xe&&W.xe.k==='free'?0:1)*dt*(P.dr&&(P.dr.t<12||P.dr.t>13)?1:P.mv?.55:.25)*(P.wet===1&&!duck?1.5:1);if(P.en<=0){P.en=0;if(!P.last)ev('empty');P.last+=dt;if(P.last>3+(st.pt.last||0))die('batt')}else P.last=0}else{P.en=Math.min(st.en,P.en+st.en*dt*.6)}
    if(W.over)return;
    for(const f of W.fuse){f.t-=dt;if(f.t<=0){f.gone=1;boom(f.x,f.y,f.r,f.k==='bomb')}}W.fuse=W.fuse.filter(f=>!f.gone);
    const la=W.later;W.later=[];for(const q of la){q.t-=dt;if(q.t<=0)q.f();else W.later.push(q)}
    for(const e of W.E){if(e.gone||Math.abs(e.y-P.y)>22)continue;if(W.stop>0&&(e.k==='mob'||e.k==='boss'||e.k==='arr'||e.k==='las'||e.k==='stal')){if(!e.hp&&e.k==='mob')e.mh=e.hp=hard(e.y)*5.5;continue}if(e.k==='vent'||e.k==='mag'&&!e.on){gear2(e,dt);if(e.k==='vent')continue}if(e.k==='mob')mobStep(e,dt);else if(e.k==='gop')gopher(e,dt);else if(e.k==='rare'){if(Math.abs(e.x-P.x)<e.w&&Math.abs(e.y-P.y)<e.h){take(e);C('room');ev('room',{r:e.r})}}else if(e.k==='boss')bossStep(e,dt);else if(e.k==='arr'||e.k==='las'||e.k==='stal')traps(e,dt);else if(hy(e.x-P.x,e.y-P.y)<(e.k==='core'?1.6:.86))touch(e);if(W.over)return}
    /* 鑽頭頂到怪物 */{const ax=P.x+Math.cos(P.a)*.75,ay=P.y+Math.sin(P.a)*.75;P.bite=0;for(const e of W.E)if(!e.gone&&(e.k==='mob'&&e.hp||e.k==='boss'&&e.on)&&hy(e.x-ax,e.y-ay)<(e.k==='boss'?1.75*(e.z||1):.72)){P.bite=1;if(e.tr==='spike'&&!(e.daze>0))hurt(dmgAt(e.y,.4),'spike');if(W.over)return;e.acc=(e.acc||0)+dt;if(e.acc>.12){hit(e,st.dps*e.acc*1.5);e.acc=0;if(e.k==='mob'&&!e.gone){e.st=.16;const a=Math.cos(P.a)*.12,b=Math.sin(P.a)*.12;if(fits(e.x+a,e.y+b,.3)){e.x+=a;e.y+=b}}}}}
    {let d=(P.ta===undefined?P.a:P.ta)-P.a;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;P.a+=d*Math.min(1,dt*16)}
    if(!(W.stop>0))for(const b of W.blt){b.l-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(hy(b.x-P.x,b.y-P.y)<.62){if(P.inv<=0)hurt(b.d,'shot');b.l=0;ev('pop',{x:b.x,y:b.y,k:b.k})}else if(solid(Math.round(b.x),Math.round(b.y))){b.l=0;ev('pop',{x:b.x,y:b.y,k:b.k})}}W.blt=W.blt.filter(b=>b.l>0);
    if(!(W.stop>0)){beams(dt);falls(dt);rocks(dt)}liquid(dt);
    if(st.pt.dron){P.dc=(P.dc||0)+dt;if(P.dc>.45){P.dc=0;let b=null,bd=2.7;for(let y=cy-3;y<cy+4;y++)for(let x=cx-3;x<cx+4;x++)if(y>=0&&y<H&&x>0&&x<WD-1){const z=ix(x,y),d=hy(x-P.x,y-P.y);if(O[z]&&T[z]<9&&d<bd){bd=d;b=[x,y,z]}}if(b){dm[b[2]]+=st.dps*.45*st.pt.dron/100;ev('dron',{x:b[0],y:b[1]});if(dm[b[2]]>=thp(b[2]))brk(b[0],b[1],1)}}}
    if((W.cT=(W.cT||0)+dt)>2){W.cT=0;W.E=W.E.filter(e=>!e.gone||e.k==='stat')}};
  const g0=[W.st.chest,W.st.brsh];W.save=()=>{sv.gq=sv.gq||{};for(let i=0;i<=P.mx;i++)sv.gq[i]=sv.gq[i]||g0;sv.dug=b64.e(dug);sv.stn=W.stn;return sv};
  /* 這一層挖掉多少 */
  W.done=i=>{let a=0;for(let y=i*LH;y<(i+1)*LH;y++)for(let x=1;x<WD-1;x++){const k=ix(x,y);if(dug[k>>3]>>(k&7)&1)a++}return a/(LH*(WD-2))};
  return W}
/* 地牛翻身：第 i 層整層重長（礦、寶箱、房間都換新；守門的不會回來） */
const regrow=(sv,i)=>{sv.sl=sv.sl||{};sv.sl[i]=(sv.sl[i]|0)+1;if(sv.tk)delete sv.tk[i];if(sv.gq)delete sv.gq[i];if(sv.dug){const d=b64.d(sv.dug);for(let k=i*LH*WD;k<(i+1)*LH*WD;k++)d[k>>3]&=~(1<<(k&7));sv.dug=b64.e(d)}};
return{mech,regrow,make,stats,star,slots,cost,upMax,theme,pln,valOf,hardOf,vn,rn,H,HM}})();
