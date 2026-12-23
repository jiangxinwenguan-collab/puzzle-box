/* ===== 動漫立體人偶（七）：身材曲線。用一個「空間變形」同時推身體、衣服、項鍊背飾，所以衣服永遠跟著身形走（著色器裡的 wp 要跟這裡的 warp 一樣） ===== */
(()=>{
const A=window.AV3_,ss=A.ss,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
/* 每個身形的高度位置：臀、腰、胸、肩、脖子；胸部中心 x,y */
const LV={m:{y:[.07,.20,.38,.487,.575],b:[.062,.385]},f:{y:[.0,.165,.30,.382,.455],b:[.066,.275]}};
const KEYS=['wh','ww','ws','wb','wa','wp','wr','wl','wg'],C=new Map();
/* 拉桿（0～100，50 是原本的樣子）→ 變形參數 */
function shape(a){const g=a.gd?'f':'m',v=KEYS.map(k=>cl(((a[k]===undefined?50:a[k])-50)/50,-1,1)),id=g+v.join();let S=C.get(id);if(S)return S;const[h,w,s,b,wa,hp,ar,lg,ll]=v,p=(x,lo,hi)=>x<0?x*lo:x*hi,L=LV[g],f=g==='f';
  S={id,g,Y:L.y,b:L.b,k:1+p(h,.095,.066),ll:1+p(ll,.09,.085),
    X:[p(w,.13,.26)+p(hp,.15,f?.24:.20),p(w,.12,.42)+p(wa,f?.17:.18,.24),p(w,.11,.20)+p(b,.06,.09),p(w,.006,.012)+p(s,.028,f?.030:.036)],
    Z:[p(w,.12,.24)+p(hp,.08,.12),p(w,.12,.34)+p(wa,.09,.15),p(w,.11,.20)+p(b,.07,.09),p(b,f?.030:.014,f?.030:.022)+p(w,.004,.008)],
    E:[Math.max(0,w)*.038+Math.max(0,wa)*.014,p(hp,.014,.030)+p(w,.006,.010)],
    arm:1+p(w,.16,.28)+p(ar,.22,.34),leg:1+p(w,.13,.18)+p(lg,.17,.24)};
  /* 好幾項一起拉到底時收斂，免得過頭 */
  S.arm=cl(S.arm,.70,1.48);S.leg=cl(S.leg,.76,1.34);for(let i=0;i<3;i++){S.X[i]=cl(S.X[i],-.24,.52);S.Z[i]=cl(S.Z[i],-.18,.44)}
  S.on=v.some(x=>x);
  /* 身體變寬時，垂下的手跟著張開；肚子胸部變厚時，放在身前的手往前 */
  const xo=y=>warp(S,[.15,y,.02])[0]-.15,sh=warp(S,[f?.141:.19,L.y[3],.015])[0]-(f?.141:.19);
  S.out=Math.max(0,Math.max(xo(L.y[0]),xo(L.y[1])*.6)-sh+(S.arm-1)*.03+(S.leg-1)*.03)/.42*57.3;S.fwd=Math.max(0,warp(S,[0,L.y[1]+.03,.115])[2]-.115,(warp(S,[L.b[0],L.b[1],.12])[2]-.12)*.8);
  if(C.size>60)C.clear();C.set(id,S);return S}
function warp(S,q){const[x,y,z]=q,Y=S.Y,X=S.X,Z=S.Z,a=ss(Y[0],Y[1],y),b=ss(Y[1],Y[2],y),c=1-ss(Y[2],Y[4],y),d=ss(Y[0]-.36,Y[0]-.02,y),ax=(X[0]+(X[1]-X[0])*a+(X[2]-X[1])*b)*c*d,az=(Z[0]+(Z[1]-Z[0])*a+(Z[2]-Z[1])*b)*c*d,sg=Math.sign(x),u=Math.abs(x),e=(v,s)=>Math.exp(-v*v/(s*s));
  return[x+cl(x,-.2,.2)*ax+sg*X[3]*ss(.05,.17,u)*ss(Y[1],Y[3],y),y,z+cl(z-.02,-.13,.13)*az+Z[3]*e(u-S.b[0],.058)*e(y-S.b[1],y<S.b[1]?.050:.075)*ss(.02,.09,z)+S.E[0]*e(x,.115)*e(y-(Y[0]+Y[1])*.5-.01,.10)*ss(.0,.09,z)-S.E[1]*e(u-.065,.065)*e(y-Y[0]+.01,.075)*ss(.0,.06,-z)]}
A.shape=shape;A.warp=warp;A.shapeKeys=KEYS;
/* 送進著色器的 5 組數字 */
A.shapeU=S=>new Float32Array([...S.Y.slice(0,4),...S.X,...S.Z,...S.b,...S.E,S.Y[4],S.on?1:0,0,0]);
})();
