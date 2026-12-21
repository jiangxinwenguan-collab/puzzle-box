/* ===== v96 紙娃娃新畫風：日系動畫插畫（向量畫、分圖層；正面／背面各畫一張，轉身用每列橢圓柱投影＋賽璐璐陰影） =====
   座標：邏輯 192x256，腳底 y=240，畫布 2 倍（384x512）。每個圖層都畫「從正面看的世界座標」：正面圖＝表面朝前那一面，背面圖＝背後那一面（不左右鏡像）。 */
(()=>{
const K=2,W=192,H=256,PW=W*K,PH=H*K,CX=96;
const OL='#2a1a2e';
/* ---------- 顏色小工具 ---------- */
const h2r=h=>{const v=parseInt(h.slice(1,7),16);return[v>>16,v>>8&255,v&255]};
const r2h=(r,g,b)=>'#'+(16777216+((r|0)<<16)+((g|0)<<8)+(b|0)).toString(16).slice(1);
const sd=(c,k)=>{if(!c||c[0]!=='#')return c;const[r,g,b]=h2r(c),t=k<0?0:255,p=Math.min(1,Math.abs(k));return r2h(r+(t-r)*p,g+(t-g)*p,b+(t-b)*p)};
const mx=(a,b,t)=>{const A=h2r(a),B=h2r(b);return r2h(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t)};
const lum=c=>{const[r,g,b]=h2r(c);return(r*.3+g*.59+b*.11)/255};
const olOf=c=>mx(c,OL,.72);
/* ---------- 畫圖小工具 ---------- */
let X=null;            /* 目前圖層的 context（已縮放 2 倍） */
const P=()=>new Path2D();
function fill(p,c,ol){if(c){X.fillStyle=c;X.fill(p)}if(ol!==0){X.lineWidth=ol||1.15;X.strokeStyle=typeof c==='string'&&c[0]==='#'?olOf(c):OL;X.lineJoin='round';X.stroke(p)}}
function line(pts,c,w,cap){X.beginPath();X.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)X.lineTo(pts[i],pts[i+1]);X.strokeStyle=c;X.lineWidth=w||1;X.lineCap=cap||'round';X.lineJoin='round';X.stroke()}
function curve(x0,y0,cx,cy,x1,y1,c,w){X.beginPath();X.moveTo(x0,y0);X.quadraticCurveTo(cx,cy,x1,y1);X.strokeStyle=c;X.lineWidth=w||1;X.lineCap='round';X.stroke()}
function el(x,y,rx,ry,c,ol,rot){const p=P();p.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),rot||0,0,Math.PI*2);fill(p,c,ol);return p}
function clip(p,f){X.save();X.clip(p);f();X.restore()}
/* 用點列＋半徑畫一條管子（手臂、腿） */
function tube(pts){const n=pts.length,L=[],R=[];for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;const r=pts[i][2];L.push([pts[i][0]-dy*r,pts[i][1]+dx*r]);R.push([pts[i][0]+dy*r,pts[i][1]-dx*r])}
  const p=P();p.moveTo(L[0][0],L[0][1]);for(let i=1;i<n;i++){const m=[(L[i-1][0]+L[i][0])/2,(L[i-1][1]+L[i][1])/2];p.quadraticCurveTo(L[i-1][0],L[i-1][1],m[0],m[1])}p.lineTo(L[n-1][0],L[n-1][1]);
  const e=pts[n-1],ae=Math.atan2(L[n-1][1]-e[1],L[n-1][0]-e[0]);p.arc(e[0],e[1],e[2],ae,ae+Math.PI,true);
  for(let i=n-2;i>=0;i--){const m=[(R[i+1][0]+R[i][0])/2,(R[i+1][1]+R[i][1])/2];p.quadraticCurveTo(R[i+1][0],R[i+1][1],m[0],m[1])}p.lineTo(R[0][0],R[0][1]);
  const s=pts[0],as=Math.atan2(R[0][1]-s[1],R[0][0]-s[0]);p.arc(s[0],s[1],s[2],as,as+Math.PI,true);p.closePath();return p}
