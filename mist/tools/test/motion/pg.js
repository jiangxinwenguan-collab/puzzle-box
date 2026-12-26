// 開一個有 AV3_ 的頁面；run(fn,arg)
const {chromium}=require('playwright'),cp=require('child_process'),fs=require('fs');
exports.go=async(fn,arg,o={})=>{const h=require('../tools/mg.js');const f=o.file||'/tmp/mist/one.html';if(!o.nobuild&&!process.env.NB)h.build(f);const {b,p,errs}=await h.open({vp:{width:400,height:400},file:f});await p.evaluate(()=>{window.J=s=>__E1(s);window.requestAnimationFrame=()=>1;
 const V=AV3_.V,H=AVD3.H.j.m,BI=AV3_.body.BI,D=180/Math.PI;
 const FL={};const cc=document.createElement('canvas');window.floorOf=cv=>{if(FL[cv]===undefined){const X={out:{},ch:1,cv,hd:0,view:'cb'};AV.poseTo(AV3.PRE[0].a,AV3_.moves.fromKey(AV3_.moves.key('idle',0),0),0,cc,8,8,1,1,X);const K=AV3_.moves.key('idle',0);const LN=(H.ulL[1]-H.ftL[1])*AV3_.chibi.shape(cv).ll;FL[cv]=X.out.S.pt('ftL',H.ftL)[1]-H.ftL[1]-K[13]*LN}return FL[cv]};
 window.sk=(P0,cv,hd)=>{const P=Object.assign({},AV3_.body.poseOf('idle',0,hd),P0);if(hd)P.grip={L:Object.assign({hd:1,at:[.040,.034]},AV3_.grip.hdSpec(hd))};const S=AV3_.body.skel('m',AV3_.chibi.shape(cv),P,floorOf(cv)),B=S.B,g=b=>S.pt(b,H[b]),ang=(a,b,c)=>{const u=V.nz(V.sub(a,b)),w=V.nz(V.sub(c,b));return 180-Math.acos(Math.max(-1,Math.min(1,V.dot(u,w))))*D};
  const o={};for(const s of['L','R']){o['k'+s]=ang(g('ul'+s),g('ll'+s),g('ft'+s));o['e'+s]=ang(g('ua'+s),g('la'+s),g('ha'+s));o['f'+s]=g('ft'+s);o['h'+s]=g('ha'+s);o['s'+s]=g('ua'+s);o['u'+s]=g('ul'+s)}o.hip=g('hip');o.leg=V.len(V.sub(g('ulL'),g('llL')))+V.len(V.sub(g('llL'),g('ftL')));o.S=S;return o}});
 const r=await p.evaluate(fn,arg);if(errs.length)console.log('ERR',errs);if(o.after)await o.after(p);await b.close();return r};
exports.img=(f,u)=>fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));
