/* 人物圖：NODE 掛 playwright。node tools/sect/bake.js 輸出夾 [名字…]；先把合輯打成 /tmp/w/one.html（cast.js 的做法），圖由合輯自己的立體人偶算
   每人兩張：<代號>-f.png 四種表情（平笑怒驚）、<代號>-b.png 六個全身動作（站 守 打 痛 樂 走） */
const H=require('/mnt/project-files/sect/tools/h.js'),fs=require('fs'),J=JSON.parse(fs.readFileSync(__dirname+'/cast.json','utf8'));
const ID={賀:'he',鐵:'tie',數:'shu',豆:'dou',辣:'la',千:'qian',更:'geng',柳:'liu',歸:'gui',頂:'ding',主:'zhu',金:'jin',影:'ying',絕:'jue',痞:'pi',賊:'zei',鏢:'biao',琴:'qin',債:'zhai',教:'jiao'};
const [,,out,...who]=process.argv,S=+process.env.S||1,A=+process.env.ANG||-28;fs.mkdirSync(out,{recursive:true});
(async()=>{let s=fs.readFileSync('/tmp/w/one.html','utf8');if(!s.includes('window.__lk=')){s=s.replace('window.AV={open,','window.__lk=lookT;window.__nm=norm;window.AV={open,');fs.writeFileSync('/tmp/w/one.html',s)}
const q=await H.open();await q.p.evaluate(async()=>{for(let i=0;i<100&&!(window.AV3&&AV3.ok());i++)await new Promise(r=>setTimeout(r,200));AV3.view.talk={y:1.36,hh:.40};COS_DYE[138]=['','C1=c86a58 C2=8e2f2a C3=4a1c1e','',''];AV3_.costume.on(()=>{})});
for(const n of who.length?who:Object.keys(J)){const u=await q.p.evaluate(async({n,o,S,A})=>{const C=AV3_.costume,b0={gl:0,hs:0,mk:0,fc:-1,bc:-1,bp:0,ea:0,nk:0,fh:0,hd:0,sz:0},bad=[];if(n==='鐵')o.a.cs=1138;const a0=__nm(Object.assign({},b0,o.a));C.need(a0.cs);for(let k=0;k<80&&!C.CS[a0.cs];k++)await new Promise(r=>setTimeout(r,100));if(!C.CS[a0.cs])bad.push(a0.cs);
AV3.view.talk=o.v||{y:1.41,hh:.45};const sh=(L,w,h,view)=>{const W=document.createElement('canvas');W.width=L.length*w;W.height=h;const x=W.getContext('2d');L.forEach((l,i)=>{const a=__nm(Object.assign({},b0,o.a,l.x||{})),r=AV3.render(a,__lk(a),{pose:l.p||'idle',ph:l.ph||0,ang:l.g,view,w,h});x.drawImage(r,i*w,0,w,h)});return W.toDataURL('image/png')};
const f=sh([{},{x:o.x.笑},{x:o.x.怒},{x:o.x.驚}].map(l=>({...l,g:-12})),360*S,420*S,'talk'),b=sh([{p:'idle'},{p:'guard'},{p:'atk',ph:.5},{p:'hurt',x:o.x.驚},{p:'cheer',x:o.x.笑,ph:.25},{p:'walk',ph:.25}].map(l=>({...l,g:A})),340,520,'full');return[f,b,bad]},{n,o:J[n],S,A});
fs.writeFileSync(`${out}/${ID[n]}-f.png`,Buffer.from(u[0].split(',')[1],'base64'));fs.writeFileSync(`${out}/${ID[n]}-b.png`,Buffer.from(u[1].split(',')[1],'base64'));if(u[2].length)console.log(n,u[2])}
console.log(q.er.slice(0,3));await q.close()})().catch(e=>{console.log(e);process.exit(1)});