/* 兩點之間插值成多點 */
const seg=(a,b,n,ra,rb)=>Array.from({length:n+1},(_,i)=>{const t=i/n;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,ra+(rb-ra)*t]});
const limb=(J,rs)=>{let o=[];for(let i=0;i<J.length-1;i++){const s=seg(J[i],J[i+1],2,rs[i],rs[i+1]);o=o.concat(i?s.slice(1):s)}return o};
const star5=(x,y,r,c,ol)=>{const p=P();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;i?p.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q):p.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}p.closePath();fill(p,c,ol);return p};
const heartP=(x,y,r,c,ol)=>{const p=P();p.moveTo(x,y+r*.9);p.bezierCurveTo(x-r*1.6,y-r*.2,x-r*.6,y-r*1.3,x,y-r*.35);p.bezierCurveTo(x+r*.6,y-r*1.3,x+r*1.6,y-r*.2,x,y+r*.9);p.closePath();fill(p,c,ol);return p};

/* ---------- 體型與姿勢 ---------- */
const BODY=[{sw:18,wa:13.5,hp:15.5,ar:1,lg:1},{sw:15.5,wa:11.5,hp:13.5,ar:.85,lg:.88},{sw:21.5,wa:16,hp:16.5,ar:1.25,lg:1.15},{sw:19.5,wa:18.5,hp:19,ar:1.15,lg:1.2}];
/* v97 動作：用角度描述手、用反向運動算膝蓋 */
function actRig(B,n,ph){const AC=window.AVACT||[[0,0,{}]],row=AC[n]||AC[0],F=(ph&&row[3])||row[2],sw=B.sw,J={},L={},dy=F.dy||0,rad=Math.PI/180;
  for(const s of[-1,1]){const q=(s<0?F.l:F.r)||[13,3],S=[CX+s*(sw-3.5),124],u=q[0]*rad,f=q[1]*rad;
    const E=[S[0]+s*Math.sin(u)*22.6,S[1]+Math.cos(u)*22.6],W=[E[0]+s*Math.sin(f)*19,E[1]+Math.cos(f)*19];J[s]={S,E,W,z:q[2]||0};
    const g=(s<0?F.L:F.R)||[0,0,1],Hh=[CX+s*7,160],Aa=[CX+s*(7+g[0]),231+g[1]-dy],dx=Aa[0]-Hh[0],dz=Aa[1]-Hh[1],d=Math.hypot(dx,dz)||1,a1=37,a2=34;let Kn;
    if(d>=a1+a2-.05||!g[2]){const t=d>=a1+a2?a1/(a1+a2):.52;Kn=[Hh[0]+dx*t,Hh[1]+dz*t];if(d>a1+a2){Aa[0]=Hh[0]+dx/d*(a1+a2);Aa[1]=Hh[1]+dz/d*(a1+a2)}}
    else{const ux=dx/d,uy=dz/d,x=(a1*a1-a2*a2+d*d)/(2*d),h=Math.sqrt(Math.max(0,a1*a1-x*x));let nx=-uy,ny=ux;if(Math.sign(nx)!==s*g[2]){nx=-nx;ny=-ny}Kn=[Hh[0]+ux*x+nx*h,Hh[1]+uy*x+ny*h]}
    L[s]={H:Hh,Kn,A:Aa}}
  return{B,sw,J,L,P:{dy,ln:F.ln||0,tl:F.tl||0,e:F.e,b:F.b,m:F.m}}}
