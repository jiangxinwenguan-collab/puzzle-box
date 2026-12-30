/* ===== 動漫立體人偶（五之二之三）：讓動作自然 =====
   兩件事：
   一、站、備戰、走、跑補上人體該有的動法：重心換腳、骨盆和肩膀反方向扭、手臂跟著擺、前臂慢半拍。
   二、AV3_.moves.flow()：播放動作的人（遊戲、模擬頁）每格呼叫 step。換動作時從當下的姿勢和速度接過去、
       身體先到手後到、收招有餘勁、腳移動時會抬起來踏、起步往前傾、停步往後頓一下再站穩。
   原本的動作留在 job.old，模擬頁拿來做前後對照。 */
(()=>{
const A=window.AV3_,{ss,V}=A,mv=A.moves,J=mv.job,PR=mv.pro,nz=V.nz,D=Math.PI/180,PI2=Math.PI*2,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),cs=t=>Math.cos(PI2*t),sn=t=>Math.sin(PI2*t);
const JOBS=['sword','mage','guard','blade','star','weave','bow','trapb','dusk','bell','fist','gear','turret','forge'];J.old={};
const nudge=(P,s,du,df)=>{const a=P.ar[s];P.ar[s]={u:nz(V.add(a.u,du)),f:nz(V.add(a.f,df)),c:a.c}};
/* 走跑：k 的欄位＝骨盆扭、骨盆傾、左右移、胸口再扭、空手擺幅、武器手擺幅。左腳在 t＝.5 時踏到最前面 */
function stride(P,t,k){const K=P.K=P.K.slice(),c=cs(t-.5),c2=cs(t-.55),s=cs(t-.72);K[5]-=k.hy*D*c;K[4]+=k.hr*D*s;K[0]+=k.hx*s;K[8]+=k.cy*D*cs(t-.52);K[7]-=k.hr*.7*D*s;K[11]-=k.cy*.5*D*c;K[10]+=k.hr*.35*D*s;
 nudge(P,'R',[0,.04*Math.abs(c)*k.r,.34*c*k.r],[.16*Math.max(0,c2)*k.r,.30*c2*k.r,.20*c2*k.r]);nudge(P,'L',[0,0,-.30*c*k.l],[0,-.16*c2*k.l,-.30*c2*k.l]);if(P.sd)P.sd=nz(V.add(P.sd,[0,-.10*c2*k.l,-.22*c2*k.l]));return P}
/* 走跑的手已經在 29zy5c 的 swing 擺好，這裡只有扛杖、托書那種固定姿勢的手才再加一點擺動 */const O0={r:0,l:0},WK={sword:O0,mage:{r:.3,l:.12},guard:{r:.10,l:0},blade:{r:0,l:.12},star:{r:.25,l:.10},weave:{r:0,l:.2}},JK={sword:O0,mage:{r:.3,l:.2},guard:{r:.16,l:0},blade:{r:0,l:.14},star:{r:.4,l:.15},weave:{r:0,l:.25}};
/* 站著：重心在兩腳之間慢慢換，換到哪邊那邊的胯就高一點，肩膀往反方向補回來，頭最後才跟上 */
function stand(P,t,m){const K=P.K=P.K.slice(),w=u=>.40*Math.tanh(2.1*sn(u))/.97,/* 站姿本來就把重心放在一隻腳上：這裡只在「全放上去」和「放掉大半」之間慢慢來回，不會盪到另一邊 */s=w(t),h=w(t-.05),a=sn(t-.13);K[0]+=.115*m*s;K[1]-=.03*m*s*s;K[4]+=5*m*D*s;K[5]+=5*m*D*s;K[7]-=4*m*D*h;K[8]-=4*m*D*h;K[10]+=2.2*m*D*w(t-.10);K[11]+=(5.5*sn(t-.20)+2*sn(2*t+.1))*m*D;K[9]+=1.6*m*D*sn(2*t-.1);
 nudge(P,'L',[-.035*m*h,0,.030*m*a],[-.03*m*h,.02*m*a,.045*m*w(t-.09)]);nudge(P,'R',[.035*m*h,0,-.030*m*a],[.03*m*h,.02*m*a,-.045*m*w(t-.09)]);return P}
/* 備戰：前後墊步似的晃，膝蓋一直有彈性 */
function ready(P,t){const K=P.K=P.K.slice(),s=sn(t),q=sn(2*t-.1);K[2]+=.030*s;K[0]+=.022*sn(t+.25);K[1]-=.014*(1-q)*.5;K[5]+=2.6*D*sn(t+.2);K[8]-=2.4*D*sn(t+.12);K[7]+=1.2*D*sn(t+.25);K[3]+=1.0*D*s;nudge(P,'L',[0,.03*q,.03*s],[0,.045*sn(2*t-.16),0]);nudge(P,'R',[0,.03*q,-.02*s],[0,.045*sn(2*t-.2),0]);if(P.sd)P.sd=nz(V.add(P.sd,[.03*sn(t-.1),.04*sn(2*t-.22),0]));return P}
for(const j of JOBS){const o=J[j],old=J.old[j]=Object.assign({},o,{T:Object.assign({},o.T)}),heavy=j==='mage'||j==='star';
 o.idle=(t,hd)=>stand(old.idle(2*t%1,hd),t,heavy?.72:1);o.guard=(t,hd)=>ready(old.guard(t,hd),t);
 o.walk=(t,hd)=>stride(old.walk(t,hd),t,Object.assign({hy:5.5,hr:2,hx:.022,cy:5},WK[j]||O0));o.jog=(t,hd)=>stride(old.jog(t,hd),t,Object.assign({hy:8,hr:3.2,hx:.018,cy:9},JK[j]||O0));
 o.T.idle=old.T.idle*2}
/* ---------- 播放器 ---------- */
const NK=45,N=NK+18,ANG=new Set([3,4,5,6,7,8,9,10,11,15,16,23,24]);
const pack=P=>{const X=new Float64Array(N);for(let i=0;i<NK;i++)X[i]=P.K[i]||0;let o=NK;for(const s of['L','R']){const a=P.ar[s];for(let k=0;k<3;k++){X[o+k]=a.u[k];X[o+3+k]=a.f[k]}X[o+6]=a.c||0;o+=7}for(let k=0;k<3;k++)X[o+k]=(P.sd||[0,-.6,.8])[k];X[o+3]=P.two||0;return X};
const unpack=(P,X)=>{const Q=Object.assign({},P);Q.K=Array.from(X.subarray(0,NK));const v=o=>nz([X[o],X[o+1],X[o+2]]);Q.ar={L:{u:v(45),f:v(48),c:X[51]},R:{u:v(52),f:v(55),c:X[58]}};if(P.sd)Q.sd=v(59);Q.two=cl(X[62]);Q.dy=-Q.K[1]*80;Q.tw=Q.K[8]/D;return Q};
/* 餘勁：每一段身體跟上目標的快慢。[頻率, 阻尼, 起手反應]，越末端越慢、越會盪一下 */
const CHN=[[[1],7,.62,1],[[3,6],7.5,.70,1.1],[[5,8],7,.66,1.15],[[4,7],5,.60,1],[[9,10,11],4,.70,.8],[[45,46,47],10,.74,1],[[48,49,50],9.5,.68,1],[[52,53,54],5.6,.62,1],[[55,56,57],4.6,.56,.9],[[59,60,61],11,.68,1]];
const SPR=[];for(const[ix,f,z,r]of CHN)for(const i of ix)SPR.push([i,z/(Math.PI*f),1/(PI2*f)**2,r*z/(PI2*f)]);
const GAIT=n=>n==='walk'||n==='jog'||n==='rush'||n==='ride'||/r$/.test(n),LOCK=n=>n==='roll'||n==='down'||n==='spin';
function flow(){let X0=null,out=null,vel=null,off=null,ov=null,tt=9,TI=.2,nm='',brk=0,brT=9,brA=0,brS=1,pvT=9,pvS=1,lag=[0,0],y=null,yd=null,lift=[0,0],vv=0,ac=0,ln=0,lv=0,tn=0,sn=null,wb=0,stp=0;
 function step(dt,n,P,c={}){dt=cl(dt,.001,.05);const X=pack(P);
  if(!out){out=X.slice();vel=new Float64Array(N);y=X.slice();yd=new Float64Array(N);X0=X.slice()}
  /* 換動作：把「現在的姿勢」和「新動作」的差距記下來，再讓差距帶著原本的速度慢慢消失 */
  if(n!==nm){const was=nm;nm=n;off=new Float64Array(N);ov=vel.slice();for(let i=0;i<N;i++){let d=out[i]-X[i];if(ANG.has(i))d-=PI2*Math.round(d/PI2);off[i]=d;ov[i]=cl(ov[i],-9,9)}tt=0;TI=n==='hit'?.10:n==='roll'||n==='cnt'?.13:/^at/.test(n)?.09:/^(s\d|sf|bl|act)/.test(n)?.16:GAIT(n)?(GAIT(was)?.30:.26):.40;
   /* 停下來：先放在空中的那隻腳，另一隻晚一點收回來 */lag=[0,0];if(!GAIT(n)&&GAIT(was)&&TI>.3)lag[out[13]>out[21]?1:0]=.13;for(let i=12;i<28;i++)ov[i]*=.3;/* 跑步擺到後面的手，停下來時早一點收回身側 */stp=!GAIT(n)&&GAIT(was);if(stp)for(let i=52;i<58;i++)ov[i]=Math.max(0,ov[i])}
  tt+=dt;const Y=X.slice(),w=5.2/TI;if(tt<TI*2.2+.15)for(let i=0;i<N;i++){const u=Math.max(0,tt-(i>=12&&i<20?lag[0]:i>=20&&i<28?lag[1]:0)),g=stp&&i>=52&&i<58?w*2.1:w,e=Math.exp(-g*u);Y[i]+=(off[i]+(ov[i]+g*off[i])*u)*e}
  /* 餘勁 */const Z=Y.slice(),free=(LOCK(n)?0:GAIT(n)?.55:1)*(P.mc?.35:1);for(const[i,k1,k2,k3]of SPR){let x=Y[i];if(ANG.has(i)){const q=PI2*Math.round((y[i]-x)/PI2);if(q){y[i]-=q}}const xd=(x-X0[i])/dt,j=Math.abs(xd)>60?0:xd;if(!free){y[i]=x;yd[i]=cl(j,-12,12);continue}const h=dt/3,K2=Math.max(k2,h*h/2+h*k1/2,h*k1);for(let q=0;q<3;q++){y[i]+=h*yd[i];yd[i]+=h*(x+k3*j-y[i]-k1*yd[i])/K2}Z[i]=x+(y[i]-x)*free}X0=Y.slice();
  /* 腳在地上換位置時抬起來踏，不要用滑的 */if(!GAIT(n)&&!LOCK(n)&&!c.noStep)for(const[q,o]of[[0,12],[1,20]]){const s=Math.hypot(Z[o]-out[o],Z[o+2]-out[o+2])/dt,g=Z[o+1]<.10&&!(/^at/.test(n)&&Z[o+2]<out[o+2])/* 出招時往後推的那隻腳踩著地，只抬往前跨的 */?cl((s-.12)*.075,0,.13):0;lift[q]+=(g-lift[q])*(1-Math.exp(-dt*(g>lift[q]?34:16)));/* 腳先離地才往前移，不在地上拖 */if(/^at/.test(n)&&Z[o+2]>=out[o+2]){const k=cl((Z[o+1]+lift[q])/.045,.12,1);Z[o]=out[o]+(Z[o]-out[o])*k;Z[o+2]=out[o+2]+(Z[o+2]-out[o+2])*k}Z[o+1]+=lift[q];Z[o+3]+=lift[q]*2.2}else lift=[0,0];
  /* 起步往前傾、停步往後頓、轉彎往內側倒 */const v=c.v||0,a=(v-vv)/dt;vv=v;ac+=(cl(a,-26,26)-ac)*(1-Math.exp(-dt*14));const T=cl(ac*.85,-9,15);lv+=((T-ln)*170-lv*11)*dt;ln+=lv*dt;tn+=(cl((c.turn||0)*Math.min(1,v/2.2)*2.6,-9,9)-tn)*(1-Math.exp(-dt*7));/* 從跑到停：前腳伸出去撐住、身體往後坐一下，再彈回來站好。急轉彎也一樣先撐一步 */if(GAIT(n))brk=v>2?Math.min(1,(v-1.6)/3.2):0;else if(brk>0&&!LOCK(n)&&!/^(at|s\d|sf)/.test(n)){brT=0;brA=brk;brS=out[14]>out[22]?1:-1;brk=0}else brk=0;brT+=dt;
  const pv=Math.abs(c.pivot||0);if(pv>1.7&&v>2&&pvT>.45){pvT=0;pvS=c.pivot>0?-1:1}pvT+=dt;
  if(!LOCK(n)&&!/^(at|s\d|sf)/.test(n)){const B=(t,a,b)=>t<a?ss(0,a,t):1-ss(a,b,t),e=brA*B(brT,.07,.42),e2=GAIT(n)?.8*B(pvT,.06,.24):0,b=e*(1-.0*e2),r=brA*Math.sin(Math.PI*cl((brT-.30)/.30))*.35;
   if(b>.002){const f=brS>0?12:20,h=32-f;Z[f+2]+=.34*b;Z[f+3]-=.30*b*(1-ss(.10,.22,brT));Z[h+2]-=.10*b;Z[h+3]+=.35*b;Z[h+1]+=.05*b;Z[1]-=.10*b;Z[2]-=.09*b;Z[6]-=15*D*b;Z[3]-=5*D*b;Z[9]+=9*D*b;Z[45]+=.14*b;Z[52]+=.18*b;Z[47]+=.30*b;Z[54]+=.42*b;Z[49]+=.10*b;Z[56]+=.18*b}
   if(r>.002)Z[6]+=6*D*r;
   if(e2>.002){Z[1]-=.075*e2;Z[7]+=pvS*13*D*e2;Z[4]+=pvS*6*D*e2;Z[0]+=pvS*.05*e2;Z[6]+=5*D*e2;Z[52]+=.25*e2;Z[45]+=.20*e2}}
  if(!LOCK(n)){Z[6]+=ln*D;Z[3]+=ln*.45*D;Z[2]+=ln*.0035;Z[1]-=Math.abs(ln)*.0045;Z[9]-=ln*.5*D;Z[7]-=tn*D;Z[4]-=tn*.4*D}
  for(let i=0;i<N;i++){let d=Z[i]-out[i];if(ANG.has(i))d-=PI2*Math.round(d/PI2);vel[i]=d/dt}out=Z;const Q=unpack(P,Z);/* 手掌朝向和手腕也慢慢轉，換動作才不會一格翻面 */const k=1-Math.exp(-dt*17);if(P.sn){sn=sn?nz(V.add(V.mix(sn,P.sn,k),[0,0,1e-4])):P.sn;Q.sn=sn}else sn=null;wb+=((P.wb||0)-wb)*k;Q.wb=wb;return Q}
 return{step,cut(){out=null;nm='';lift=[0,0];ln=lv=ac=tn=wb=0;sn=null}}}
mv.flow=flow;
})();
