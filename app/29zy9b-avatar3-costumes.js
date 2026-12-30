/* ===== 動漫立體人偶（九之二）：整套華服（存檔欄位 cs，0＝不穿）。每套＝底衣＋貼身零件＋頭飾，會跟著身材和動作變 =====
   文化服飾的形制依據寫在各套註解；不做神聖、儀式專用、王室或官階專用的紋樣（例如五爪龍、官補、王冠珠簾） */
(()=>{
const A=window.AV3_,{V,M,ss}=A,L=A.lux,{Tex,P,circ,poly,curl,flower,leaf,leafP,cloud,acanth,starP,hull,sheet,folds,knife,skirt,band,bodice,sleeve,mantle,ribbon,one,SK,rnd,mixc,mix,cl}=L,Z=A.acc.shapes,{Bag}=A.acc,{sd,onH}=Z,D=Math.PI/180,TAU=Math.PI*2;
const G='#eab64a',GL='#ffd97a',SV='#d8dee9',W_=1600;
/* 上身印花：前後各 1 公尺寬、.75 高；座標用公尺，y 往上 */
const HW=.50,TH=.75;
function torso(g,base,sheen,fn){const J=window.AVD3.H.j[g],top=J.neck[1]+.06,T=new Tex(3072,1200,base,sheen),px=1536/(2*HW),py=1200/TH;const side=(b,f)=>T.at(b?2304:768,top*py,0,[b?-px:px,-py],f);fn(T,side,J);return{T,kd:[.25/HW,top,1/TH,1]}}
/* 外面有大袖時，底衣的袖子從手肘截掉，袖口才乾淨 */
const armX=m=>m?.36:.31,armCut=(tb,m)=>{for(const c of[768,2304])for(const s of[-1,1])tb.T.at(c,0,0,1,t=>t.cut((d=>(d.rect(s>0?armX(m)*1536:-768,0,768-armX(m)*1536,1200),d))(new Path2D())))};
/* 沿中心線左右各畫一次 */
const two=(T,fn)=>{fn(T,1);T.at(0,0,0,[-1,1],t=>fn(t,-1))};
/* 公尺座標裡的金線花樣：先縮小再畫像素尺寸的紋樣 */
const S_=.001;
/* 立領 */
function stand(g,o){const J=window.AVD3.H.j[g],B=A.body.BI,R=(g==='m'?.068:.057)*(o.r||1.2),gp=o.gap||0;return sheet(65,7,(u,v)=>{const th=mix(gp,360-gp,u),a=th*D,c=Math.cos(a),q=v,r=R*(1+(o.fl||0)*q)+(o.wave?o.wave(th)*q:0),h=o.h*(o.tip?1+o.tip*Math.max(0,-c):1);return{p:[Math.sin(a)*r,J.neck[1]+(o.y||-.045)+h*q-(o.dip===undefined?.026:o.dip)*Math.max(0,c)*(1-q*.4),J.neck[2]-.004+c*r*.95-(o.lean||0)*q],w:[B.chest,B.neck,B.chest,255*(1-q*.5),127*q,0],o:[0,J.neck[1]+q*.05,J.neck[2]],uv:[u,1-v]}},o)}
/* ---------- 小零件：金屬、寶石、布 ---------- */
class Kit{constructor(){this.g=new Bag();this.j=new Bag();this.c=new Bag()}
  out(bone,o={}){const r=[];for(const[b,f]of[[this.g,[1,0,1,0]],[this.j,[1,2.2,0,0]],[this.c,[1,.5,0,0]]])r.push(...b.out(bone,Object.assign({fab:f},o)));return r.map(q=>({m:q.m,o:q.o}))}
  at(m,p,fn){const k=new Kit();fn(k);for(const n of['g','j','c'])for(const[g,c,al]of k[n].o)this[n].add(Z.mv(g,m,p),c,al<1?al:0);return this}
  gem(p,r,c,rim=G){this.g.add(Z.ball([p[0],p[1],p[2]-r*.2],[r*1.28,r*1.28,r*.55],14),rim);this.j.add(Z.ball([p[0],p[1],p[2]+r*.2],[r,r,r*.7],14),c);return this}
  bead(p,r,c){this.j.add(Z.ball(p,r,10),c);return this}}
const flat=(q,th,c)=>Z.puff(q,th,c);
/* 垂墜流蘇 */
const tassel=(K,p,l,c,r=.007)=>{K.g.add(Z.ball(p,r*1.1,10),G);K.c.add(Z.lathe([[r*.5,0],[r*1.05,-l*.15],[r*1.3,-l],[.0005,-l*1.02]].reverse(),{n:14,wob:[.12,7]}).p?Z.mv(Z.lathe([[.0005,-l*1.02],[r*1.35,-l],[r*1.05,-l*.15],[r*.4,0]],{n:14}),M.I,p):0,c)};
/* 花簪 */
const hairFlower=(K,az,el,r,cols,off=.030)=>{const[m,p]=onH(az,el,off);K.at(m,p,k=>{for(let l=0;l<3;l++)for(let i=0;i<6-l;i++){const R=r*(1-l*.28),an=(i+l*.5)*360/(6-l);k.c.add(Z.mv(Z.puff([[0,0],[R*.42,R*.45],[R*.34,R*.95],[0,R*.84],[-R*.34,R*.95],[-R*.42,R*.45]],R*.10,[0,R*.5]),Z.mm(Z.rz(an),Z.rx(18+l*22)),[0,0,l*R*.12]),cols[l%cols.length])}k.g.add(Z.ball([0,0,r*.30],r*.16,10),GL)})};
/* 等距串珠：f(-1～1)→位置，gap 珠距 */
const strand=(f,gap,fn)=>{let a=f(-1),d=0,k=0;fn(a,k++);for(let i=1;i<=600;i++){const b=f(i/300-1);d+=V.len(V.sub(b,a));a=b;if(d>=gap){d=0;fn(b,k++)}}};
const torus=(c,R,r)=>Z.grid(96,10,(u,v)=>{const a=u*TAU,b=v*TAU,q=R+r*Math.cos(b);return[c[0]+Math.sin(a)*q,c[1]+Math.cos(a)*q,c[2]+r*Math.sin(b)]},1);
const part=(m,o)=>({m,o});
const tx=(T,sat=.5,bump=.004,o={})=>{const[a,b]=T.up();return Object.assign({tex:a,mt:b,fab:[2,sat,0,bump]},o)};
const plain=(sat=.5,o={})=>Object.assign({fab:[1,sat,0,0]},o);
const rgb1=h=>[...A.hex(h),1];
const tint=(m,h)=>{const c=A.hex(h);for(let i=0;i<m.c.length;i+=4)for(let k=0;k<3;k++)m.c[i+k]*=c[k];return m};
const both=fn=>[fn(1),fn(-1)];
const poly2=p=>p;
/* 鏤刻金帶（腰帶、頸環） */
const goldBand=()=>{const t=new Tex(1024,128,'#e0a93e',.6);t.m.fillStyle='rgb(255,90,150)';t.m.fillRect(0,0,1024,128);for(const y of[8,120])t.gold(P(`M0 ${y}H1024`),9,GL);for(let i=0;i<8;i++){const x=i*128+64;t.goldF(circ(22,x,64),GL,4);t.fill(circ(13,x,64),i%2?'#6aa8ff':'#eef4ff',{h:.9,s:1});for(const s of[-1,1])t.at(x,64,0,[s,1],q=>{q.gold(curl(17,1.3,0),4,GL);q.at(44,0,0,1,z=>z.gold(curl(15,1.25,0),4.5,GL))})}return tx(t,1,.006)};
const sx_=J=>J.uaL[0]*.80;

/* ---------- 各套：cos/編號-名字.js，用到才抓；檔案內容是一個物件 ({n,leg,...,build(g){...}})，可以直接用下面 KIT 的所有東西 ---------- */
const CS=[null],KIT={A,V,M,ss,L,Tex,P,circ,poly,curl,flower,leaf,leafP,cloud,cloudP:L.cloudP,acanth,starP,hull,sheet,folds,knife,skirt,band,bodice,sleeve,mantle,ribbon,smooth2:L.smooth2,one,SK,rnd,mixc,mix,cl,Z,Bag,sd,onH,D,TAU,G,GL,SV,W_,HW,TH,torso,armX,armCut,two,S_,stand,Kit,flat,tassel,hairFlower,strand,torus,part,tx,plain,rgb1,tint,both,poly2,goldBand,sx_};
const FL=window.COS_FILES||{},WAIT={},ON=[];
const COS_B=window.COS_B,SRC={},DY=window.COS_DYE||{},add=(id,src,X)=>{if(!X)SRC[id]=src;const K=X?Object.assign({},KIT,X):KIT;CS[id]=new Function(...Object.keys(K),'return '+src.replace(/\s+$/,'').replace(/^(?:\s*\/\*[\s\S]*?\*\/)+\s*/,'')+'\n//# sourceURL=cos'+id+'.js')(...Object.values(K))};
/* 有這套就回 true；還沒抓就開始抓，抓好通知畫面重畫。離線時由 sw.js 的快取供應 */
function need(id){if(!id)return true;if(CS[id])return true;/* 編號 1000 以上＝原款換色：先要有原款的檔，再換色組一次 */const b=COS_B(id);if(id!==b){const k=(id-b)/1000,d=DY[b];if(!d||!need(b))return false;add(id,...A.costume.dyed(SRC[b],d[k*2-1],k===2?d[4]:''));return true}const f=FL[id];if(!f)return false;if(f.src){add(id,f.src);return true}
  if(!WAIT[id])WAIT[id]=fetch(f[0]+'?h='+f[1]).then(r=>{if(!r.ok)throw Error(f[0]);return r.text()}).then(s=>{add(id,s);ON.forEach(q=>q(id))}).catch(e=>{setTimeout(()=>{delete WAIT[id]},4000);console.warn('cos',e)});return false}
const load=id=>need(id)?Promise.resolve(true):(WAIT[COS_B(id)]||Promise.resolve()).then(()=>need(id));
A.costume={CS,Kit,KIT,need,load,add,has:id=>!!FL[COS_B(id)],on:f=>ON.push(f)};
const m2=(g,a,b)=>g==='m'?a:b;
/* ---------- 組一個穿整套華服的人 ---------- */
const CC=new Map();A.reset.push(()=>CC.clear());
/* 同一套有更細的就直接用；細的最多留 2 套、縮圖用的留 4 套，手機記憶體才夠 */
function get(id,g){const q=A.tq=A.tqMax||A.tqWant||.5;for(const z of[1,.75,.5,.25])if(z>=q){const h=id+g+z,v=CC.get(h);if(v){CC.delete(h);CC.set(h,v);return v}}const k=id+g+q;let v;const C=CS[id],O=C.build(g),BI=A.body.BI,gr=A.grip.prep(O,C,g,id);v={C,gr,q,parts:[],wear:O.wear||[],cov:O.cov,yk:O.yk,hair:O.hair,ho:O.ho};const mk=q=>{const o=Object.assign({bias:0},q.o),t=o.tex;delete o.tex;if(o.col1)tint(q.m,o.col1);const e=A.mesh(q.m,o);if(t){e.tex=t;e.keep=1}return e};O.forEach(q=>v.parts.push(mk(q)));if(O.head){const K=O.head(g);(Array.isArray(K)?K:K.out(A.body.HM)).forEach(q=>v.parts.push(mk(q)))}
  for(const w of v.wear)if(w[2]&&w[2].T){const[a,b]=w[2].T.T.up();w[2].kt=a;w[2].mt=b;w[2].kd=w[2].T.kd;delete w[2].T}
  CC.set(k,v);const mine_=()=>[...CC].filter(([,w])=>(w.q>.3)===(q>.3)).map(e=>e[0]);while(mine_().length>(q>.3?2:4)){const o=mine_()[0],q=CC.get(o);q.parts.forEach(p=>{if(p.tex)p.keep=0;if(p.o.mt)A.gl.deleteTexture(p.o.mt);A.free(p)});q.wear.forEach(w=>{if(w[2]&&w[2].kt){A.gl.deleteTexture(w[2].kt);A.gl.deleteTexture(w[2].mt)}});CC.delete(o)}return v}
function person(a,pose,ph,T){if(!need(a.cs))return null;const B=A.body,g=a.gd?'f':'m',K=get(a.cs,g),C=K.C,J=window.AVD3.H.j[g],CL=A.cloth;a=Object.assign({},a,{ht:0,bk:0,nk:0},C.base,K.hair);T=Object.assign({},T);if(K.cov)T.cov=K.cov;else T.cov=undefined;const P_=Object.assign({},B.poseOf(pose,ph,a.hd)),parts=[],w4=B.v4('#ffffff'),ones=h=>B.cols(Array(8).fill(B.v4(h)));
  /* 長裙：步伐收小；窄裙連站姿也收 */
  if(C.st)P_.st=C.st;if(C.ds)for(const k of['L','R'])if(P_[k])P_[k]=[P_[k][0]*C.ds,P_[k][1]*C.ds,0];
  const wear=K.wear.map(([n,o])=>[n,o]);let y0;const sh=C.sh,wl=wear.slice();if(sh)wl.push(['s_'+sh,{nk:1}]);
  K.wear.forEach(([n,o,s],i)=>{const q=B.garment(n,g,o),sink=n[0]==='t'?.014:0;parts.push(s.kt?{g:q,col:ones('#ffffff'),kd:s.kd,kt:s.kt,mt:s.mt,fab:[3,s.sat||.5,0,s.bump||.004],bias:s.bias||0,sink}:{g:q,col:ones(s.c),fab:[1,s.sat||.4,0,0],bias:s.bias||0,sink})});
  if(sh){const q=B.garment('s_'+sh,g,{nk:1});parts.push({g:q,col:ones(C.shc),fab:[1,1.1,0,0]});y0=q.y0}
  if(C.zori)y0-=.030;
  if(C.leg)wl.push(['b_slac',{}]);/* 裙子蓋住的腿不畫 */
  /* 自己選了手持物：那隻手改拿手持物，華服的道具收起來 */const gr=Object.assign({},K.gr);/* 叉腰的手先把道具收起來（掛在手上的盾、彩球除外） */for(const[s,q]of[['L',P_.r],['R',P_.l]])if(gr[s]&&gr[s].k!=='f'&&B.canon(q)[9]>.5)delete gr[s];if(a.hd)gr.L=Object.assign({hd:1},A.grip.hdSpec(a.hd));for(const s of['L','R'])if(gr[s]&&gr[s].k==='f'&&A.hip.STAY.has(window.COS_B(a.cs)))gr[s]=Object.assign({},gr[s],{stay:1});if(gr.L||gr.R)P_.grip=gr;const sk=B.skinMesh(g,wl,P_.grip),F=B.faceOf(a,{e:P_.e,b:P_.b,m:P_.m},T);if(y0===undefined)y0=sk.y0;const SKc=B.cols([B.v4(T.sk),w4,w4,w4,w4,w4,w4,w4]),so={shade:F.sh,olc:[.38,.22,.2],thr:.40};parts.push(Object.assign({g:sk,col:SKc,sink:K.wear.some(w=>w[0][0]==='t')?.022:0},so));F.forEach((q,i)=>parts.push(i===F.length-1?Object.assign({g:q,col:SKc},so):{g:q}));
  if(!a.hf&&!a.hb)parts.push({g:F.skull});B.hairOf(a,T).forEach(q=>parts.push(q.o.tie?{g:q,col:ones(C.tie||'#ffc84a')}:{g:q}));B.accOf(a,T,g,F,sk,K.wear[0]?B.garment(K.wear[0][0],g,K.wear[0][1]):B.garment('t_halt',g,{})).forEach(q=>parts.push({g:q}));
  let SH=A.shape(a);if(C.out)SH=Object.assign({},SH,{out:SH.out+C.out});const w=Math.max(0,SH.leg-1)*.62+Math.max(0,SH.X[0])*.10;for(const q of K.parts)parts.push(q.o.hipx?{g:q,wide:w}:{g:q});
  if(C.zori){if(!K.zo){const k=new Kit(),Fx=J.ftL,cx=(Fx[0]+J.toL[0])/2+.004,b=y0+.037,zf=m2(g,.205,.188),zb=m2(g,-.064,-.026),w=m2(g,.050,.043);k.c.add(Z.mv(Z.ext(Array.from({length:32},(_,i)=>{const t=i/32*TAU,c=Math.cos(t),s=Math.sin(t);return[s*w*(1+.10*c),((zf-zb)/2+.004)*Math.sign(c)*Math.abs(c)**.8]}),.028),Z.rx(-90),[cx,b-.014,(zf+zb)/2]),C.zori[1]);k.c.add(Z.tube([[cx-w*.96,b+.006,(zf+zb)/2],[cx-w*.55,b+.046,zf-.105],[cx,b+.050,zf-.070],[cx+w*.55,b+.046,zf-.105],[cx+w*.96,b+.006,(zf+zb)/2]],.0075,{n:26}),C.zori[0]);const l=k.out(B.BI.ftL),r_=k.out(B.BI.ftR).map(q=>{for(let i=0;i<q.m.p.length;i+=3){q.m.p[i]*=-1;q.m.n[i]*=-1}for(let i=0;i<q.m.f.length;i+=3){const t=q.m.f[i];q.m.f[i]=q.m.f[i+1];q.m.f[i+1]=t}return q});K.zo=[...l,...r_].map(q=>A.mesh(q.m,q.o))}K.zo.forEach(q=>parts.push({g:q}))}
  A.hip.set(P_,parts,g,SH,a.cs);const S=B.skel(g,SH,P_,-y0+(C.up||0));S.U=A.shapeU(SH);if(K.yk){const d=J.laL.map((v,i)=>v-J.uaL[i]),l=Math.hypot(...d),up=Math.max(...[[B.BI.uaL,1],[B.BI.uaR,-1]].map(([b,s])=>(S.B[b*12+4]*d[0]*s+S.B[b*12+5]*d[1]+S.B[b*12+6]*d[2])/l)),k=ss(-.15,.30,up);if(k>0)K.wear.forEach((w,i)=>{if(w[0][0]==='t')parts[i].yk=[...A.hex(K.yk),k]})}return{parts,sk:S,P:P_,U1:SH.Q?SH.Q[1]+SH.H[1]*.6:0}}
A.costume.person=person;
})();