function rig(a,pose,ph){const B=BODY[a.bd]||BODY[0],sw=B.sw,J={};if(pose&&pose.startsWith('act:'))return actRig(B,+pose.slice(4)|0,ph);
  for(const s of[-1,1]){const S=[CX+s*(sw-3.5),124];let E=[CX+s*(sw+1.5),146],Wr=[CX+s*(sw+2.5),165],z=0;
    if(pose==='walk'){Wr=[CX+s*(sw+2),ph^(s>0)?162:167];E=[CX+s*(sw+1.5),145]}
    if(pose==='wave'&&s>0){E=[CX+sw+10,121];Wr=[CX+sw+13,101]}
    if(pose==='cheer'||pose==='cast'){E=[CX+s*(sw+9),113];Wr=[CX+s*(sw+11),95]}
    if(pose==='atk'&&s>0){E=[CX+sw+10,128];Wr=[CX+sw+22,125]}
    if(pose==='guard'){E=[CX+s*(sw+1),142];Wr=[CX+s*5,130];z=13}
    if(pose==='hurt'){E=[CX+s*(sw+6),141];Wr=[CX+s*(sw+12),150]}
    J[s]={S,E,W:Wr,z}}
  const lift=pose==='walk'?(ph?[0,4]:[4,0]):[0,0],spread=pose==='hurt'?2:0;
  const L={};[-1,1].forEach((s,i)=>{const x=CX+s*(7+spread*.5);L[s]={H:[x,160],Kn:[x+s*spread*.3,197-lift[i]*.6],A:[x+s*spread,231-lift[i]]}});
  return{B,sw,J,L}}

/* ---------- 頭形 ---------- */
const FSP=[[16.5,16.5,13,4,114,96],[17,17.5,15.5,6.5,113,97],[17,17,16.5,9.5,113,101],[17.5,17,12,3,114,94],[15.5,15.5,13,5,117,99],[17,18.5,17.5,8,113,101],[15,17.8,12,3.5,114,96],[15,16.5,17.5,8.5,113,105],
  /* v101 新增：瓜子 鵝蛋 娃娃 包子 小V 國字 尖長 寬額頭 圓下巴 稜角 嬰兒肥 窄長 */
  [16.5,16.8,10.5,1.6,116.5,94],[15.8,17.2,14.5,5.5,115.5,100],[17.5,18.5,16.5,7.5,112,100],[16.5,18.8,18,9,112.5,104],[16.8,16.5,11,1.6,115.5,93],[17.5,17.5,17.5,11,115,103],
  [15.2,15.6,11.5,2.5,118,96],[19,17.2,13,3.5,114,92],[16.5,17.2,16,8.5,116,101],[16,17.5,18.5,5,115,106],[17,18.2,17,8.5,113.5,103],[15,15.4,13.5,5,118,100]];
function headPath(fs){const[tw,cw,jw,chw,chy,cy]=FSP[fs]||FSP[0],p=P();
  p.moveTo(CX,70.5);p.bezierCurveTo(CX+tw*.62,70.5,CX+tw,76,CX+tw,84);p.bezierCurveTo(CX+tw,89,CX+cw,cy-6,CX+cw,cy);
  p.bezierCurveTo(CX+cw,cy+5,CX+jw,chy-8,CX+jw*.8,chy-5);p.bezierCurveTo(CX+jw*.55,chy-2,CX+chw+2,chy,CX+chw,chy);p.quadraticCurveTo(CX,chy+1.6,CX-chw,chy);
  p.bezierCurveTo(CX-chw-2,chy,CX-jw*.55,chy-2,CX-jw*.8,chy-5);p.bezierCurveTo(CX-jw,chy-8,CX-cw,cy+5,CX-cw,cy);p.bezierCurveTo(CX-cw,cy-6,CX-tw,89,CX-tw,84);p.bezierCurveTo(CX-tw,76,CX-tw*.62,70.5,CX,70.5);p.closePath();return p}

/* ---------- 眼睛 ---------- */
/* [類型, 高, 寬, 虹膜, 睫毛, 眼尾上揚] */
const EYS=[['o',1,1,.78,1,0],['o',1.18,1.05,.8,1.3,0],['dot'],['o',.82,1.05,.8,1.2,1.6],['o',.56,1.12,.9,1.2,.6],['squint'],['happy'],['sleepy'],['o',1.15,1,.48,1,0],['cat',.9,1.08,.82,1.3,2.2],
  ['o',.62,1.08,.86,1.5,2.4],['o',1,1,.78,2.2,0],['star'],['heart'],['wink'],['spiral'],['o',.95,1.05,.8,1,-1.8],['o',1.25,1.08,.86,1.3,0,1],['half'],['o',.7,1.05,.85,1.8,0,0,1],['blank'],['x']];
