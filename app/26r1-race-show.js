/* ===== 立體秀場 SHOW：十隻吉祥物選手、充氣／木頭／岩石場地、看台觀眾（碰碰擂台、衝衝淘汰賽、大螢幕版共用） =====
   建在 RR（寫實光影）上面：
   SHOW.open(A,ti)→Promise：換成寫實畫面並下載材質、天空；之後 v.skd／v.crowd 可用，最後要自己叫 v.skyNow()。
   SHOW.mb()：跟 RK.mb 一樣的拼模型工具，方塊、圓柱都有圓角；材質 0 皮面軟墊 7 亮面烤漆 8 原木（可染色） 5 岩壁；100+層 直接指定實拍材質。
   SHOW.pose(動作,u)→姿勢；v.skd(種類,姿勢,矩陣,{c1 上衣,c2 短褲,num 號碼,glow,far,a})：畫一位選手。
   模型、材質、觀眾圖都由 tools/show3d/ 產生。 */
const SHOW=(()=>{const {V,M,lerp,TAU}=RK,rgb=RK.rgb,G=RR.GL;
/* 實拍材質：0 皮面 1 帆布 2 紅木甲板 3 舊木板 4 花紋鋼板 5 橡膠地墊 6 冰裂 7 火山岩 8 岩壁 9 混凝土 10 鐵皮 11 原木（可染色）
   [一公尺幾張圖, 凹凸, 粗糙倍率, 金屬] */
const ML=[[.55,.55,.62,0],[.9,.8,1,0],[.42,1,.8,0],[.42,1,.95,0],[.8,1,.7,.55],[.5,1,1,0],[.16,.5,.16,0],[.2,1.5,1,0],[.11,1.5,1,0],[.35,.8,1,0],[.4,.6,.55,.5],[.36,1,.6,0]];
const MAP={0:100,7:7,8:111,5:108,2:105,1:52,6:59,9:57,11:52};
/* ---- 拼模型：圓角方塊、圓角圓柱 ---- */
function mb(){const B=RK.mb(),m0=B.mat,cy=B.cyl;B.mat=k=>m0(MAP[k]===undefined?k:MAP[k]);B.raw=m0;B.mat(0);B.ao=.8;
  const sh=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
  /* bv：圓角大小；沒給就看尺寸 */
  B.box=(x,y,z,w,h,d,col,tx=1,tz=1,ox=0,oz=0,bv)=>{const C=typeof col==='string'?rgb(col):col,a=w/2,b=h/2,e=d/2,r=Math.min(bv===undefined?.11:bv,Math.min(w,h,d)*.38),D=sh(C,h>.3?B.ao:1);
    const P=(i,j,k,ax)=>{/* 角落 i,j,k，ax 哪一面上的點 */const X=i*(ax===0?a:a-r),Y=j*(ax===1?b:b-r),Z=k*(ax===2?e:e-r),u=(Y+b)/h,sx=lerp(1,tx,u),sz=lerp(1,tz,u);return[x+X*sx+ox*u,y+Y,z+Z*sz+oz*u]};
    const N=[[1,0,0],[0,1,0],[0,0,1]],q=(p,n,c)=>B.v(p,n,c),t3=(A,E,F)=>{/* 自己判斷正反面 */const g=V.cross(V.sub(E[0],A[0]),V.sub(F[0],A[0])),s=V.dot(g,V.add(V.add(A[1],E[1]),F[1]));(s>0?[A,E,F]:[A,F,E]).forEach(o=>q(o[0],o[1],o[2]))};
    const L=(i,j,k,ax)=>{const s=[i,j,k][ax];return[P(i,j,k,ax),V.mul(N[ax],s),j<0?D:C]};
    for(const s of[-1,1]){for(const ax of[0,1,2]){const o=(u,v)=>ax===0?L(s,u,v,0):ax===1?L(u,s,v,1):L(u,v,s,2);t3(o(-1,-1),o(1,-1),o(1,1));t3(o(-1,-1),o(1,1),o(-1,1))}}
    /* 稜邊與角 */for(const s of[-1,1])for(const t of[-1,1])for(const [a1,a2,f] of[[0,1,(k)=>[s,t,k]],[0,2,(k)=>[s,k,t]],[1,2,(k)=>[k,s,t]]]){const p0=f(-1),p1=f(1),A=L(...p0,a1),E=L(...p1,a1),F=L(...p1,a2),H=L(...p0,a2);t3(A,E,F);t3(A,F,H)}
    for(const i of[-1,1])for(const j of[-1,1])for(const k of[-1,1])t3(L(i,j,k,0),L(i,j,k,1),L(i,j,k,2));return B};
  B.cyl=(x,y,z,r,h,col,ax='y',r2,s=14)=>{r2=r2===undefined?r:r2;s=Math.max(s,r>.5?30:r>.15?18:10);const C=typeof col==='string'?rgb(col):col,m=B.m0,e=Math.min(.09,r*.3,h*.3,Math.max(r2,.02)*.5),b=h/2;B.at(M.ch(m,M.T(x,y,z),ax==='x'?M.R([0,0,1],-Math.PI/2):ax==='z'?M.R([1,0,0],Math.PI/2):M.id()));
    const R=[[0,-b,0,-1],[r-e,-b,0,-1],[r,-b+e,1,0],[r2,b-e,1,0],[Math.max(0,r2-e),b,0,1],[0,b,0,1]];for(let i=0;i<5;i++)for(let j=0;j<s;j++){const a0=j/s*TAU,a1=(j+1)/s*TAU,g=(k,a)=>[[R[k][0]*Math.cos(a),R[k][1],R[k][0]*Math.sin(a)],[R[k][2]*Math.cos(a),R[k][3],R[k][2]*Math.sin(a)]],A=g(i,a0),E=g(i,a1),F=g(i+1,a1),H=g(i+1,a0);if(i<4)[A,F,E].forEach(o=>B.v(o[0],o[1],C));if(i>0)[A,H,F].forEach(o=>B.v(o[0],o[1],C))}return B.at(m)};
  /* 曲面：f(u,v)→點；法線用相鄰點算。flip 換面 */
  B.surf=(f,nu,nv,col,flip)=>{const Q=[],e=1e-3;for(let i=0;i<=nu;i++){Q[i]=[];for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv,p=f(u,v),a=V.sub(f(u+e,v),f(u-e,v)),b=V.sub(f(u,v+e),f(u,v-e));let n=V.nrm(V.cross(a,b));if(!isFinite(n[0])||V.len(n)<.5)n=[0,1,0];Q[i][j]=[p,flip?V.mul(n,-1):n,typeof col==='function'?col(u,v,p):col]}}
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=Q[i][j],b=Q[i+1][j],c=Q[i+1][j+1],d=Q[i][j+1];(flip?[a,c,b,a,d,c]:[a,b,c,a,c,d]).forEach(o=>B.v(o[0],o[1],o[2]))}return B};
  return B}
