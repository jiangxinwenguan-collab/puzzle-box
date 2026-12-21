/* ===== v96 紙娃娃新畫風：組圖層、轉身投影、賽璐璐陰影、外框 ===== */
(()=>{
const A=window.AVART_;const{K,PW,PH,CX,sd}=A;
const mk=()=>{const c=document.createElement('canvas');c.width=PW;c.height=PH;const x=c.getContext('2d');x.scale(K,K);return{c,x}};
/* ---------- 頭部圖層 ---------- */
function earLayer(a,T,V,s){const sk=T.sk,[tw,cw]=A.FSP[a.fs]||A.FSP[0],ex=CX+s*(cw-.6),p=A.P();if(a.ea===1){p.moveTo(ex,92);p.quadraticCurveTo(ex+s*9,84,ex+s*7,86);p.quadraticCurveTo(ex+s*5,96,ex,102)}else{const r=a.ea===2?4.4:a.ea===3?2.4:3.3;p.ellipse(ex+s*r*.35,97.5,r*.75,r*1.25,0,0,7)}A.fill(p,sk,.9);if(!V)A.curve(ex+s*.6,95,ex+s*2.4,97,ex+s*.8,100,sd(sk,-.2),.6)}
function earSide(a,T){const sk=T.sk,p=A.P(),x=CX,y=97.5;
  if(a.ea===1){p.moveTo(x+1.5,92.5);p.quadraticCurveTo(x-6,84,x-7.5,85.5);p.quadraticCurveTo(x-4.5,97,x-1,103);p.quadraticCurveTo(x+2.2,101,x+1.5,92.5)}
  else{const r=a.ea===2?1.3:a.ea===3?.72:1;p.ellipse(x-.6*r,y,2.9*r,4.4*r,.18,0,7)}
  A.fill(p,sk,.9);const r=a.ea===2?1.3:a.ea===3?.72:1,d=sd(sk,-.22);A.curve(x-1.6*r,y-2.6*r,x-3*r,y,x-1.4*r,y+2.6*r,d,.7);A.curve(x-.2*r,y-1.2*r,x-1.2*r,y,x-.1*r,y+1.4*r,d,.55)}
function headLayer(a,T,V,pose,P){const X=A.getX(),sk=T.sk,fs=a.fs,[tw,cw]=A.FSP[fs]||A.FSP[0];A.setSK(sk);
  const H={c:T.hc,h2:T.h2,hs:a.hs,sp:T.hsp};const hf=a.hf===0&&a.hb>0&&a.hb!==10&&a.hb!==11?10:a.hf;
  const hp=A.headPath(fs);A.fill(hp,sk,0);
  if(!V){
    /* 臉頰微紅底 */
    const hurt=pose==='hurt';let es=A.EYS[a.ey]||A.EYS[0];if(hurt)es=A.EYS[21];if(P&&P.e!=null)es=A.EYS[P.e]||es;
    A.blush(a.bl,sk);A.makeup(a.mk,sk);
    if(es[0]==='wink'){A.eye(-1,A.EYS[1],T.eyec);A.eye(1,A.EYS[6],T.eyec)}else{A.eye(-1,es,T.eyec);A.eye(1,es,T.eyec)}
    const bs=A.BRS[P&&P.b!=null?P.b:a.br]||A.BRS[0];A.brow(-1,bs,T.bcol);A.brow(1,bs,T.bcol);
    A.nose(a.ns,sk);A.mouth(hurt?4:P&&P.m!=null?P.m:a.mo,T.lip);A.beard(a.fh,T.fcol,sk);
    /* 瀏海在額頭的影子 */
    if(hf>1){X.save();X.clip(hp);X.translate(0,1.8);X.globalAlpha=.28;A.hair.front(Object.assign({},H,{sh:'#5a2a4a'}),hf,fs,sk);X.restore()}
    A.hair.front(H,hf,fs,sk)}
  else{A.hair.back(H,hf,fs,sk)}}
/* ---------- v101 頭的側面深度：每一列給「臉前緣 zF、後腦 zB」，轉身時頭不再是圓柱，側面看得到額頭、下巴、後腦勺 ---------- */
const SKR={},PRF={};
function skinRows(fs){if(SKR[fs])return SKR[fs];const c=document.createElement('canvas');c.width=192;c.height=256;const x=c.getContext('2d');x.fillStyle='#000';x.fill(A.headPath(fs));
  const d=x.getImageData(0,0,192,256).data,r=new Float32Array(256);for(let y=0;y<256;y++){let n=0;for(let i=0;i<192;i++)n+=d[(y*192+i)*4+3];r[y]=n/255/2}return SKR[fs]=r}
function prof(fs){if(PRF[fs])return PRF[fs];const[tw,cw,jw,chw,chy,cy]=A.FSP[fs]||A.FSP[0],sr=skinRows(fs),sc=tw/16.5,cf=(cw-16.5)*.6,ja=Math.max(0,Math.min(1,(jw-12)/6)),pt=Math.max(0,Math.min(1,(5-chw)/3.5));
  const f=y=>{const r=sr[Math.max(0,Math.min(255,Math.round(y)))];if(!(r>.4))return null;let zF,zB;
    if(y<86){const u=Math.min(1,(86-y)/15.5);zF=16*Math.sqrt(1-u*u);zB=-16.3*Math.sqrt(1-Math.min(1,(86-y)/15.8)**2)}
    else if(y<100){zF=16-(y>94?Math.sin((y-94)/6*Math.PI)*.5:0);zB=-16.3+(y-86)/14*1.8}
    else{const t=Math.min(1,(y-100)/(chy-100));zF=15.6+cf*Math.sin(t*Math.PI)*.8-(3.2+pt*1.6)*t*t-(t>.85?(t-.85)*14:0);zB=-14.5+(16+pt*2)*Math.pow(t,1.7+ja*1.2)}
    zF*=sc;zB*=sc;if(zF-zB<2*r*.35){const m=(zF+zB)/2;zF=m+r*.35;zB=m-r*.35}return[zF,zB,r]};
  return PRF[fs]=f}
/* ---------- 畫出一個方向（0 正面／1 背面）的所有圖層 ---------- */
function layers(a,pose,ph,T,V){const R=A.rig(a,pose,ph),out={};
  const P=R.P,rot=(x,cx,cy,d)=>{if(!d)return;x.translate(cx,cy);x.rotate(d*Math.PI/180);x.translate(-cx,-cy)};
  const L=(name,z,k)=>{if(!out[name]){out[name]=Object.assign(mk(),{z,k,dy:P?P.dy:0});if(P){const x=out[name].x;x.translate(0,P.dy);
      if(!/^(leg|shoe)/.test(name)){rot(x,CX,165,P.ln);if(/^(head|ear|hairB|tail)/.test(name))rot(x,CX,116,P.tl)}}}
    A.setX(out[name].x);return out[name]};
  L('torso',0,.7);A.body.torso(R,a,T,V);
  for(const s of[-1,1]){L('leg'+s,-2.5,1);A.body.leg(R,s,a,T,V);L('shoe'+s,2,1.3);A.body.shoe(R,s,a,T,V);L('arm'+s,R.J[s].z,1);A.body.arm(R,s,a,T,V)}
  const H={c:T.hc,h2:T.h2,hs:a.hs,sp:T.hsp};A.hair.backParts(H,a.hb,a.fs).forEach(o=>{L(o.L,o.z,o.k);o.f(V)});
  for(const s of[-1,1]){L('ear'+s,-1,.5);earLayer(a,T,V,s)}
  /* v101 側面耳朵：當成貼在頭側的薄片，轉到側面時看得到整個耳朵 */
  for(const s of[-1,1]){const cw=(A.FSP[a.fs]||A.FSP[0])[1],c=L('earC'+s,0,1);c.card={x3:s*(cw+.2),z3:-2.6*(cw/17),s};if(!V)earSide(a,T)}
  L('head',0,.95).zp=prof(a.fs);headLayer(a,T,V,pose,P);
  /* 鼻樑小凸塊：側面看得到鼻尖（正面跟皮膚同色看不出來） */
  {const pf=prof(a.fs)(104),nl=L('nose3d',pf?pf[0]+.2:15.8,1);nl.nl=1;if(!V){const p=A.P(),y=104.5;p.moveTo(CX,y-5);p.quadraticCurveTo(CX+1.3,y-1,CX+1.6,y+1);p.quadraticCurveTo(CX,y+1.8,CX-1.6,y+1);p.quadraticCurveTo(CX-1.3,y-1,CX,y-5);A.fill(p,T.sk,0);A.nose(a.ns,T.sk)}}
  if(A.extra)A.extra(R,a,T,V,L,pose);
  return out}
/* ---------- 投影 ---------- */
const OLR=42,OLG=26,OLB=46;
function project(F,B,ang,flash){const th=ang*Math.PI/180,co=Math.cos(th),si=Math.sin(th),C0=CX*K;
  const out=new Uint8ClampedArray(PW*PH*4),zb=new Float32Array(PW*PH).fill(-1e9),lid=new Int8Array(PW*PH).fill(-1);
  const names=Object.keys(F);const lx=-.55,lz=.83;
  names.forEach((nm,li)=>{if(F[nm].card){const f=F[nm],cd=f.card;if(Math.abs(si)<.3||cd.s*si>=0)return;const fd=f.d||(f.d=f.x.getImageData(0,0,PW,PH).data);
      for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){const i=(y*PW+x)*4;if(fd[i+3]<100)continue;const u=(x+.5)/K-CX,Xp=Math.floor(C0+K*(cd.x3*co+(cd.z3+u)*si));if(Xp<0||Xp>=PW)continue;
        const D=K*(-cd.x3*si+(cd.z3+u)*co)+2,o=y*PW+Xp;if(D<=zb[o])continue;zb[o]=D;lid[o]=li;const o4=o*4;if(flash){out[o4]=out[o4+1]=out[o4+2]=255}else{out[o4]=fd[i];out[o4+1]=fd[i+1];out[o4+2]=fd[i+2]}out[o4+3]=255}
      return}
    const f=F[nm],fd=f.d||(f.d=f.x.getImageData(0,0,PW,PH).data),b=B?B[nm]:null,bd=b?(b.d||(b.d=b.x.getImageData(0,0,PW,PH).data)):null;
    const z0=f.z*K,k=f.k;
    /* 每列輪廓（正面∪背面） */
    const lo=new Int16Array(PH).fill(-1),hi=new Int16Array(PH).fill(-1);
    for(let y=0;y<PH;y++){let l=-1,r=-1;const R=y*PW*4;for(let x=0;x<PW;x++){const i=R+x*4+3;if(fd[i]>90||(bd&&bd[i]>90)){if(l<0)l=x;r=x}}lo[y]=l;hi[y]=r}
    for(let y=0;y<PH;y++){if(lo[y]<0)continue;const c=(lo[y]+hi[y]+1)/2,rad=(hi[y]+1-lo[y])/2;
      let sr=0,n=0;for(let d=-8;d<=8;d+=2){const yy=y+d;if(yy<0||yy>=PH||lo[yy]<0)continue;const r2=(hi[yy]+1-lo[yy])/2,c2=(lo[yy]+hi[yy]+1)/2;if(Math.abs(c2-c)<rad*.6+3){sr+=r2;n++}}
      /* v101 有側面深度的列：臉前面較平（前半橢圓淺）、後腦較深（後半橢圓深），斜側面時另一隻眼睛不會被擠扁 */
      const pr=f.zp?f.zp(y/K-(f.dy||0)):null,rS=sr/n;let zr=z0,E;
      if(pr){const ex=Math.max(0,rad/K-pr[2]),yl=y/K-(f.dy||0),zF=pr[0]+ex*Math.max(0,Math.min(1,(90-yl)/6)),zB=pr[1]-ex,tot=zF-zB,rf=Math.min(tot*.55,Math.max(1,(pr[2]+ex)*.72));zr=(zF-rf)*K+z0;E=[Math.max(1,rf*K),Math.max(1,(tot-rf)*K)]}
      else E=[Math.max(1,k*rS)];
      const rin=rad-Math.min(3.2,rad*.2),cx=C0+(c-C0)*co+zr*si,d0=-(c-C0)*si+zr*co;
      const EL=E.map(rz=>({rz,wp:Math.sqrt(rad*rad*co*co+rz*rz*si*si),dl:Math.atan2(rz*si,rad*co)})),wpM=Math.max(...EL.map(e=>e.wp)),two=EL.length>1;
      const R=y*PW;for(let X=Math.max(0,Math.floor(cx-wpM));X<=Math.min(PW-1,Math.ceil(cx+wpM));X++){const cand=[];
        EL.forEach((e,ei)=>{const u=(X+.5-cx)/e.wp;if(u<-1||u>1)return;const p1=Math.asin(u);for(const ph of[p1-e.dl,Math.PI-p1-e.dl]){const cs=Math.cos(ph);if(two&&(ei===0)!==(cs>=0))continue;cand.push([ph,-rad*Math.sin(ph)*si+e.rz*cs*co,e.rz])}});
        cand.sort((p,q)=>q[1]-p[1]);
        for(let j=0;j<cand.length;j++){const[ph,dp,rz]=cand[j],cs=Math.cos(ph),wx=Math.floor(c+rin*Math.sin(ph));if(wx<0||wx>=PW)continue;const src=(cs>=0||!bd)?fd:bd;let si4=(R+wx)*4;
          /* 頭髮比臉寬的列：側面落在臉外的透明處，改取臉邊的皮膚，不會破洞 */
          if(src[si4+3]<100&&pr){const lim=pr[2]*K-2.5,dx=wx-c;if(Math.abs(dx)>lim){si4=(R+Math.floor(c+Math.sign(dx)*lim))*4}}
          if(src[si4+3]<100)continue;
          const D=d0+dp,o=R+X;if(D<=zb[o])break;zb[o]=D;lid[o]=li;
          /* 賽璐璐陰影：法線背光就壓暗一階 */
          const nx=Math.sin(ph)/rS,nz=cs/rz,nn=Math.hypot(nx,nz)||1,sx=(nx*co+nz*si)/nn,sz=(-nx*si+nz*co)/nn,lit=sx*lx+sz*lz;
          let r=src[si4],g=src[si4+1],bb=src[si4+2];if(flash){r=g=bb=255}else if(f.nl){}else if(lit<.1){r*=.8;g*=.78;bb=bb*.84+6}else if(lit>.86){r=Math.min(255,r*1.05+4);g=Math.min(255,g*1.05+4);bb=Math.min(255,bb*1.05+4)}
          const o4=o*4;out[o4]=r;out[o4+1]=g;out[o4+2]=bb;out[o4+3]=255;break}}}});
  /* 外框：碰到空白或後面的圖層就描深色 */
  const o2=new Uint8ClampedArray(out);for(let y=1;y<PH-1;y++)for(let x=1;x<PW-1;x++){const o=y*PW+x;if(lid[o]<0)continue;let e=0;
    for(const q of[o-1,o+1,o-PW,o+PW]){if(lid[q]<0||(lid[q]!==lid[o]&&zb[q]<zb[o]-6)){e=1;break}}
    if(!e)for(const q of[o-2,o+2,o-2*PW,o+2*PW]){if(q>=0&&q<PW*PH&&lid[q]<0){e=.6;break}}
    if(e&&!flash){const o4=o*4;o2[o4]=out[o4]*(1-.75*e)+OLR*.75*e;o2[o4+1]=out[o4+1]*(1-.75*e)+OLG*.75*e;o2[o4+2]=out[o4+2]*(1-.75*e)+OLB*.75*e}}
  /* 邊緣柔化：外框外面補一圈半透明 */
  for(let y=1;y<PH-1;y++)for(let x=1;x<PW-1;x++){const o=y*PW+x;if(lid[o]>=0)continue;let n=0;for(const q of[o-1,o+1,o-PW,o+PW])if(lid[q]>=0)n++;if(n){const o4=o*4;o2[o4]=OLR;o2[o4+1]=OLG;o2[o4+2]=OLB;o2[o4+3]=flash?0:60*n}}
  const cv=document.createElement('canvas');cv.width=PW;cv.height=PH;cv.getContext('2d').putImageData(new ImageData(o2,PW,PH),0,0);return cv}
const LC=new Map();
function sprite(a,pose,ph,ang,flash,T){const key=JSON.stringify(a)+pose+ph;let E=LC.get(key);if(!E){E={F:layers(a,pose,ph,T,0)};if(LC.size>12)LC.delete(LC.keys().next().value);LC.set(key,E)}
  if(ang&&!E.B)E.B=layers(a,pose,ph,T,1);
  return project(E.F,ang?E.B:null,ang,flash)}
window.AVART={sprite,K,W:A.W,H:A.H};
})();