function eye(s,spec,ic,hurt){const ex=CX+s*8.6,ey=98.5;const t=spec[0];
  if(t==='dot'){el(ex,ey,1.7,2.2,'#2a1a20',0);el(ex-.5,ey-.8,.6,.6,'#fff',0);return}
  if(t==='happy'){curve(ex-4,ey+1.5,ex,ey-4,ex+4,ey+1.5,OL,1.6);return}
  if(t==='squint'){curve(ex-4.2,ey,ex,ey-2.6,ex+4.2,ey,OL,1.5);line([ex+s*4.2,ey,ex+s*5.4,ey-1.2],OL,1.2);return}
  if(t==='x'){line([ex-3,ey-3,ex+3,ey+3],OL,1.5);line([ex+3,ey-3,ex-3,ey+3],OL,1.5);return}
  if(t==='star'){star5(ex,ey,4.6,'#ffd84a',.9);el(ex-1.2,ey-1.4,.8,.8,'#fff',0);return}
  if(t==='heart'){heartP(ex,ey+.5,3.6,'#ff4d6d',.9);el(ex-1.2,ey-1,.7,.7,'#fff',0);return}
  if(t==='spiral'){X.beginPath();for(let i=0;i<=40;i++){const a=i*.45,r=.3+i*.1;i?X.lineTo(ex+Math.cos(a)*r,ey+Math.sin(a)*r):X.moveTo(ex,ey)}X.strokeStyle=OL;X.lineWidth=.9;X.stroke();return}
  let h=spec[1]||1,w=spec[2]||1,ir=spec[3]||.78,lash=spec[4]||1,tilt=(spec[5]||0)*s;
  if(t==='sleepy'){h=.95;w=1.02}if(t==='half'){h=.9;w=1.05}if(t==='blank'){h=1.05}
  const hw=4.3*w,hh=5.6*h,ix=ex-s*hw,ox=ex+s*hw,top=ey-hh,bot=ey+hh*.92;
  const wp=P();wp.moveTo(ix,ey+.6);wp.bezierCurveTo(ix,top+hh*.25,ox-s*hw*.35,top-tilt*.4,ox,ey-.3-tilt);wp.bezierCurveTo(ox+s*.3,bot-hh*.4,ix+s*hw*.6,bot,ix+s*.2,ey+hh*.55);wp.closePath();
  X.fillStyle='#fbf8ff';X.fill(wp);
  if(t!=='blank')clip(wp,()=>{const iy=ey+hh*.12,irx=hw*.78*ir+.4,iry=hh*.86*ir+.6;const g=X.createLinearGradient(0,iy-iry,0,iy+iry);g.addColorStop(0,sd(ic,-.55));g.addColorStop(.55,ic);g.addColorStop(1,sd(ic,.45));
    X.fillStyle=g;X.beginPath();X.ellipse(ex+s*.2,iy,irx,iry,0,0,7);X.fill();X.lineWidth=.6;X.strokeStyle=sd(ic,-.6);X.stroke();
    if(t==='cat'){X.fillStyle='#120a10';X.beginPath();X.ellipse(ex+s*.2,iy,irx*.22,iry*.8,0,0,7);X.fill()}else{X.fillStyle=sd(ic,-.7);X.beginPath();X.ellipse(ex+s*.2,iy+.3,irx*.48,iry*.5,0,0,7);X.fill()}
    X.fillStyle='#fff';X.beginPath();X.ellipse(ex-s*irx*.3,iy-iry*.45,1.35*Math.min(1.2,h),1.2*Math.min(1.2,h),0,0,7);X.fill();X.beginPath();X.arc(ex+s*irx*.35,iy+iry*.45,.6,0,7);X.fill();
    if(spec[6]){X.beginPath();X.arc(ex+s*irx*.1,iy-iry*.1,.5,0,7);X.fill();star5(ex+s*irx*.5,iy-iry*.6,1.1,'#fff',0)}
    X.fillStyle='rgba(60,30,80,.18)';X.fillRect(ex-hw-1,top-2,hw*2+2,hh*.5)});
  if(t==='sleepy'||t==='half'||spec[7]){const ly=t==='half'?ey-hh*.05:t==='sleepy'?ey-hh*.15:ey-hh*.45;clip(wp,()=>{X.fillStyle=sd(SKC,-.08);X.fillRect(ex-hw-1,top-3,hw*2+2,ly-top+3)});line([ix,ly,ox,ly-tilt*.3],OL,1.4)}
  /* 上眼線＋眼尾睫毛 */
  X.beginPath();X.moveTo(ix-s*.3,ey+.8);X.bezierCurveTo(ix,top+hh*.22,ox-s*hw*.35,top-tilt*.4,ox+s*.5,ey-.2-tilt);X.strokeStyle=OL;X.lineWidth=1.2*Math.min(1.7,lash);X.lineCap='round';X.stroke();
  if(lash>1.1){const n=lash>2?3:2;for(let i=0;i<n;i++)line([ox-s*i*1.4,ey-hh*.55-tilt*.7+i*.9,ox+s*(1.6-i*.2),ey-hh*.85-tilt-i*.4],OL,.75)}
  curve(ix+s*hw*.6,bot-.2,ex+s*hw*.5,bot+.3,ox,ey+hh*.35,sd(OL,.25),.55);
  if(t==='o'&&spec[1]>1.1)line([ex-s*.5,top-2.2,ex+s*2,top-2.8],sd(OL,.35),.5)}