/* ---- 十個場地的天空、地面、植物 ---- */
const DAY={sc:[1.9,1.76,1.54],up:[.4,.5,.68],dn:[.24,.24,.2]},TH=[
  {sky:'noon',...DAY,fog:[90,900,.8],ex:1.05,g:2,gc:[1,1,1],tr:['oak','spread','bush0','bush1','wide'],gr:['grass','grass','fern']},
  {sky:'clear',...DAY,fog:[90,900,.8],ex:.62,g:7,gc:[1.1,1.06,.98],tr:['acac2','spread','bush0'],gr:['grass','dry'],sea:1},
  {sky:'noon',sc:[2.05,1.72,1.34],up:[.4,.46,.58],dn:[.3,.22,.15],fog:[80,800,.85],ex:1,g:7,gc:[1.25,.86,.6],rc:[1.35,.86,.6],tr:['quiv','acac','rock','rock'],gr:['dry','dry']},
  {sky:'clear',sc:[1.6,1.6,1.56],up:[.46,.56,.78],dn:[.38,.42,.5],fog:[70,700,.85],ex:.62,g:9,gc:[.78,.81,.86],rc:[.9,.95,1.05],tr:['sfir0','sfir1'],gr:[]},
  {sky:'moon',sc:[.78,.84,1.16],up:[.24,.22,.4],dn:[.16,.12,.26],fog:[60,500,.75],ex:.16,night:1,wet:.5,g:1,gc:[.9,.86,1.1],rc:[.6,.56,.85],tr:['bush0','fir2'],gr:[]},
  {sky:'dusk',sc:[1.9,1.12,.68],up:[.44,.36,.44],dn:[.42,.19,.12],fog:[50,560,.88],ex:.44,g:8,gc:[.52,.44,.42],rc:[.55,.46,.46],tr:['rock','rock'],gr:['dry'],lava:1},
  {sky:'rose',sc:[1.9,1.36,1.02],up:[.48,.46,.6],dn:[.3,.24,.24],fog:[70,700,.85],ex:.95,g:2,gc:[1.5,1.02,1.26],rc:[1.25,.95,1],tr:['aut1','aut0','bush0'],gr:['grass'],pk:[1.25,.72,1]},
  {sky:'gold',sc:[2.2,1.52,.9],up:[.38,.42,.54],dn:[.26,.2,.15],fog:[70,760,.85],ex:.95,g:3,gc:[1.05,.94,.8],tr:['aut0','aut1','aut1','bush1'],gr:['dry','grass']},
  {sky:'over',sc:[.95,.98,.9],up:[.62,.68,.68],dn:[.26,.3,.24],fog:[40,360,.9],ex:.95,g:4,gc:[.95,1.1,.95],tr:['fir0','fir1','fir2','oak'],gr:['fern','fern','grass']},
  {sky:'moon',sc:[1.25,1.25,1.4],up:[.22,.23,.34],dn:[.18,.17,.22],fog:[90,700,.6],ex:.16,night:.5,g:10,gc:[.86,.86,.94],rc:[.7,.7,.8],tr:['rock','rock'],gr:[]}];
const env=ti=>{const t=TH[ti];return{sky:t.sky,sun:RR.sunDir(t.sky),sc:t.sc,up:t.up,dn:t.dn,fog:t.fog,ex:t.ex,wet:t.wet||0,night:t.night||0,rk:5,rs:t.rc||[1,1,1]}};
const wob=(a,y,s)=>Math.sin(a*3+s)*.11+Math.sin(a*7+s*2.3+y*.9)*.06+Math.sin(a*13+s*5+y*2.1)*.035+Math.sin(y*2.7+a*2+s)*.05;
/* 一座岩石島：上面是地面材質，側面是岩壁；P 是植物（另外一包，RR.plant） */
const isle=(B,P,x,y,z,R,ti,r,o={})=>{const t=TH[ti],s=r()*9,H=o.h||R*1.5,rc=t.rc||[1,1,1],top=(a,q)=>{const e=R*q*(1+wob(a,0,s)*q);return[x+Math.cos(a)*e,y+(1-q*q)*R*.06+wob(a*2,q*3,s)*.5*q*(1-q)*2-(q>.94?(q-.94)*2:0),z+Math.sin(a)*e]};
  B.raw(108).surf((u,v)=>{const a=-u*TAU,k=Math.pow(1-v,.62)*(.94+.06*Math.cos(v*9)),e=R*(1+wob(a,0,s))*k*(1+wob(a,v*5,s+2)*.9*Math.min(1,v*4));return[x+Math.cos(a)*e,y-.1-v*H,z+Math.sin(a)*e]},o.q||26,8,(u,v)=>{const k=1.05-v*.45;return[rc[0]*k,rc[1]*k,rc[2]*k]});
  B.raw(50+t.g).surf((u,v)=>top(-u*TAU,1-v),o.q||26,5,t.gc);
  for(let i=0;i<(o.n===undefined?4:o.n);i++){const a=r()*TAU,q=Math.sqrt(r())*.72,p=top(a,q),k=t.tr[r()*t.tr.length|0],h=k==='rock'?R*(.16+r()*.16):/bush/.test(k)?R*(.14+r()*.1):R*(.62+r()*.5);RR.plant(P,k,p[0],p[1]-h*.03,p[2],h,.9+r()*.25,r()<.5)}
  if(t.gr.length)for(let i=0;i<R*(o.g||3);i++){const a=r()*TAU,q=.45+r()*.5,p=top(a,q),k=t.gr[r()*t.gr.length|0];RR.plant(P,k,p[0],p[1]-.05,p[2],.35+r()*.4,.95,r()<.5)}return top};
