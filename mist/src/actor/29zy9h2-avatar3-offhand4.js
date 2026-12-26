/* ===== 可愛版人物：雙刀、拳套另一隻手的那一把 ===== 主手的在 29zy6b；這裡把同一個造型放到另一隻手上。 */
(()=>{const A=window.AV3_,{V}=A,C=A.chibi,old=C.person,KEEP=new Map(),TWO={99:1,100:1,101:1,104:2};A.reset.push(()=>KEEP.clear());
/* 1＝刀：刃從拳頭上面伸出去；2＝拳套：順著前臂往前 */
const make=(hd,q)=>{const S=A.acc.shapes,B=new A.acc.Bag(),J=window.AVD3.H.j.m,ha=J.haR,w=V.nz(V.sub(J.eR,ha)),td=V.nz(V.sub(J.thR,ha)),n=V.nz(V.cr(w,td)),up=TWO[hd]===2?w.map(v=>-v):V.nz(V.sub(td,w,.35)),x=V.nz(V.cr(up,TWO[hd]===2?td:n)),z=V.nz(V.cr(x,up)),m=[x[0],up[0],z[0],x[1],up[1],z[1],x[2],up[2],z[2]],at=V.add(ha,w,TWO[hd]===2?-.125:-.045),b0=B.add.bind(B);
 B.add=(g,c)=>{b0(g,c);const o=B.o[B.o.length-1];if(o)o[0]=S.mv(o[0],m,at);return B};A.acc.more[hd](B,q);return B.out(A.body.BI.haR).map(g=>A.mesh(g.m,g.o))};
C.person=(a,pose,ph,T)=>{const r=old(a,pose,ph,T);if(TWO[a.hd]){const q=a.gx&&a.gx.w&&C.gearLook?C.gearLook(a.gx.w):null,k=a.hd+'|'+(q?a.gx.wk:'');let v=KEEP.get(k);if(!v){v=make(a.hd,q);KEEP.set(k,v);if(KEEP.size>6){const o=KEEP.keys().next().value;KEEP.get(o).forEach(A.free);KEEP.delete(o)}}v.forEach(g=>r.parts.push({g,shade:[.62,.52,.58],olc:[.28,.18,.16],thr:.46,recv:0}))}return r}})();
