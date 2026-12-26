// node folk.js cv,cv ang,ang out w h [t]
const [,,cs,as,out,w=420,h=600,t='1']=process.argv;
require('./mg.js').run({width:400,height:700},1,async(p,shot,errs)=>{
 const r=await p.evaluate(([cs,as,w,h,t])=>{const O=document.createElement('canvas');O.width=w*as.length;O.height=h*cs.length;const x=O.getContext('2d');x.fillStyle='#dfe8ee';x.fillRect(0,0,O.width,O.height);const c=document.createElement('canvas');try{cs.forEach((cv,j)=>as.forEach((a,i)=>{const s=AV.poseTo(AV3.PRE[0].a,AV3_.chibi.folk.idle(cv,t),a,c,w,h,1.12,2,{ch:1,cv,view:'cb',z:.94,rim:.5});x.drawImage(s,i*w,j*h)}))}catch(e){return'E'+e.stack}return O.toDataURL('image/png')},[cs.split(',').map(Number),as.split(',').map(Number),+w,+h,+t]);
 if(r[0]==='E')console.log(r);else require('fs').writeFileSync(out,Buffer.from(r.split(',')[1],'base64'))},{nobuild:process.env.NB});