/* ---- 選手：骨架（跟 RIG 的姿勢同一套座標，矩陣算成「從站姿到現在」的變形） ---- */
const A1=.165,L1=.2,BP=(()=>{const c=Math.cos(40*Math.PI/180)*.33,s=Math.sin(40*Math.PI/180)*.33;return Object.assign(RIG.P0(),{hip:[0,.47,0],hl:[-.165-c,.79-s,0],hr:[.165+c,.79-s,0],fl:[-.09,.007,0],fr:[.09,.007,0]})})();
const rotM=m=>{const q=new Float32Array(m);q[12]=q[13]=q[14]=0;return q};
/* 把 a 方向轉到 b 方向的最短旋轉 */
const arc=(a,b)=>{const c=V.dot(a,b);if(c>.99999)return M.id();let x=V.cross(a,b);if(c<-.9999)x=Math.abs(a[0])<.9?V.cross(a,[1,0,0]):V.cross(a,[0,1,0]);return M.R(V.nrm(x),Math.acos(clamp(c,-1,1)))};
function joints(p){const H=p.hip,hm=M.ch(M.T(...H),M.R([0,1,0],(p.tw||0)*.4)),tm=M.ch(M.T(H[0],H[1]+.03,H[2]),M.R([0,1,0],p.tw||0),M.R([1,0,0],p.lean||0),M.R([0,0,1],-(p.side||0))),h=p.ht||[0,0,0],hd=M.ch(tm,M.T(0,.36,0),M.R([0,1,0],h[1]),M.R([1,0,0],h[0]-(p.lean||0)*.7),M.R([0,0,1],h[2])),o=[];
  for(const [n,s] of[['hl',-1],['hr',1]]){const a=M.xp(tm,[s*.165,.29,0]),[e,t]=RIG.ik(a,p[n],A1,A1,[s*.7,-.55,-.6]);o.push([a,e,t])}
  for(const [n,s] of[['fl',-1],['fr',1]]){const a=M.xp(hm,[s*.08,-.02,0]),[e,t]=RIG.ik(a,[p[n][0],p[n][1]+.045,p[n][2]],L1,L1,[s*.15,.1,1]);o.push([a,e,t])}return{hm,tm,hd,o}}
const inv=m=>{/* 剛體矩陣的反矩陣 */const q=M.id();for(let i=0;i<3;i++)for(let j=0;j<3;j++)q[i*4+j]=m[j*4+i];for(let i=0;i<3;i++)q[12+i]=-(m[i*4]*m[12]+m[i*4+1]*m[13]+m[i*4+2]*m[14]);return q};
const J0=joints(BP),I0={hm:inv(J0.hm),tm:inv(J0.tm),hd:inv(J0.hd)};
/* 15 根骨頭，每根 3 列 4 欄 */
function bones(p,m){const J=joints(p),T=M.mul(J.tm,I0.tm),Hp=M.mul(J.hm,I0.hm),B=[Hp,T,M.mul(J.hd,I0.hd)],limb=(k,base)=>{const a=J.o[k],b=J0.o[k],R=rotM(base),f=(q,c0,d0)=>M.ch(M.T(...q[0]),arc(M.xp(R,V.nrm(V.sub(d0[1],d0[0]))),V.nrm(V.sub(q[1],q[0]))),R,M.T(-c0[0],-c0[1],-c0[2]));return[f([a[0],a[1]],b[0],[b[0],b[1]]),f([a[1],a[2]],b[1],[b[1],b[2]])]};
  for(const k of[0,1]){const[x,y]=limb(k,T);B.push(x,y,y)}for(const [k,pt] of[[2,p.pl],[3,p.pr]]){const[x,y]=limb(k,Hp),t=J.o[k][2],u=J0.o[k][2];B.push(x,y,M.ch(M.T(...t),M.R([0,1,0],(p.fy||0)+(p.tw||0)*.3),M.R([1,0,0],pt||0),M.T(-u[0],-u[1],-u[2])))}
  const F=new Float32Array(180);B.forEach((b,i)=>{const q=M.mul(m,b);for(let r=0;r<3;r++)for(let c=0;c<4;c++)F[i*12+r*4+c]=q[c*4+r]});return F}