let SKC='#f6caa6';
/* ---------- 眉毛 ---------- */
const BRS=[['arc',3.6,1.1],['flat',3.6,1],['arc',3.8,2],['arc',3.4,.7],['ang',3.6,1.3],['wor',3.6,1.2],['raise',3.6,1.1],['arc',2,1.1],['maro'],['uni',3.8,1.2],['arc',4,1.9,1],[],['moon',3.8,.8]];
function brow(s,spec,c){if(!spec.length)return;const bx=CX+s*8.8,by=88.5,t=spec[0];
  if(t==='maro'){el(CX+s*7.5,85.5,1.6,1.1,c,0);return}
  const L=spec[1]||3.6,w=spec[2]||1,ix=bx-s*L,ox=bx+s*L;let ya=by,yb=by,cy=by-2.2;
  if(t==='flat'){cy=by}if(t==='ang'){ya=by+1.2;yb=by-1.6;cy=by-.6}if(t==='wor'){ya=by-1.4;yb=by+1;cy=by-1}if(t==='raise'&&s>0){ya-=2;yb-=2;cy-=3}if(t==='moon'){cy=by-4;ya=by;yb=by+.8}if(spec[3]){cy=by-3.4}
  X.beginPath();X.moveTo(ix,ya);X.quadraticCurveTo(bx,cy,ox,yb);X.strokeStyle=c;X.lineWidth=w*1.05;X.lineCap='round';X.stroke();
  if(w>1.5){X.lineWidth=w*.6;X.beginPath();X.moveTo(ix,ya+.5);X.quadraticCurveTo(bx,cy+.6,ox-s*1,yb+.3);X.stroke()}
  if(t==='uni'&&s>0){line([CX-1.6,by-.2,CX+1.6,by-.2],c,w*.9)}}
