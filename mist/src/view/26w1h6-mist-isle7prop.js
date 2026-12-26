/* ===== 晨霧旅團（二之七辛）：巨獸島的蘇鐵、泥巴窩、大果子 =====
   蘇鐵看過 iNaturalist 241956569、344771206（粗短的樹幹頂著一圈硬硬的葉子）、339417754（中間的紅毬果）再畫。
   樹蕨、大葉子、石頭借炎翠聯邦的，換成特色島也能準備的名字。 */
(()=>{const {M,TAU,mulc,mixc}=MG,{PT,tube}=MW;
const cyc=(B,r,far)=>{const h=.7+r()*1.1,n=far?7:15,k=mixc('#4f8a48','#7aa04a',r());tube(B.mat(0),[[0,-.3,0],[.04,h*.5,0],[0,h,0]],[.36,.32,.28],(i,j)=>(i+j)%2?'#7a5c40':'#5c4430',far?5:9);
 for(let i=0;i<n;i++){const a=i*2.4,L=1.5+r()*.5,up=.95-(i/n)*.75,p=u=>[Math.cos(a)*L*u,h+up*L*u*.9-L*u*u*.75,Math.sin(a)*L*u],m=far?2:5;for(let j=0;j<m;j++){const s=p(j/m),e=p((j+1)/m),w=t=>.20*Math.sin(Math.min(1,.18+t*.86)*Math.PI),x=-Math.sin(a),z=Math.cos(a),q=(b,t,g)=>[b[0]+x*w(t)*g,b[1]+Math.abs(g)*.06,b[2]+z*w(t)*g],c=mulc(k,.82+.3*(j/m)+(i%2)*.08);for(const g of[-1,1]){const A=q(s,j/m,g),C=q(e,(j+1)/m,g);B.mat(4).quad(s,A,C,e,c).quad(e,C,A,s,mulc(c,.75))}}}
 if(!far&&r()<.45)B.mat(0).lathe(0,h-.05,0,[[.16,0],[.22,.18],[.17,.42],[1e-3,.60]],(p,j)=>(p+j)%2?'#d8582e':'#b8401e',9)};
const nest=(B,r,far)=>{const n=far?10:26;B.mat(0).lathe(0,-.2,0,[[4.6,0],[4.3,.62],[3.7,.72],[3.2,.52],[1e-3,.46]],(p,j)=>mulc(j>3?'#a8845a':'#7a5a3c',.9+(p%3)*.08),far?12:26);for(let i=0;i<n;i++){const a=i/n*TAU+r()*.2,R=3.9+r()*.5;B.rod([Math.cos(a)*R,.45,Math.sin(a)*R],[Math.cos(a+.5)*(R+.3),.75+r()*.4,Math.sin(a+.5)*(R+.3)],.09,.05,r()<.5?'#6a4c30':'#94703e',4)}};
/* 大果子長在矮叢上；摘完只剩葉子 */const frt=(B,r,far)=>{for(let i=0;i<(far?5:10);i++){const a=i*2.4;B.mat(4).leaf([Math.cos(a)*.15,.05,Math.sin(a)*.15],1.25,[Math.cos(a),.75,Math.sin(a)],0,i%2?'#4a8a3e':'#6aa848',[0,1,0],i)}};
const T_={cycB:{f:cyc,rad:.5,v:5,sc:[.9,1.5],far:50,cut:240},nestB:{f:nest,v:2,far:70,cut:260},frtB:{f:frt,v:2,far:40,cut:120}};
for(const k in T_)PT[k]=Object.assign({sc:[1,1],v:1,rad:0,ld:1},T_[k]);
for(const [a,b] of[['fernB','fernY'],['leafB','leafY'],['jungB','jungY'],['rockB','rockY']])PT[a]=Object.assign({},PT[b],{ld:1})})();