/* ---- 姿勢：名稱＋0~1 的一輪 ---- */
const PS=RIG.PS,pose=(n,u=0,k=0)=>{if(n==='run')return RIG.run(u*TAU,1,{});const s=Math.sin(u*TAU);if(n==='idle'){const p=RIG.P0();p.hip=[0,.462+s*.006,0];p.fl=[-.09,.007,.01];p.fr=[.09,.007,.01];p.hl=[-.27,.53+s*.012,.1];p.hr=[.27,.53+s*.012,.1];p.ht=[s*.03,Math.sin(u*TAU*.5+k)*.18,0];return p}
  if(n==='cheer'){const a=Math.abs(s),p=RIG.P0();p.hip=[0,.44+a*.1,0];p.hl=[-.3-.04*s,1.06+a*.08,.06];p.hr=[.3-.04*s,1.06+a*.08,.06];p.fl=[-.1,.007+a*.09,0];p.fr=[.1,.007+a*.09,0];p.side=s*.08;p.ht=[-.16,0,s*.1];return p}
  if(n==='fall'){const p=PS.fall(0),a=Math.cos(u*TAU);p.hl=[-.36,.78+a*.2,.05];p.hr=[.36,.78-a*.2,.05];p.fl=[-.16,.13+a*.07,.12];p.fr=[.16,.13-a*.07,-.1];return p}
  /* 蓄力：壓低重心、縮拳 */if(n==='wind'){const p=RIG.P0();p.hip=[0,.4-u*.05,-.02];p.lean=.3+u*.25;p.hl=[-.24,.5,-.14-u*.06];p.hr=[.24,.5,-.14-u*.06];p.fl=[-.12,.007,.1];p.fr=[.12,.007,-.14];p.ht=[-.1,0,0];return p}
  if(n==='ram'){const p=PS.dive?RIG.run(.9,1,{}):0;p.lean=.62;p.hl=[-.16,.66,.36];p.hr=[.16,.66,.36];p.ht=[-.2,0,0];return p}
  return(PS[n]||PS.idle)(u*2|0)};