/* ---------- 鼻子 ---------- */
function nose(n,sk){const y=104.5,d=sd(sk,-.3),dd=sd(sk,-.45);
  switch(n){case 1:el(CX+.4,y+.4,.55,.45,d,0);break;case 2:curve(CX-1,y+.6,CX,y+1.4,CX+1.2,y+.4,d,.8);break;case 3:el(CX,y,1.8,1.4,sd(sk,-.08),0);curve(CX-1.4,y+.8,CX,y+1.7,CX+1.4,y+.8,d,.75);break;
    case 4:line([CX+.8,y-3,CX-.6,y+.9,CX+.8,y+1.1],d,.8);break;case 5:curve(CX-2.6,y+.5,CX,y+2.2,CX+2.6,y+.5,d,.85);el(CX-1.2,y+.9,.45,.35,dd,0);el(CX+1.2,y+.9,.45,.35,dd,0);break;
    case 6:X.beginPath();X.moveTo(CX+.5,y-3.5);X.quadraticCurveTo(CX+2.8,y-1,CX+1.4,y+1.2);X.lineTo(CX-.4,y+.8);X.strokeStyle=d;X.lineWidth=.85;X.stroke();break;
    case 7:el(CX-1.1,y+.6,.5,.4,dd,0);el(CX+1.1,y+.6,.5,.4,dd,0);break;case 8:line([CX+.4,y-3.4,CX+.4,y+.4,CX-.6,y+.8],d,.75);break;
    case 9:el(CX,y+.3,2.3,1.6,sd(sk,-.06),.7);el(CX-.8,y+.4,.45,.6,dd,0);el(CX+.8,y+.4,.45,.6,dd,0);break;case 10:el(CX,y,2.2,2,'#ff4d5d',.7);el(CX-.7,y-.7,.6,.5,'#ffc0c8',0);break;
    case 11:curve(CX-1.5,y,CX,y+1.8,CX+1.5,y,d,.8);el(CX-.8,y+.3,.5,.55,dd,0);el(CX+.8,y+.3,.5,.55,dd,0);break}}
/* ---------- 嘴巴 ---------- */
function mouth(m,lip){const y=109.4,dk='#7a2a38',in_='#9a2e44',tg='#ff7a8a';
  const open=(w,h,teeth,tongue,round)=>{const p=P();p.moveTo(CX-w,y-h*.2);p.quadraticCurveTo(CX,y-(round?h*.6:h*.35),CX+w,y-h*.2);p.quadraticCurveTo(CX+w*.6,y+h,CX,y+h);p.quadraticCurveTo(CX-w*.6,y+h,CX-w,y-h*.2);p.closePath();
    fill(p,in_,.9);clip(p,()=>{if(teeth){X.fillStyle='#fff';X.fillRect(CX-w,y-h,w*2,h*.55)}if(tongue)el(CX,y+h*.85,w*.6,h*.45,tg,0)})};
  switch(m){case 0:curve(CX-3.2,y-.4,CX,y+2,CX+3.2,y-.4,dk,.95);break;case 1:open(3.8,3.6,1,1);break;case 2:line([CX-2.6,y,CX+2.6,y],dk,.9);break;
    case 3:curve(CX-2.8,y+.4,CX+.5,y+1.1,CX+3.2,y-1.4,dk,.95);break;case 4:el(CX,y+.4,1.4,1.7,in_,.8);break;
    case 5:{const p=P();p.moveTo(CX-2.2,y);p.quadraticCurveTo(CX-1,y-1.6,CX,y-.8);p.quadraticCurveTo(CX+1,y-1.6,CX+2.2,y);p.quadraticCurveTo(CX,y+2.4,CX-2.2,y);fill(p,lip,.8);break}
    case 6:curve(CX-3.2,y-.4,CX,y+2,CX+3.2,y-.4,dk,.95);el(CX+.6,y+1.9,1.4,1.5,tg,.7);break;case 7:curve(CX-3.2,y-.4,CX,y+2,CX+3.2,y-.4,dk,.95);{const p=P();p.moveTo(CX+1.2,y+.9);p.lineTo(CX+2.2,y+.5);p.lineTo(CX+1.8,y+2.2);p.closePath();fill(p,'#fff',.5)}break;
    case 8:curve(CX-3,y+1.2,CX,y-1.2,CX+3,y+1.2,dk,.95);break;case 9:open(3.6,2.4,1,0,1);break;case 10:X.beginPath();X.moveTo(CX-3,y-.3);X.quadraticCurveTo(CX-1.5,y+1.8,CX,y-.1);X.quadraticCurveTo(CX+1.5,y+1.8,CX+3,y-.3);X.strokeStyle=dk;X.lineWidth=.9;X.stroke();break;
    case 11:{const p=P();p.moveTo(CX-3.2,y-.4);p.quadraticCurveTo(CX,y+.6,CX+3.2,y-.4);p.quadraticCurveTo(CX,y+2.8,CX-3.2,y-.4);fill(p,lip,.7)}break;
    case 12:open(4.4,4.6,0,1,1);break;case 13:X.beginPath();for(let i=0;i<=12;i++){const x=CX-3.4+i*.57,yy=y+Math.sin(i*1.05)*.7;i?X.lineTo(x,yy):X.moveTo(x,yy)}X.strokeStyle=dk;X.lineWidth=.85;X.stroke();break;
    case 14:curve(CX-1.2,y,CX,y+.8,CX+1.2,y,dk,.85);break;case 15:el(CX,y+1,1.8,2.9,in_,.85);break;
    case 16:{open(3.8,3,0,0);X.fillStyle='#fff';X.beginPath();for(let i=0;i<5;i++){const x=CX-3.2+i*1.6;X.moveTo(x,y-.9);X.lineTo(x+.8,y+.7);X.lineTo(x+1.6,y-.9)}X.fill()}break;
    case 17:curve(CX-.8,y+.3,CX+1.4,y+.6,CX+3,y-.6,dk,.9);break}}
