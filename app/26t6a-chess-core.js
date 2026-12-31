/* ===== 棋類規則與電腦棋力 CHS：象棋 XQ、五子棋 GO（暗棋用 26m 的 DCK）=====
   純計算、不碰畫面。棋碼＝色*8+級：1 兵 2 炮 3 馬 4 車 5 相 6 仕 7 帥，色 0 紅（下方先走）1 黑。 */
const CHS=(()=>{
const T0=()=>performance.now();
/* ---------- 象棋：90 格，y*9+x，y=0 是黑方底線 ---------- */
const XQ=(()=>{
const init=()=>{const b=Array(90).fill(0);[4,3,5,6,7,6,5,3,4].forEach((k,x)=>{b[x]=8+k;b[81+x]=k});b[19]=b[25]=10;b[64]=b[70]=2;for(let x=0;x<9;x+=2){b[27+x]=9;b[54+x]=1}return b};
const inPal=(x,y,c)=>x>2&&x<6&&y>=0&&y<10&&(c?y<3:y>6),D4=[[1,0],[-1,0],[0,1],[0,-1]],X4=[[1,1],[1,-1],[-1,1],[-1,-1]];
/* 每格每種棋能走到哪裡先算好：馬和相附帶「腳」的位置 */
const HS=[],EL=[[],[]],AD=[[],[]],KG=[[],[]],PW=[[],[]],RAY=[],HA=[];
for(let i=0;i<90;i++){const x=i%9,y=i/9|0,ok=(a,d)=>a>=0&&d>=0&&a<9&&d<10;
  HS[i]=[];HA[i]=[];for(const[dx,dy]of D4)for(const s of[-1,1]){const a=x+dx*2+(dx?0:s),d=y+dy*2+(dy?0:s);if(ok(a,d))HS[i].push([d*9+a,(y+dy)*9+x+dx]);}
  RAY[i]=D4.map(([dx,dy])=>{const l=[];let a=x+dx,d=y+dy;while(ok(a,d)){l.push(d*9+a);a+=dx;d+=dy}return l});
  for(let c=0;c<2;c++){EL[c][i]=[];AD[c][i]=[];KG[c][i]=[];PW[c][i]=[];
    for(const[dx,dy]of X4){const a=x+dx*2,d=y+dy*2;if(ok(a,d)&&(c?d<5:d>4))EL[c][i].push([d*9+a,(y+dy)*9+x+dx]);if(inPal(x+dx,y+dy,c))AD[c][i].push((y+dy)*9+x+dx)}
    for(const[dx,dy]of D4)if(inPal(x+dx,y+dy,c))KG[c][i].push((y+dy)*9+x+dx);
    const f=c?1:-1;if(ok(x,y+f))PW[c][i].push((y+f)*9+x);if(c?y>4:y<5)for(const s of[-1,1])if(ok(x+s,y))PW[c][i].push(y*9+x+s)}}
for(let i=0;i<90;i++)for(const[t,leg]of HS[i])HA[t].push([i,leg]);
/* 列出走法：一步＝from*100+to */
const gen=(b,c,cap,o)=>{o=o||[];const add=(i,j)=>{const z=b[j];if(z?(z>>3)!==c:!cap)o.push(i*100+j)};
  for(let i=0;i<90;i++){const q=b[i];if(!q||(q>>3)!==c)continue;const k=q&7;
    if(k===4){for(const r of RAY[i])for(const j of r){const z=b[j];if(!z){if(!cap)o.push(i*100+j)}else{if((z>>3)!==c)o.push(i*100+j);break}}}
    else if(k===2){for(const r of RAY[i]){let n=0;for(const j of r){const z=b[j];if(!n){if(z)n=1;else if(!cap)o.push(i*100+j)}else if(z){if((z>>3)!==c)o.push(i*100+j);break}}}}
    else if(k===3){for(const[j,l]of HS[i])if(!b[l])add(i,j)}else if(k===5){for(const[j,l]of EL[c][i])if(!b[l])add(i,j)}
    else if(k===6){for(const j of AD[c][i])add(i,j)}else if(k===7){for(const j of KG[c][i])add(i,j)}else for(const j of PW[c][i])add(i,j)}return o};
const king=(b,c)=>b.indexOf(c*8+7);
/* 將帥有沒有被攻擊（包含兩個將帥直接照面） */
const chk=(b,c,k=king(b,c))=>{if(k<0)return true;const e=(1-c)*8;for(let d=0;d<4;d++){let n=0;for(const j of RAY[k][d]){const z=b[j];if(!z)continue;if(!n){if(z===e+4||z===e+7&&d>1)return true;n=1}else{if(z===e+2)return true;break}}}
  for(const[i,l]of HA[k])if(b[i]===e+3&&!b[l])return true;
  const x=k%9,p=e+1;if(x&&b[k-1]===p||x<8&&b[k+1]===p)return true;const f=c?k+9:k-9;return f>=0&&f<90&&b[f]===p};
const legal=(b,c)=>gen(b,c).filter(m=>{const f=m/100|0,t=m%100,z=b[t];b[t]=b[f];b[f]=0;const r=!chk(b,c);b[f]=b[t];b[t]=z;return r});
/* 棋力：子力＋位置 */
const VAL=[0,100,450,410,920,200,205,20000];
const PS=[];for(let q=0;q<16;q++){PS[q]=new Int32Array(90);const k=q&7,c=q>>3;if(!k)continue;for(let i=0;i<90;i++){const x=i%9,y=c?9-(i/9|0):i/9|0,cx=4-Math.abs(x-4);let v=VAL[k];
  if(k===1)v+=y<5?70+cx*12+(y===0?-90:y<4&&y>0?26:0):x===4?16:y===5?14:0;
  if(k===2)v+=(x===4?26:0)+(y===7?8:0)+(y<2?14:0)+cx*2;
  if(k===3)v+=cx*7+(y<7?22:0)+(y>1&&y<5?16:0)-(y===9?20:0)-(x===4&&y===8?40:0);
  if(k===4)v+=cx*3+(y<6?14:0)-(y===9&&(x===0||x===8)?26:0)+(y<3?8:0);
  if(k>4&&k<7)v+=x===4?12:0;if(k===7)v+=(y===9?14:y===8?-10:-30)+(x===4?6:0);PS[q][i]=v}}
const ev=(b,c)=>{let s=0;for(let i=0;i<90;i++){const q=b[i];if(q)s+=q>>3?-PS[q][i]:PS[q][i]}return c?-s:s};
const Z=new Int32Array(16*90),Z2=new Int32Array(16*90);{let h=88172645;const r=()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return h|0};for(let i=0;i<1440;i++){Z[i]=r();Z2[i]=r()}}
let tt=null,nodes=0,stop=0,out=false,hist=null,kill=[];const TN=1<<17;
const M=30000;
function qs(b,c,al,be,s,ply){if((++nodes&511)===0&&T0()>stop)out=true;if(out)return s;if(s>=be)return s;if(s>al)al=s;let best=s;if(ply>40)return s;
  const ms=gen(b,c,1);for(let i=0;i<ms.length;i++){const m=ms[i];ms[i]=(PS[b[m%100]][45]*16-VAL[b[m/100|0]&7])*1e4+m}
  ms.sort((x,y)=>y-x);for(const e of ms){const m=((e%1e4)+1e4)%1e4,f=m/100|0,t=m%100,z=b[t],a=b[f];if((z&7)===7)return M-ply;const g=PS[z][t];if(s+g+180<al)continue;
    b[t]=a;b[f]=0;const v=-qs(b,1-c,-be,-al,-(s+g+PS[a][t]-PS[a][f]),ply+1);b[f]=a;b[t]=z;if(out)return best;if(v>best){best=v;if(v>al)al=v;if(al>=be)break}}return best}
function ab(b,c,d,al,be,s,h1,h2,ply,nul){if((++nodes&511)===0&&T0()>stop)out=true;if(out)return 0;const ic=chk(b,c);if(ic)d++;if(d<=0)return qs(b,c,al,be,s,ply);
  const ix=((h1^(c?0x5bd1e995:0))&(TN-1))*4;let tm=0;if(tt[ix+1]===h2&&tt[ix]===h1+c){tm=tt[ix+2];const x=tt[ix+3],td=x&63,fl=x>>6&3;let v=(x>>8);if(td>=d&&Math.abs(v)<M-200){if(fl===0||fl===1&&v>=be||fl===2&&v<=al)return v}}
  if(!ic&&!nul&&d>=3&&s>=be-60&&ply){const v=-ab(b,1-c,d-3,-be,-be+1,-s,h1,h2,ply+1,1);if(out)return 0;if(v>=be&&v<M-200)return v}
  const ms=gen(b,c),kl=kill[ply]||0;for(let i=0;i<ms.length;i++){const m=ms[i],z=b[m%100];ms[i]=(m===tm?3e6:z?2e6+VAL[z&7]*10-(VAL[b[m/100|0]&7]/10|0):m===kl?1.9e6:Math.min(1.8e6,hist[c*9e3+m]))*1e4+m}
  ms.sort((x,y)=>y-x);let best=-M+ply,bm=0,a0=al,n=0;
  for(const e of ms){const m=e%1e4,f=m/100|0,t=m%100,z=b[t],a=b[f];if((z&7)===7)return M-ply;b[t]=a;b[f]=0;if(chk(b,c)){b[f]=a;b[t]=z;continue}n++;
    const s2=-(s+(z?PS[z][t]:0)+PS[a][t]-PS[a][f]),k1=h1^Z[a*90+f]^Z[a*90+t]^(z?Z[z*90+t]:0),k2=h2^Z2[a*90+f]^Z2[a*90+t]^(z?Z2[z*90+t]:0);let v;
    if(n>1){const r=n>6&&d>2&&!z&&!ic?1:0;v=-ab(b,1-c,d-1-r,-al-1,-al,s2,k1,k2,ply+1);if(!out&&v>al&&(r||v<be))v=-ab(b,1-c,d-1,-be,-al,s2,k1,k2,ply+1)}else v=-ab(b,1-c,d-1,-be,-al,s2,k1,k2,ply+1);
    b[f]=a;b[t]=z;if(out)return 0;if(v>best){best=v;bm=m;if(v>al)al=v;if(al>=be){if(!z){kill[ply]=m;hist[c*9e3+m]+=d*d}break}}}
  if(!n)return-M+ply;tt[ix]=h1+c;tt[ix+1]=h2;tt[ix+2]=bm;tt[ix+3]=(best<<8)|((best>=be?1:best<=a0?2:0)<<6)|Math.min(63,d);return best}
/* lv 0 輕鬆 1 普通 2 厲害；ms＝能走的步；pen(m)＝重複局面要扣的分 */
const think=(b0,c,ms,lv,pen,ms_)=>{if(!ms.length)return null;const b=b0.slice();tt=tt||new Int32Array(TN*4);tt.fill(0);hist=new Float64Array(18000);kill=[];nodes=0;out=false;stop=T0()+(ms_||[150,320,750][lv]);
  let h1=0,h2=0;for(let i=0;i<90;i++)if(b[i]){h1^=Z[b[i]*90+i];h2^=Z2[b[i]*90+i]}const s=ev(b,c),nz=[70,16,3][lv],mx=[1,3,30][lv];
  let L=ms.map(m=>({m,n:(Math.random()-.5)*2*nz-(pen?pen(m):0),v:0})),best=L[0];
  for(let d=1;d<=mx;d++){let al=-M;const R=[];for(const e of L){const f=e.m/100|0,t=e.m%100,z=b[t],a=b[f];b[t]=a;b[f]=0;const w=lv<2?-M:al-e.n-1;/* 雜訊直接加在每一步上，窗口跟著移 */const v=-ab(b,1-c,d-1,-M,-w,-(s+(z?PS[z][t]:0)+PS[a][t]-PS[a][f]),h1^Z[a*90+f]^Z[a*90+t]^(z?Z[z*90+t]:0),h2^Z2[a*90+f]^Z2[a*90+t]^(z?Z2[z*90+t]:0),1);b[f]=a;b[t]=z;if(out)break;const u=v+(Math.abs(v)>M-200?0:e.n);R.push({m:e.m,n:e.n,v:u});if(u>al)al=u}
    if(R.length){const dn=new Set(R.map(r=>r.m)),top=R.slice().sort((x,y)=>y.v-x.v)[0];if(!out||top.v>-M+200)best=top;L=[...R.sort((x,y)=>y.v-x.v),...L.filter(e=>!dn.has(e.m))]}if(out||Math.abs(best.v)>M-200)break}
  /* 輕鬆：偶爾漏看，不走最好的那一步 */
  if(lv===0&&L.length>2&&Math.random()<.3){const l=L.slice(0,5);best=l[Math.random()*l.length|0]}
  return{m:best.m,v:best.v,nodes}};
/* 只剩士象將：誰都贏不了 */
const dead=b=>!b.some(q=>(q&7)>0&&(q&7)<5);
return{init,gen,chk,legal,think,king,dead,ev,VAL}})();

/* ---------- 五子棋：15 路，0 空 1 黑 2 白 ---------- */
const GO=(()=>{const N=15,D=[[1,0],[0,1],[1,1],[1,-1]];
/* 每一格、每個方向上，包含它的所有五連窗 */
const WIN=[];for(let p=0;p<225;p++){const x=p%N,y=p/N|0;WIN[p]=D.map(([dx,dy])=>{const o=[];for(let s=-4;s<=0;s++){const w=[];for(let k=0;k<5;k++){const a=x+dx*(s+k),d=y+dy*(s+k);if(a<0||d<0||a>=N||d>=N)break;w.push(d*N+a)}if(w.length===5)o.push(w)}return o})}
const run=(b,p,c,d)=>{const[dx,dy]=D[d],x=p%N,y=p/N|0,l=[p];for(const s of[-1,1]){let a=x+dx*s,e=y+dy*s;while(a>=0&&e>=0&&a<N&&e<N&&b[e*N+a]===c){s<0?l.unshift(e*N+a):l.push(e*N+a);a+=dx*s;e+=dy*s}}return l};
/* 有沒有連成五：ex＝要剛好五顆才算（有禁手時的黑棋） */
const five=(b,p,c,ex)=>{for(let d=0;d<4;d++){const l=run(b,p,c,d);if(ex?l.length===5:l.length>=5)return l}return null};
/* 這一格下 c 之後的形狀分數（p 目前是空的） */
const SF=1e6,S4=1e5;
const sc=(b,p,c)=>{let t=0,f4=0,o3=0;for(let d=0;d<4;d++){let n4=-1,o4=0,c4=0,n3=0,n2=0,n1=0;for(const w of WIN[p][d]){let n=1,e=-1,bad=0;for(const q of w){if(q===p)continue;const z=b[q];if(z===c)n++;else if(z){bad=1;break}else e=q}if(bad)continue;if(n===5)return SF;if(n===4){c4++;if(n4>=0&&n4!==e)o4=1;n4=e}else if(n===3)n3++;else if(n===2)n2++;else n1++}
    if(o4)t+=S4;else if(c4){f4++;t+=3000}else if(n3>1){o3++;t+=2600}else if(n3)t+=320;else if(n2>2)t+=260;else t+=n2*45;t+=n1*4}
  if(f4>1||f4&&o3)t+=5e4;else if(o3>1)t+=2e4;return t};
/* 黑棋禁手：長連、四四、三三；剛好連成五時不算禁手 */
const ban=(b,p,dep=0)=>{if(b[p]||sc(b,p,1)<5000)return'';/* 湊不到兩個活三或四就不用細算 */b[p]=1;let r='';const F=five(b,p,1,true);if(!F){let long=0,n4=0,n3=0;for(let d=0;d<4;d++){if(run(b,p,1,d).length>5){long=1;break}
      const es=[],[dx,dy]=D[d],x=p%N,y=p/N|0;for(let s=-4;s<5;s++){const a=x+dx*s,e=y+dy*s;if(!s||a<0||e<0||a>=N||e>=N)continue;const q=e*N+a;if(b[q])continue;b[q]=1;const l=run(b,q,1,d);if(l.length===5&&l.includes(p))es.push([q,l]);b[q]=0}
      /* 活四兩端是同一個四；一條線上兩個不同的四算兩個 */
      const k=new Set(es.map(([q,l])=>l.filter(z=>z!==q).join()));n4+=k.size;
      if(!k.size){let o=0;for(let s=-4;s<5&&!o;s++){const a=x+dx*s,e=y+dy*s;if(!s||a<0||e<0||a>=N||e>=N)continue;const q=e*N+a;if(b[q])continue;b[q]=1;const l=run(b,q,1,d);if(l.length===4&&l.includes(p)){const f=l[0],g=l[3],A=f%N-dx,B=(f/N|0)-dy,C=g%N+dx,E=(g/N|0)+dy;const op=(a,e)=>{if(a<0||e<0||a>=N||e>=N||b[e*N+a])return false;b[e*N+a]=1;const z=run(b,e*N+a,1,d).length===5;b[e*N+a]=0;return z};if(op(A,B)&&op(C,E))o=1}b[q]=0;if(o&&dep<2&&ban(b,q,dep+1))o=0}n3+=o}}
    r=long?'長連':n4>1?'四四':n3>1?'三三':''}b[p]=0;return r};
const near=b=>{const s=new Set();let any=0;for(let i=0;i<225;i++)if(b[i]){any=1;const x=i%N,y=i/N|0;for(let d=-2;d<3;d++)for(let a=-2;a<3;a++){const X=x+a,Y=y+d;if(X>=0&&Y>=0&&X<N&&Y<N&&!b[Y*N+X])s.add(Y*N+X)}}return any?[...s]:[112]};
let stop=0,out=0,nn=0,fb=0;
/* 候選點：自己和對手在這格的分數；必須應的先挑出來 */
const cand=(b,c,k)=>{const o=[];let A=0,E=0;for(const p of near(b)){const a=sc(b,p,c),d=sc(b,p,3-c);if(a>A)A=a;if(d>E)E=d;o.push([p,a,d])}let l=o;
  if(A>=SF)l=o.filter(q=>q[1]>=SF);else if(E>=SF)l=o.filter(q=>q[2]>=SF);else if(A>=S4)l=o.filter(q=>q[1]>=S4);else if(E>=S4)l=o.filter(q=>q[2]>=3000||q[1]>=3000);
  l.sort((x,y)=>y[1]*1.1+y[2]-x[1]*1.1-x[2]);return{l:l.slice(0,k),A,E,n:o}};
const ab=(b,c,d,al,be,ply)=>{if((++nn&15)===0&&T0()>stop)out=1;if(out)return 0;const K=cand(b,c,ply<2?10:7);if(!K.l.length)return 0;if(K.A>=SF)return SF-ply;if(K.E<SF&&K.A>=S4)return SF-ply-2;if(d<=0){if(K.E>=SF)return-K.E/20+K.A;return K.A-K.E*.45}
  let best=-SF*2;for(const[p]of K.l){if(fb&&c===1&&ban(b,p))continue;b[p]=c;const v=-ab(b,3-c,d-1,-be,-al,ply+1);b[p]=0;if(out)return 0;if(v>best)best=v;if(v>al)al=v;if(al>=be)break}return best===-SF*2?-SF+ply:best};
/* 連續衝四取勝：一路逼對手擋，看能不能連成五 */
const vcf=(b,c,d)=>{if((++nn&15)===0&&T0()>stop)out=1;if(out||d<=0)return 0;const o=near(b);for(const p of o)if(sc(b,p,c)>=SF)return p+1;for(const p of o)if(sc(b,p,3-c)>=SF){/* 對手有四，只能擋，擋的同時要成四 */const a=sc(b,p,c);if(a<3000)return 0;return tryv(b,p,c,d)?p+1:0}
  const l=[];for(const p of o){const a=sc(b,p,c);if(a>=S4&&!(fb&&c===1&&ban(b,p)))return p+1;if(a>=3000)l.push([a,p])}l.sort((x,y)=>y[0]-x[0]);for(const[,p]of l)if(tryv(b,p,c,d))return p+1;return 0};
const tryv=(b,p,c,d)=>{if(fb&&c===1&&ban(b,p))return 0;b[p]=c;const w=[];for(const e of near(b))if(sc(b,e,c)>=SF)w.push(e);let r=0;if(w.length>1&&!near(b).some(e=>sc(b,e,3-c)>=SF))r=1;else if(w.length===1){const q=w[0];b[q]=3-c;if(!five(b,q,3-c))r=vcf(b,c,d-1)?1:0;b[q]=0}b[p]=0;return r};
const think=(b0,c,lv,forbid,ms)=>{const b=b0.slice();fb=forbid;out=0;nn=0;stop=T0()+(ms||[60,220,750][lv]);if(!b.some(Boolean))return 112;
  if(b.filter(Boolean).length===1){const i=b.findIndex(Boolean),x=clamp15(i%N),y=clamp15(i/N|0);const a=[[1,1],[1,0],[0,1],[-1,1],[1,-1],[-1,-1]].map(([p,q])=>(y+q)*N+x+p).filter(p=>!b[p]);return a[Math.random()*a.length|0]}
  let K=cand(b,c,lv===2?14:10);let l=K.l.filter(([p])=>!(fb&&c===1&&ban(b,p)));if(!l.length)l=K.n.filter(([p])=>!(fb&&c===1&&ban(b,p)));if(!l.length){for(let p=0;p<225;p++)if(!b[p]&&!(fb&&c===1&&ban(b,p)))return p;return-1}
  if(K.A>=SF)return l[0][0];if(lv===0){if(K.E>=SF&&Math.random()<.9)return l[0][0];const z=K.n.filter(([p])=>!(fb&&c===1&&ban(b,p))).map(([p,a,d])=>[p,(Math.min(a,3000)*.8+Math.min(d,Math.random()<.65?9e4:300))*(.35+Math.random()*.65)]).sort((x,y)=>y[1]-x[1]);return z[0][0]}
  if(l.length===1)return l[0][0];if(lv===2){stop=T0()+250;const w=vcf(b,c,9);if(w)return w-1;out=0;stop=T0()+550}
  let best=l[0][0];for(let d=1;d<=(lv===2?8:2);d+=1){let al=-SF*2,bp=-1;const S=[];for(const e of l){const p=e[0];b[p]=c;const v=-ab(b,3-c,d,-SF*2,-al+(lv===1?400:4),1)+(lv===1?Math.random()*350:Math.random()*3);b[p]=0;if(out)break;S.push([v,e]);if(v>al){al=v;bp=p}}if(bp>=0&&(!out||S.length>1))best=bp;if(out||al>SF-50)break;S.sort((x,y)=>y[0]-x[0]);l=S.map(q=>q[1]);if(al<-SF+50)break}return best};
const clamp15=v=>Math.max(1,Math.min(13,v));
return{five,ban,think,sc,near}})();
return{XQ,GO}})();
window.CHS=CHS;