/* 動作換的時候慢慢接過去：c 是角色物件 */
const blend=(c,p,dt)=>{const k=dt>.2?1:1-Math.exp(-dt*18);c._p=c._p?RIG.mix(c._p,p,k):p;return c._p};
/* ---- 著色器 ---- */
const decl='uniform mat4 uM;uniform highp sampler2DArray uMC,uMN;uniform vec4 uML['+ML.length+'];';
const code=`if(m==112.){vec2 p=vW.xz*.35+vec2(vW.y*.5);float t=uTm*.12,a1=ns(p+vec2(t,-t))+.5*ns(p*2.7-t*1.7)+.25*ns(p*6.1+t),k=smoothstep(.55,1.25,a1);vec3 h=texture(uMC,vec3(p*.6,7.)).rgb;em=1.;c*=mix(vec3(.62,.17,.02),vec3(.3,.025,.004),smoothstep(.05,.45,k))*mix(1.,.6,smoothstep(20.,90.,d));c=mix(c,h*h*.16,smoothstep(.38,.62,k)*.95);ro=.6;}else if(m>=100.){float l=m-100.;vec4 K=uML[int(l)];vec3 q=normalize(vQ),an=abs(q),T,B;vec2 u;if(an.y>.62){u=vO.xz;T=vec3(1.,0.,0.);B=vec3(0.,0.,1.);}else if(an.x>an.z){u=vec2(vO.z,-vO.y);T=vec3(0.,0.,1.);B=vec3(0.,-1.,0.);}else{u=vec2(vO.x,-vO.y);T=vec3(1.,0.,0.);B=vec3(0.,-1.,0.);}u*=K.x;
vec3 t=texture(uMC,vec3(u,l)).rgb,o=texture(uMN,vec3(u,l)).rgb;if(l>5.5&&l<8.5){vec3 t2=texture(uMC,vec3(u*.27+.31,l)).rgb;t=mix(t,t2,.4);}c*=t*t*(l==6.?1.15:l==11.?.95:l==0.?.86:1.12);vec3 tw=normalize(mat3(uM)*T),bw=normalize(mat3(uM)*B);float nk=K.y*(1.-smoothstep(14.,46.,d));nn=normalize(n+(tw*(o.x-.5)+bw*(.5-o.y))*2.*nk);ro=clamp(o.z*K.z,.08,1.);mt=K.w;
if(l==0.){/* 充氣皮面：大範圍微微起伏 */float w=ns(u*3.1)+.5*ns(u*7.7);nn=normalize(nn+(tw*(ns(u*2.3+9.)-.5)+bw*(w-.75))*.1);ro=.34+.2*o.z;}if(l==6.){cc=.0;ro=.1+.25*(1.-t.r);c=mix(c,c*vec3(.72,.93,1.08),.8);}wt=l==9.||l==4.?uW.x:0.;}else `;
const SKA='layout(location=0) in vec3 aP;layout(location=1) in vec2 aM;layout(location=2) in vec3 aN;layout(location=3) in float aF;layout(location=4) in vec4 aC;layout(location=5) in vec2 aB;layout(location=6) in float aW;uniform vec4 uB[45];vec3 bn(int i,vec4 p){return vec3(dot(uB[i*3],p),dot(uB[i*3+1],p),dot(uB[i*3+2],p));}';
const SV_=G.H+SKA+'uniform mat4 uVP,uSV;uniform float uSh,uFL;out vec3 vW,vN,vC,vB,vQ;out float vA;out vec4 vS;flat out float vM;void main(){vec3 p=aP/16000.;vB=p;vQ=aN;p+=aN*aF*uFL*uSh;p.y-=uSh*uSh*aF*uFL*.35;vec4 q=vec4(p,1.),n=vec4(aN,0.);int a=int(aB.x),b=int(aB.y);vW=mix(bn(b,q),bn(a,q),aW);vN=mix(bn(b,n),bn(a,n),aW);vC=aC.rgb;vA=aC.a;vM=aM.x;vS=uSV*vec4(vW,1.);gl_Position=uVP*vec4(vW,1.);}';
const SF_=G.H+'uniform vec3 uCam,uSun,uSC,uUp,uDn,uC1,uC2,uC3,uC4,uC5;uniform vec4 uK;uniform float uSh,uTm,uBY;uniform sampler2D uNm;in vec3 vW,vN,vC,vB,vQ;in float vA;flat in float vM;out vec4 oC;'+G.SH+G.SK+G.TN+G.NZ+G.FG+
`void main(){vec3 n=normalize(vN),v=uCam-vW;float d=length(v);v/=d;float m=floor(vM+.5),a=1.;if(m<.5&&uK.w>.5)m=uK.w;vec3 c=pow(vC,vec3(2.2));float ro=.8,sp=.04,em=0.,mt=0.,fu=0.,sk=0.;vec3 q=abs(normalize(vQ));
if(m<.5){vec2 u=q.y>.62?vB.xz:q.x>q.z?vB.zy:vB.xy;vec2 g=u*96.;float h=hs(floor(g)),b=ns(u*26.)*.5+ns(u*61.)*.5;if(uSh>0.){vec2 f=fract(g)-.5-(vec2(hs(floor(g)+3.7),hs(floor(g)+9.1))-.5)*.55;float r=length(f)*1.5,t=(1.-uSh)*(.55+.6*h)-r*.55+(b-.5)*.5;a=clamp(t/max(fwidth(t),.12)+.5,0.,1.)*(1.-smoothstep(9.,15.,d)*.6);if(a<.08)discard;}{float f=1.-smoothstep(2.5,10.,d);c*=mix(1.02,mix(.84,1.2,uSh)*(.86+.28*b)*(.93+.14*h),.35+.65*f);}fu=1.;ro=.95;}
else if(m<1.5){c*=uC1;/* 號碼布 */vec2 k=vec2(vB.x*sign(vB.z),vB.y-uBY);if(uK.x>=0.&&abs(k.x)<.1&&abs(k.y)<.072&&q.z>.35){vec2 e=abs(k)-vec2(.092,.064);float r=length(max(e+.02,0.))-.02;if(r<0.){c=mix(vec3(.9),uC1*.5,smoothstep(-.012,-.008,r)*.9);float N=floor(uK.x+.5),z=N>9.5?2.:1.;vec2 w=vec2(k.x/.046+z*.5,.5-k.y/.092);if(w.x>=0.&&w.x<z&&w.y>0.&&w.y<1.){float i=z>1.5&&w.x<1.?floor(N/10.):mod(N,10.);float t=textureLod(uNm,vec2((i+fract(w.x))/10.,w.y),clamp(log2(length(fwidth(vB.xy))*1100.),0.,5.)).r;c=mix(c,vec3(.02,.025,.05),t*step(r,-.014));}}}}
else if(m<2.5){c*=uC2;c=mix(c,vec3(.85),step(.128,abs(vB.x))*step(abs(vB.x),.142)*step(.3,vB.y)*.9);}else if(m<3.5){}else if(m<4.5){ro=.6;}else if(m<5.5){ro=.06;sp=.05;}else if(m<6.5){ro=.3;mt=.85;c=c*.9+.05;}else if(m<7.5){em=1.;}else if(m<8.5){ro=.34;c*=.85+.3*ns(vB.xy*40.);}else if(m<19.5)ro=.5;/* 真人：皮膚、頭髮、鞋面 */else if(m<20.5){c*=uC3;sk=1.;float f=1.-smoothstep(1.5,6.,d);c*=1.+f*.12*(ns(vB.xy*420.+vB.z*300.)-.5);ro=.46;sp=.035;}else if(m<21.5){c*=uC4;float f=1.-smoothstep(3.,9.,d),w=ns(vec2(atan(vB.x,vB.z+.03)*60.,vB.y*26.));c*=.8+.5*w*f;n=normalize(n+vec3(w-.5,0.,.5-w)*.5*f);ro=.6;sp=.03;}else{c*=uC5;ro=.5;c*=.9+.16*ns(vB.zy*260.)*(1.-smoothstep(3.,7.,d));}
if(m>.5&&m<3.5){/* 布料織紋 */vec2 u=q.y>.62?vB.xz:q.x>q.z?vB.zy:vB.xy;float w=sin(u.x*900.)*sin(u.y*900.);c*=1.+.1*w*(1.-smoothstep(3.,7.,d));ro=.9;}
c*=mix(.75,1.,vA);float ao=mix(.32,1.,vA*vA),nl=dot(n,uSun),wr=fu>0.?.25:sk>0.?.22:.1,df=max(0.,(nl+wr)/(1.+wr)),s=nl>-.2?shd((fu>0.?.007:.002)+.003*(1.-clamp(nl,0.,1.))):0.;s=mix(s,1.,step(nl,-.2));vec3 am=mix(uDn,uUp,n.y*.5+.5);vec3 o=c*(1.-mt)*(am*ao+uSC*df*s*mix(.6,1.,ao));
if(sk>0.)o+=c*vec3(.34,.07,.03)*uSC*smoothstep(-.3,.05,nl)*(1.-smoothstep(.05,.5,nl))*ao;float nv=max(dot(n,v),.001),fr=pow(1.-nv,4.);vec3 hv=normalize(uSun+v);float nh=max(dot(n,hv),0.),r2=max(ro*ro,.003),dn=nh*nh*(r2*r2-1.)+1.;vec3 f0=mix(vec3(sp),c,mt);o+=uSC*min(r2*r2/(3.14*dn*dn),40.)*f0*max(nl,0.)*s*.25;
if(ro<.65){vec3 r=reflect(-v,n);vec3 e=mix(uDn*.6,sky(r,ro*7.),smoothstep(-.1,.1,r.y));o+=e*(f0+(1.-f0)*fr*(1.-ro))*ao;}if(fu>0.)o+=c*(uUp+uSC*s*.4)*fr*.9;else o+=c*uUp*fr*.25;
o=mix(o,c*2.6,em);o+=c*uK.y+vec3(uK.z)*.5*(.3+fr);o=fog(o,v,d);oC=vec4(tone(o),a);}`;
const SD_=G.H+SKA+'uniform mat4 uSV;void main(){vec4 q=vec4(aP/16000.,1.);int a=int(aB.x),b=int(aB.y);gl_Position=uSV*vec4(mix(bn(b,q),bn(a,q),aW),1.);}',SE_='#version 300 es\nprecision mediump float;void main(){}';
/* 觀眾：看板，每人自己的節奏，uCh 歡呼程度 */
const CV=G.H+'layout(location=0) in vec3 aP;layout(location=1) in vec4 aQ;layout(location=2) in float aL;uniform mat4 uVP,uSV;uniform vec3 uCam;uniform float uTm,uCh;out vec2 vU;out vec3 vW;out float vL;out vec4 vS;float h1(float x){return fract(sin(x*12.9898)*43758.5453);}void main(){vec2 d=uCam.xz-aP.xz;d/=max(.001,length(d));vec3 r=vec3(d.y,0.,-d.x);float id=aQ.z,ph=h1(id+.3),t=floor(uTm*2.6+ph*9.),on=step(h1(id*1.7+t),uCh);vec3 p=aP;float H=1.85*(.9+.2*h1(id+5.));p.y+=on*abs(sin(uTm*(6.+ph*2.)+ph*6.))*.22*uCh+sin(uTm*1.3+ph*9.)*.012;p+=r*aQ.x*H*.48+vec3(0.,aQ.y*H*1.444,0.);float c=mod(id,48.),col=mod(c,16.),row=floor(c/16.)*2.+on;vU=vec2((col+.5+aQ.x*.98)/16.,(row+1.-aQ.y*.99)/6.);vW=p;vL=aL;vS=uSV*vec4(p,1.);gl_Position=uVP*vec4(p,1.);}';
const CF=G.H+'uniform sampler2D uCr;uniform vec3 uCam,uSun,uSC,uUp,uDn;in vec2 vU;in vec3 vW;in float vL;out vec4 oC;'+G.SH+G.SK+G.TN+G.FG+'void main(){vec4 t=texture(uCr,vU);float a=clamp((t.a-.4)/max(fwidth(t.a),.1)+.5,0.,1.);if(a<.08)discard;vec3 c=t.rgb/max(t.a,.02);c*=c;vec3 v=uCam-vW;float d=length(v);v/=d;float s=shd(.003);vec3 o=c*vL*(mix(uDn,uUp,.7)*.95+uSC*.5*s);o=fog(o,v,d);oC=vec4(tone(o),a);}';
/* ---- 模型檔：tex/mascot.bin（deflate）；同欄位元組排一起、記差值 ---- */
/* iOS 16.3 以前沒有內建解壓縮，用這支小的（raw deflate） */
const inflate=s=>{let o=new Uint8Array(1<<22),n=0,p=0,bb=0,bn=0;const bits=k=>{while(bn<k){bb|=s[p++]<<bn;bn+=8}const v=bb&(1<<k)-1;bb>>>=k;bn-=k;return v},tree=L=>{const c=new Uint16Array(16),t=new Uint16Array(L.length),f=new Uint16Array(16);L.forEach(l=>c[l]++);c[0]=0;for(let i=1;i<16;i++)f[i]=f[i-1]+c[i-1];L.forEach((l,i)=>{if(l)t[f[l]++]=i});return{c,t}},sym=h=>{let c=0,f=0,i=0;for(let l=1;l<16;l++){c|=bits(1);const k=h.c[l];if(c-k<f)return h.t[i+c-f];i+=k;f=f+k<<1;c<<=1}throw new Error('inflate')},
  need=k=>{if(n+k>o.length){const q=new Uint8Array(Math.max(o.length*2,n+k));q.set(o);o=q}},LB=[],LE=[],DB=[],DE=[];for(let i=0,b=3;i<28;i++){LE[i]=i<8?0:(i>>2)-1;LB[i]=b;b+=1<<LE[i]}LB[28]=258;LE[28]=0;for(let i=0,b=1;i<30;i++){DE[i]=i<4?0:(i>>1)-1;DB[i]=b;b+=1<<DE[i]}
  for(let end=0;!end;){end=bits(1);const k=bits(2);if(!k){bb=bn=0;const l=s[p]|s[p+1]<<8;p+=4;need(l);o.set(s.subarray(p,p+l),n);n+=l;p+=l;continue}let l,d;if(k===1){l=tree([...Array(288)].map((_,i)=>i<144?8:i<256?9:i<280?7:8));d=tree(Array(30).fill(5))}else{const hl=bits(5)+257,hd=bits(5)+1,hc=bits(4)+4,C=Array(19).fill(0),O=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];for(let i=0;i<hc;i++)C[O[i]]=bits(3);const h=tree(C),L=[];while(L.length<hl+hd){const q=sym(h);if(q<16)L.push(q);else{const v=q===16?L[L.length-1]:0;for(let r=q===16?3+bits(2):q===17?3+bits(3):11+bits(7);r--;)L.push(v)}}l=tree(L.slice(0,hl));d=tree(L.slice(hl))}
    for(let q;(q=sym(l))!==256;){if(q<256){need(1);o[n++]=q}else{const m=LB[q-257]+bits(LE[q-257]),t=sym(d),f=n-DB[t]-bits(DE[t]);need(m);for(let i=0;i<m;i++)o[n+i]=o[f+i];n+=m}}}return o.slice(0,n)};