/* ---------- 鬍子、妝、腮紅 ---------- */
function beard(f,c,sk){const y0=104;const cd=sd(c,-.15);
  const stub=()=>{X.fillStyle=mx(sk,c,.32);const p=P();p.moveTo(CX-15,100);p.quadraticCurveTo(CX-14,113,CX,115.5);p.quadraticCurveTo(CX+14,113,CX+15,100);p.lineTo(CX+11,106);p.quadraticCurveTo(CX,104,CX-11,106);p.closePath();X.globalAlpha=.55;X.fill(p);X.globalAlpha=1};
  const mus=(curl)=>{const p=P();p.moveTo(CX,106.2);p.quadraticCurveTo(CX-3,105,CX-5.5,107.6+(curl?-2:0));p.quadraticCurveTo(CX-3,108.4,CX,107.6);p.quadraticCurveTo(CX+3,108.4,CX+5.5,107.6+(curl?-2:0));p.quadraticCurveTo(CX+3,105,CX,106.2);fill(p,c,.7);if(curl){el(CX-5.8,105.4,.9,.9,null,.7);el(CX+5.8,105.4,.9,.9,null,.7)}};
  const goat=()=>{const p=P();p.moveTo(CX-2.4,112);p.quadraticCurveTo(CX,113,CX+2.4,112);p.quadraticCurveTo(CX+1.6,117.5,CX,118.5);p.quadraticCurveTo(CX-1.6,117.5,CX-2.4,112);fill(p,c,.7)};
  const full=(len)=>{const p=P();p.moveTo(CX-16,97);p.quadraticCurveTo(CX-16,110,CX-8,113+len*.3);p.quadraticCurveTo(CX,118+len,CX+8,113+len*.3);p.quadraticCurveTo(CX+16,110,CX+16,97);p.lineTo(CX+13.5,99);p.quadraticCurveTo(CX+12,106,CX+5,107.5);p.quadraticCurveTo(CX,105,CX-5,107.5);p.quadraticCurveTo(CX-12,106,CX-13.5,99);p.closePath();fill(p,c,.8);
    X.save();X.clip(p);for(let i=0;i<7;i++)line([CX-12+i*4,108,CX-11+i*4,114+len*.5],cd,.5);X.restore();el(CX,110.4,2.6,1.3,mx(sk,'#9a2e44',.5),0)};
  switch(f){case 1:stub();break;case 2:mus();break;case 3:mus(1);break;case 4:goat();break;case 5:full(3);mus();break;case 6:full(12);mus();break;case 7:{const p=P();p.moveTo(CX-16,99);p.quadraticCurveTo(CX-15,112,CX,115.6);p.quadraticCurveTo(CX+15,112,CX+16,99);p.lineTo(CX+14.6,99);p.quadraticCurveTo(CX+13,110,CX,113.4);p.quadraticCurveTo(CX-13,110,CX-14.6,99);p.closePath();fill(p,c,.6)}break;
    case 8:el(CX,112.4,1,1.4,c,.5);break;case 9:full(0);break;case 10:for(const s of[-1,1]){const p=P();p.moveTo(CX+s*16.5,88);p.lineTo(CX+s*16.6,101);p.lineTo(CX+s*14.6,101);p.lineTo(CX+s*14.8,88);p.closePath();fill(p,c,.6)}break;case 11:mus();goat();break}}
