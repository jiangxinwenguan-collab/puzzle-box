/* 自動玩家：node tools/junk3d/sim.js 小時數 [quiet] [存檔輸出路徑]。改數值後跑 12 小時，看第一次回爐的時間和每次多走幾站 */
const fs=require('fs'),A=__dirname+'/../../app/';
(0,eval)(fs.readFileSync(A+'26zj0-junk-data.js','utf8').replace('const JKD','globalThis.JKD')+'\n'+fs.readFileSync(A+'26zj0b-junk-more.js','utf8').replace('const JKM','globalThis.JKM')+'\n'+fs.readFileSync(A+'26zj1-junk-core.js','utf8').replace('const JKC','globalThis.JKC'));
const C=JKC,D=JKD;
const MAXT=+(process.argv[2]||10)*3600,quiet=process.argv[3];
const S=C.base();let W=C.make(S,{auto:1}),T=0,last=0,stall=0,runT=0,log=[];
const treeP=['pow','tou','pow','pow','gold','exp','keep','start','mf','uni','cd','ult','slot5','tal'];
function manage(){ // 每 30 秒整理一次
  C.best(S);let g=1;while(g){g=0;let b=-1,c=1e99;for(const s of[0,2,0,3,1,4,5]){const q=C.slC(S.sl[s])*(s===0?.8:s===2?.9:1);if(q<c){c=q;b=s}}if(C.slC(S.sl[b])<=S.c*.9){S.c-=C.slC(S.sl[b]);S.sl[b]++;g=1}}
  for(let h=0;h<8;h++)for(let t=0;t<3;t++)if(S.ta[h][t]<0)S.ta[h][t]=Math.random()*3|0;
  // 隊伍滿
  const own=S.hs.map((x,i)=>x?i:-1).filter(i=>i>=0);while(S.tm.length<Math.min(own.length,C.slots(S))){const f=own.find(i=>!S.tm.includes(i));S.tm.push(f)}
  if(S.p>C.mkC(S)*3&&S.bag.length<60){S.p-=C.mkC(S);C.take(S,C.roll(S,S.best+1,{lk:1}))}W.sync()}
function bosses(){while(S.tk>0){let b=-1;for(let i=0;i<10;i++){const L=i*3+6+S.bx[i]*11;if(L<=S.best+4&&(b<0||L<b.L))b={i,L}}if(b<0)return;S.tk--;const B=C.make(S,{auto:1,bx:{i:b.i,t:S.bx[b.i]}});while(!B.over)B.step(.1);if(B.over>0)C.bxWin(S,b.i,S.bx[b.i]);else{W.bl=(W.bl|0)+1;return}}}
const log2=[],rbT=[];let nextM=0;
while(T<MAXT){W.step(.1);W.ev.length=0;T+=.1;runT+=.1;if(T>nextM){nextM=T+30;manage();if((nextM|0)%5===0)bosses();}
  if(S.best>last){last=S.best;stall=0;if(S.best%10===0)log.push(`r${S.rb} s${S.best} ${(T/60).toFixed(1)}m run${(runT/60).toFixed(1)} lv${S.lv} sl${S.sl[0]}/${S.sl[2]} uni${Object.keys(S.fu).length}`)}else stall+=.1;
  if(stall>600&&C.feOf(S.best)>=Math.max(3,S.feT*.12)||stall>1800&&S.best>=20){const g=C.feOf(S.best);const all=[...S.bag,...S.eq.flat().filter(Boolean)].sort((a,b)=>b.r*20+b.l-(a.r*20+a.l));const b0=S.best;const r=C.recipes(S)[0];C.rebirth(S,all.slice(0,2+2*C.tl(S,'keep')),0);rbT.push(`#${S.rb} ${(T/3600).toFixed(2)}h run${(runT/60).toFixed(0)}m best${b0} +${g}fe`);runT=0;last=S.best;stall=0;if(S.rb>=7)S.al=S.al.map(()=>Math.random()*2|0);{const N=C.make(S,{auto:1,nt:1});let g=0;while(!N.over&&g++<2e5){if(N.ph==='pick')N.take(N.pk[0]);N.step(.1)}if(S.rb>1)log2.push(N.nw)}
    let g2=1;while(g2){g2=0;const k=treeP.filter(k=>!C.trMx(S,k)).sort((a,b)=>C.trC(S,a)/(a==='pow'?2.2:a==='tou'?1.7:a==='start'?1.5:1)-C.trC(S,b)/(b==='pow'?2.2:b==='tou'?1.7:b==='start'?1.5:1))[0];if(C.trC(S,k)<=S.fe){S.fe-=C.trC(S,k);S.tr[k]=(S.tr[k]|0)+1;g2=1}}W=C.make(S,{auto:1});nextM=T+5}}
if(process.argv[4])fs.writeFileSync(process.argv[4],JSON.stringify(S));if(!quiet)console.log(log.join('\n'));console.log(rbT.join('\n'));console.log('加班波數',log2.join(' '));console.log('end',JSON.stringify({best:S.best,top:S.top,rb:S.rb,lv:S.lv,tr:S.tr,bx:S.bx,uni:Object.keys(S.fu).length,bag:S.bag.length,p:S.p,tk:S.tk,ct:S.ct,rt:S.rt}));