let BIN=null;const bin=()=>BIN||(BIN=unz('mascot.bin').catch(e=>{BIN=null;throw e}));
const un=(b,o,n,w)=>{/* 還原成 n 筆、每筆 w 位元組 */const q=new Uint8Array(n*w);for(let c=0;c<w;c++){let a=0;for(let i=0;i<n;i++){a=(a+b[o++])&255;q[i*w+c]=a}}return q};
const geo=(J,k,lv)=>{/* 身體＋頭合成一個模型，毛的三角形在前面 */const P=[J.body[lv],J.head[k][lv]].map((e,i)=>{const v=un(J.b,e.o,e.nv,20),t=un(J.b,e.o+e.nv*20,e.ni,2),I=new Uint16Array(e.ni);let a=0;for(let q=0;q<e.ni;q++){a=(a+(t[q*2]|t[q*2+1]<<8))&65535;I[q]=a}if(!i){const c=un(J.b,e.col[k],e.nb,3);for(let q=0;q<e.nb;q++)for(let j=0;j<3;j++)v[q*20+12+j]=c[q*3+j]}return{v,I,nf:k==='robot'&&!i?e.nf:e.nf,nv:e.nv}}),[A,B]=P,V2=new Uint8Array(A.v.length+B.v.length),I=new Uint16Array(A.I.length+B.I.length);V2.set(A.v);V2.set(B.v,A.v.length);let n=0;const add=(q,f,t,o)=>{for(let i=f;i<t;i++)I[n++]=q.I[i]+o};add(A,0,A.nf,0);add(B,0,B.nf,A.nv);add(A,A.nf,A.I.length,0);add(B,B.nf,B.I.length,A.nv);return{v:V2,I,nf:A.nf+B.nf}};
const num=()=>{const c=document.createElement('canvas');c.width=480;c.height=96;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,480,96);x.fillStyle='#fff';x.font='900 92px "Arial Black",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';for(let i=0;i<10;i++){x.save();x.translate(i*48+24,52);x.scale(.82,1);x.fillText(i,0,0);x.restore()}return c};
/* ---- 接到畫面上 ---- */
const show={decl,code,bind(){},ext:null};
/* lite：只用選手和觀眾，不載場館材質 */function attach(A,lite){const S={decl,code,bind:()=>{},ext(c){const {gl,v,TX}=c,ps=G.prog(gl,SV_,SF_),pd=G.prog(gl,SD_,SE_),pc=G.prog(gl,CV,CF),MD={};let fs=-1,fc=-1;
  S.bind=q=>{[[5,gl.TEXTURE_2D_ARRAY,TX.mc],[6,gl.TEXTURE_2D_ARRAY,TX.mn],[7,gl.TEXTURE_2D,TX.cr],[8,gl.TEXTURE_2D,TX.nm]].forEach(([i,t,x])=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(t,x||null)});gl.activeTexture(gl.TEXTURE0);gl.uniform1i(q.uMC,5);gl.uniform1i(q.uMN,6);gl.uniform4fv(q.uML,ML.flat())};
  const arr=async f=>{const m=await c.img(f,{premultiplyAlpha:'none',colorSpaceConversion:'none'}),t=gl.createTexture(),n=m.height/512;gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,10,gl.RGBA8,512,512,n);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,0,512,512,n,gl.RGBA,gl.UNSIGNED_BYTE,m);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);c.aniso(gl.TEXTURE_2D_ARRAY);return t};
  const rd=v.ready;v.ready=(async()=>{const[j,a,b,d]=await Promise.all([lite||bin(),lite?null:arr('show-c.webp'),lite?null:arr('show-n.webp'),c.t2('show-crowd.webp',{premultiplyAlpha:'premultiply'}),rd]);v.J=j;TX.mc=a;TX.mn=b;TX.cr=d;const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,num());gl.generateMipmap(gl.TEXTURE_2D);TX.nm=t})();
  const skA=()=>[[0,3,gl.SHORT,false,0],[1,2,gl.UNSIGNED_BYTE,false,6],[2,3,gl.BYTE,true,8],[3,1,gl.UNSIGNED_BYTE,true,11],[4,4,gl.UNSIGNED_BYTE,true,12],[5,2,gl.UNSIGNED_BYTE,false,16],[6,1,gl.UNSIGNED_BYTE,true,18]].forEach(([i,n,t,z,f])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,z,20,f)});
  const mod=(k,lv)=>{const K=k+lv;if(MD[K])return MD[K];const g=geo(v.J,k,lv),o={a:gl.createVertexArray(),n:g.I.length,nf:g.nf};gl.bindVertexArray(o.a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,g.v,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,g.I,gl.STATIC_DRAW);skA();gl.bindVertexArray(null);return MD[K]=o};
  /* 先把模型送上顯示卡，比賽中才不會頓 */v.skWarm=k=>{mod(k,0);mod(k,1)};
  /* B 可以先用 SHOW.bones 算好，影子和本人共用 */
  v.skd=(k,B,o={})=>{if(!v.J)return;if(c.pass){const m=mod(k,1);gl.useProgram(pd.p);gl.uniformMatrix4fv(pd.u.uSV,false,c.SV);gl.uniform4fv(pd.u.uB,B);gl.bindVertexArray(m.a);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0);gl.bindVertexArray(null);c.lost();return}
    const dx=B[15]-v.cam[0],dy=B[19]-v.cam[1],dz=B[23]-v.cam[2],D=Math.hypot(dx,dy,dz)*(v.ty/.55),far=D>6.5||QG.q<.7,m=mod(k,far?1:0),u=ps.u,C=x=>x?(RC[x]||(RC[x]=rgb(x).map(z=>Math.pow(z,2.2)))):[1,1,1];
    if(fs!==v.fr){fs=v.fr;c.com(ps);gl.uniform1i(u.uNm,8);gl.uniform1f(u.uBY,.685)}else gl.useProgram(ps.p);gl.uniform4fv(u.uB,B);gl.uniform3fv(u.uC1,C(o.c1));gl.uniform3fv(u.uC2,C(o.c2));gl.uniform4f(u.uK,o.num===undefined?-1:o.num,o.glow||0,o.hit||0,k==='frog'?8:k==='robot'?6:0);gl.uniform1f(u.uFL,.05);gl.uniform1f(u.uSh,0);gl.bindVertexArray(m.a);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0);
    /* 毛：近的畫六層，遠一點三層 */const n=RK.eco()||QG.q<.6?0:D<4.5?6:D<8?4:D<14?2:0;if(n&&m.nf&&k!=='frog'&&k!=='robot'){gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.disable(gl.CULL_FACE);gl.colorMask(true,true,true,false);for(let i=1;i<=n;i++){gl.uniform1f(u.uSh,i/n*.96);gl.drawElements(gl.TRIANGLES,m.nf,gl.UNSIGNED_SHORT,0)}gl.colorMask(true,true,true,true);gl.enable(gl.CULL_FACE);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE)}gl.bindVertexArray(null);c.lost()};
  /* 同格式的其他骨架模型（真人選手）：v.upSk({v 頂點,I 索引})→模型；v.skm(模型,骨頭,{c1,c2,c3 膚色,c4 髮色,c5 鞋子（RK.rgb 的三個數）,num,by 號碼布高度}) */
  v.upSk=g=>{const o={a:gl.createVertexArray(),n:g.I.length};gl.bindVertexArray(o.a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,g.v,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,g.I,gl.STATIC_DRAW);skA();gl.bindVertexArray(null);return o};
  v.skm=(m,B,o)=>{const p=c.pass?pd:ps,u=p.u;v.tri+=m.n/3;if(c.pass){gl.useProgram(p.p);gl.uniformMatrix4fv(u.uSV,false,c.SV)}else{if(fs!==v.fr){fs=v.fr;c.com(ps);gl.uniform1i(u.uNm,8)}else gl.useProgram(p.p);const L=x=>x.map(z=>Math.pow(z,2.2));for(const k of['c1','c2','c3','c4','c5'])gl.uniform3fv(u['uC'+k[1]],L(o[k]||[1,1,1]));gl.uniform4f(u.uK,o.num===undefined?-1:o.num,0,0,0);gl.uniform1f(u.uBY,o.by||1.29);gl.uniform1f(u.uSh,0)}
    gl.uniform4fv(u.uB,B);gl.bindVertexArray(m.a);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0);gl.bindVertexArray(null);c.lost()};
  /* 觀眾：L=[[x,y,z,亮度],…]→模型；v.crowd(模型,歡呼 0~1) */
  v.upCrowd=L=>{const f=new Float32Array(L.length*6*8);let n=0;L.forEach((p,i)=>{for(const[a,b] of[[-.5,0],[.5,0],[.5,1],[-.5,0],[.5,1],[-.5,1]]){f.set([p[0],p[1],p[2],a*1.02,b,p[4]===undefined?i*7.3%48|0:p[4],i,p[3]||1],n);n+=8}});for(let i=0;i<n;i+=8)f[i+5]=f[i+5]+48*(f[i+6]|0);const o={n:n/8,a:gl.createVertexArray(),b:gl.createBuffer()};gl.bindVertexArray(o.a);gl.bindBuffer(gl.ARRAY_BUFFER,o.b);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);[[0,3,0],[1,4,12],[2,1,28]].forEach(([i,k,s])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,gl.FLOAT,false,32,s)});gl.bindVertexArray(null);return o};
  v.crowd=(o,ch=.1)=>{if(c.pass||!o.n)return;const u=pc.u;if(fc!==v.fr){fc=v.fr;c.com(pc);gl.uniform1i(u.uCr,7)}else gl.useProgram(pc.p);gl.uniform1f(u.uCh,ch);gl.bindVertexArray(o.a);gl.disable(gl.CULL_FACE);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.drawArrays(gl.TRIANGLES,0,o.n);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.enable(gl.CULL_FACE);gl.bindVertexArray(null);c.lost()}}};
  return A.v&&RR.attach(A,{show:S})}