function makeup(m,sk){switch(m){
  case 1:[[-9,104],[-11,105.5],[-7.5,105.8],[9,104],[11,105.5],[7.5,105.8],[-10,107],[10,107]].forEach(([x,y])=>el(CX+x,y,.45,.45,mx(sk,'#8a4a2a',.55),0));break;
  case 2:el(CX+6.5,107.5,.6,.6,'#3a2418',0);break;case 3:line([CX-11,90,CX-7,99],'#c06a6a',.9);line([CX-10.5,92.5,CX-8.5,92],'#c06a6a',.6);line([CX-9.5,95,CX-7.5,94.6],'#c06a6a',.6);break;
  case 4:{X.save();X.translate(CX+9.5,106);X.rotate(-.5);const p=P();p.roundRect(-3.4,-1.3,6.8,2.6,1);fill(p,'#f2d6b0',.5);el(0,0,.5,.5,'#d8b088',0);X.restore()}break;
  case 5:star5(CX+10.5,106,1.9,'#ffd040',.5);break;case 6:el(CX-7,103.4,.5,.5,'#3a2418',0);break;case 7:for(const s of[-1,1]){line([CX+s*13,102.5,CX+s*8,103.5],'#d02a3a',1);line([CX+s*13,105,CX+s*8,106],'#d02a3a',1)}break;
  case 8:for(const s of[-1,1])for(let i=0;i<3;i++)line([CX+s*6,105+i*1.3,CX+s*14,103.5+i*2.4],'#4a3a3a',.45);break;case 9:heartP(CX+10.5,105.5,1.6,'#ff4d6d',.4);break;
  case 10:for(const s of[-1,1])curve(CX+s*4.5,103.8,CX+s*8.6,106,CX+s*12.6,103.4,mx(sk,'#5a3a6a',.4),1.1);break;
  case 11:['#ff4d6d','#ffd040','#4cc9f0'].forEach((c,i)=>line([CX-14,103+i*1.1,CX-9,103+i*1.1],c,1));break;
  case 12:[[-12,96],[12,103],[9,92],[-9,108],[13,108]].forEach(([x,y])=>star5(CX+x,y,1.1,'#fffbe0',0));break;
  case 13:for(let i=0;i<5;i++){const a=i*Math.PI*.4;el(CX+11+Math.cos(a)*1.2,88+Math.sin(a)*1.2,.9,.6,'#ff8fab',0,a)}el(CX+11,88,.5,.5,'#ffe066',0);break}}
function blush(b,sk){if(!b)return;const c=b===3?'#e85a4a':'#ff6f8f',al=[0,.28,.5,.38][b];X.globalAlpha=al;for(const s of[-1,1]){const g=X.createRadialGradient(CX+s*10,105.2,0,CX+s*10,105.2,3.6);g.addColorStop(0,c);g.addColorStop(1,c+'00');X.fillStyle=g;X.beginPath();X.ellipse(CX+s*10,105.2,3.8,2,0,0,7);X.fill()}
  if(b>=2){X.globalAlpha=al*.8;for(const s of[-1,1])for(let i=0;i<3;i++)line([CX+s*(8+i*1.3),105.8,CX+s*(8.8+i*1.3),104.3],'#e84a6a',.4)}
  if(b===3){const g=X.createLinearGradient(CX-5,0,CX+5,0);g.addColorStop(0,c+'00');g.addColorStop(.5,c);g.addColorStop(1,c+'00');X.fillStyle=g;X.fillRect(CX-6,102.8,12,2.6)}X.globalAlpha=1}

window.AVART_={K,W,H,PW,PH,CX,OL,sd,mx,lum,olOf,P,fill,line,curve,el,clip,tube,seg,limb,star5,heartP,rig,headPath,FSP,eye,EYS,brow,BRS,nose,mouth,beard,makeup,blush,
  setX:x=>{X=x},getX:()=>X,setSK:c=>{SKC=c}};
})();
