/* ===== 動漫立體人偶（七）：身材曲線。用一個「空間變形」同時推身體、衣服、項鍊背飾，所以衣服永遠跟著身形走（著色器裡的 wp 要跟這裡的 warp 一樣） ===== */
(()=>{
const A=window.AV3_,ss=A.ss,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
/* 每個身形的高度位置：臀、腰、胸、肩、脖子；胸部中心 x,y */
const LV={m:{y:[.07,.20,.38,.487,.575],b:[.062,.385]},f:{y:[.0,.165,.30,.382,.455],b:[.066,.275]}};
const KEYS=['wh','ww','wd','wn','wj','ws','wb','wy','wa','wp','wu','wr','we','wm','wk','wl','wc','wg','wf'],C=new Map();
/* 拉桿（0～100，50 是原本的樣子）→ 變形參數 */
function shape(a){const g=a.gd?'f':'m',v=KEYS.map(k=>cl(((a[k]===undefined?50:a[k])-50)/50,-1,1)),[hw,ho,qr,qw,qh,qt,qb]=['fw','fo','qr','qw','qh','qt','qb'].map(k=>cl(((a[k]===undefined?50:a[k])-50)/50,-1,1)),id=[g,...v,hw,ho,qr,qw,qh,qt,qb].join()+(a.cb?'c':'');let S=C.get(id);if(S)return S;const[h,w,hd,nk,nl,s,b,by,wa,hp,bu,ar,fa,al,hn,th,cf,ll,ft]=v,p=(x,lo,hi)=>x<0?x*lo:x*hi,L=LV[g],f=g==='f';
  S={id,g,Y:L.y,b:L.b,k:1+p(h,.12,.066),ll:1+p(ll,.12,.10),hd:1+p(hd,.17,.22),nk:1+p(nk,.20,.24)+p(w,.05,.10),nl:p(nl,.028,.034),
    X:[p(w,.14,.28)+p(hp,.18,f?.28:.24),p(w,.13,.44)+p(wa,f?.20:.21,.28)+p(by,.0,.05),p(w,.12,.21)+p(b,.07,.11),p(w,.006,.012)+p(s,.034,f?.036:.043)],
    Z:[p(w,.12,.24)+p(hp,.08,.12),p(w,.12,.34)+p(wa,.10,.16),p(w,.11,.20)+p(b,.08,.10),p(b,f?.032:.016,f?.034:.026)+p(w,.004,.008)],
    E:[Math.max(0,w)*.036+Math.max(0,wa)*.008+p(by,.012,.060),p(hp,.006,.014)+p(w,.006,.010)+p(bu,.018,.034)],
    arm:1+p(w,.16,.28)+p(ar,.25,.40),fa:1+p(w,.12,.20)+p(fa,.24,.38),al:1+p(al,.13,.14),hn:1+p(hn,.22,.32)+p(w,.02,.05),
    leg:1+p(w,.13,.18)+p(th,.20,.28),cf:1+p(w,.09,.13)+p(cf,.20,.30),ft:1+p(ft,.18,.30),
    /* 整顆頭：[左右寬, 額頭高]，頭髮、帽子、眼鏡一起跟著 */
    H:[1+p(hw,.10,.12),p(ho,.12,.18)],
    /* 頭型：[頭寬, 頭頂高, 頭頂寬窄, 後腦]；「圓長」同時動前兩項 */
    Q:[cl(p(qw,.13,.16)-p(qr,.07,.06),-.17,.20),cl(p(qh,.34,.46)+p(qr,.22,.34),-.46,.66),p(qt,.24,.17),p(qb,.42,.50)]};
  /* 好幾項一起拉到底時收斂，免得過頭 */
  S.arm=cl(S.arm,.66,1.55);S.fa=cl(S.fa,.68,1.5);S.leg=cl(S.leg,.72,1.38);S.cf=cl(S.cf,.72,1.38);for(let i=0;i<3;i++){S.X[i]=cl(S.X[i],-.27,.56);S.Z[i]=cl(S.Z[i],-.19,.46)}
  S.on=v.some(x=>x);
  /* 可愛版（cb）：比例照 RO 角色圖量的（含頭髮約 3.6 頭身：頭 28%、軀幹 37%、腿 36%，肩寬約等於頭寬，靴子和手偏大）；骨架和動作都沿用同一套 */
  if(a.cb){const C={hd:1.3,hw:1.2,ts:.78,tw:.84,ll:.53,leg:.88,cf:.95,ft:1.2,al:.72,arm:.86,fa:.98,hn:1.15,nk:.8,fx:.8,gs:.53};S.hw=C.hw;S.cb=1;S.hd*=C.hd;S.ts=C.ts;S.tw=C.tw;S.ll=C.ll;S.leg*=C.leg;S.cf*=C.cf;S.ft*=C.ft;S.al*=C.al;S.arm*=C.arm;S.fa*=C.fa;S.hn*=C.hn;S.nk*=C.nk;S.nl-=.03;S.fx=C.fx;S.gs=C.gs}
  /* 身體變寬時，垂下的手跟著張開；肚子胸部變厚時，放在身前的手往前 */
  const xo=y=>warp(S,[.15,y,.02])[0]-.15,sh=warp(S,[f?.141:.19,L.y[3],.015])[0]-(f?.141:.19);
  S.out=Math.max(0,Math.max(xo(L.y[0]),xo(L.y[1])*.6)-sh+(S.arm-1)*.03+(S.leg-1)*.03+(S.hn-1)*.03)/.42*57.3;S.fwd=Math.max(0,warp(S,[0,L.y[1]+.03,.115])[2]-.115,(warp(S,[L.b[0],L.b[1],.12])[2]-.12)*.8);
  if(C.size>60)C.clear();C.set(id,S);return S}
function warp(S,q){const[x,y,z]=q,Y=S.Y,X=S.X,Z=S.Z,a=ss(Y[0],Y[1],y),b=ss(Y[1],Y[2],y),c=1-ss(Y[2],Y[4],y),d=ss(Y[0]-.36,Y[0]-.02,y),ax=(X[0]+(X[1]-X[0])*a+(X[2]-X[1])*b)*c*d,az=(Z[0]+(Z[1]-Z[0])*a+(Z[2]-Z[1])*b)*c*d,sg=Math.sign(x),u=Math.abs(x),e=(v,s)=>Math.exp(-v*v/(s*s));
  return[x+cl(x,-.2,.2)*ax+sg*X[3]*ss(.05,.17,u)*ss(Y[1],Y[3],y),y,z+cl(z-.02,-.13,.13)*az+Z[3]*e(u-S.b[0],.058)*e(y-S.b[1],y<S.b[1]?.050:.075)*ss(.02,.09,z)+S.E[0]*e(x,.115)*e(y-(Y[0]+Y[1])*.5-.01,.10)*ss(.0,.09,z)-S.E[1]*e(u-.065,.065)*e(y-Y[0]+.01,.075)*ss(.0,.06,-z)]}
/* 跟著色器同一套頭型變形，給「用手捏」的控制點算位置 */
A.headWarp=(S,[x,y,z])=>{const H=S.H,Q=S.Q,k=1+Q[2]*ss(1.49,1.64,y);return[x*(1+(H[0]-1)*ss(1.345,1.395,y))*(1+Q[0]*ss(1.425,1.53,y))*k,y+Math.max(0,y-1.455)*H[1]+Math.max(0,y-1.49)*Q[1],z*k-Q[3]*cl(-z-.02,0,.12)*ss(1.35,1.45,y)]};
A.shape=shape;A.warp=warp;A.shapeKeys=KEYS;
/* 送進著色器的 6 組數字 */
A.shapeU=S=>new Float32Array([...S.Y.slice(0,4),...S.X,...S.Z,...S.b,...S.E,S.Y[4],S.on?1:0,...S.H,...S.Q]);
})();