/* 讀 deflate 檔：前 4 位元組是 JSON 長度 */
const unz=async f=>{const B=await RR.raw(f);let b;try{b=new Uint8Array(await new Response(B.stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}catch(e){b=inflate(new Uint8Array(await new Response(B).arrayBuffer()))}const n=new DataView(b.buffer).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n)));J.b=b.subarray(4+n);return J};
const RC={};
/* 開場：換畫面＋下載；回傳錯誤訊息（空字串＝好了） */
async function open(A,ti,kinds){try{if(!attach(A))return'這台裝置的瀏覽器太舊，開不了這個場地';const v=A.v;await v.ready;await v.sky(TH[ti].sky);if(A.stopped)return'x';for(const k of kinds||[]){v.skWarm(k);await new Promise(r=>setTimeout(r));if(A.stopped)return'x'}return''}catch(e){console.error(e);return e.message==='old'?'這台裝置的瀏覽器太舊，開不了這個場地':'圖片沒有下載完成，請確認網路後再試一次'}}
/* 還沒準備好時的畫面 */
const wait=(c,H,err)=>{c.fillStyle='#14203a';c.fillRect(0,0,400,H);RK.T2(c,err||'場地準備中…',200,H*.45,err?15:20,err?'#ffb0a0':'#ffffff')};
return{open,wait,env,TH,mb,isle,bones,pose,blend,ML,bin,geo,num,attach,unz,un,arc}})();
