/* ===== 16 竹林清風｜魏晉寬袖長衫（中國・魏晉），普通 =====
   依據：寬大鬆垮、袖子很寬，文士領口敞開；漆紗籠冠平頂、兩側垂耳、下面繫帶。全身素色，只有衣緣換色。 */
({n:'竹林清風',leg:1,st:.6,ds:.5,out:10,sh:'snea',shc:'#4a463e',base:{},build(g){const c=tl(g),{ny,hy,m}=c,A1='#c9cfb8',E='#6c7a62',W='#f4f0e4';
  top(c,{id:'wj',col:W,v:.17,vw:.062,arm:1});cross(c,[[W,.036,.016],[E,.046,-.010]],{deep:.32,off:.020});
  c.O.push(part(bodice(g,th=>ny-.02-(Math.abs(th)<70?.34*(1-Math.abs(th)/70)**1.0:0),()=>hy+.10,.012,{nu:121}),plain(.4,{col1:A1})));
  skirtT(c,{col:A1,grad:[[0,A1],[1,'#aab498']],H:1024,y0:hy+.14,y1:-.84,off:.020,hem:m?[.36,.33]:[.34,.31],pw:.85,fold:th=>folds(th,9,4),am:.026,lin:'#dfe2d2',paint:(T,w,h)=>{T.rect(0,h-70,w,70,E);const x=w*.42;T.line(P(`M${x} 0V${h}`),46,E)}});
  sleeveT(c,{H:1400,col:A1,grad:[[0,A1],[1,'#aab498']],r:[m?.084:.070,.082],dp:m?.60:.55,at:.18,full:.66,wob:.018,wn:12,lin:'#dfe2d2',paint:(T,w,h)=>T.rect(w-92,0,92,h,E)});
  sash(c,hy+.135,.050,'#55614d',{off:.030});for(const[x,l]of[[.018,.44],[-.020,.36]])drop(c,x,hy+.12,hy-l,.030,'#55614d',{off:.045,out:.11,dx:x*.6});
  c.O.cov=[7,15,.012];c.O.head=g=>{const k=new Kit();for(const s of[-1,1])k.c.add(Z.tube([[s*.112,1.455,.030],[s*.085,1.385,.055],[s*.020,1.345,.075]],.0030,{n:16}),'#26241f');
    return hats([hat(g,[[.02,.158],[.98,.156],[1.02,.150],[1.04,.085],[1.07,.012]],'#2a2823',{hard:1,sheen:.9,tilt:-6}),part(sheet(31,8,(u,v)=>{const s=u<.5?-1:1,t=(u<.5?u*2:(u-.5)*2)-.5,a=(90+t*56)*D*s;return{p:[Math.sin(a)*.128,1.508-v*.075*Math.cos(t*2.2),-.02+Math.cos(a)*.140],w:one(A.body.HM),o:[0,1.47,-.02],uv:[u,v]}},{hole:i=>i===15}),plain(.9,{col1:'#2a2823'}))],k)};
  return c.O}})
