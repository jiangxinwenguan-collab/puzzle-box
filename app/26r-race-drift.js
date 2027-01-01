/* ===== 彎道流星（甩尾賽車） ===== */
const RC=(()=>{const {V,M,mb,rgb,lerp,sm,wrap,ENV,TAU}=RK;
const HW=7,WL=11.2,DS=2;/* 路半寬、護欄位置、取樣間隔（公尺） */
/* 十種場地：環境、草地色／材質、路色、路緣兩色、佈景 */
const TH=[
 {n:'翠丘草原',e:'day',g:'#6fb84a',gm:1,rd:'#5c6270',ka:'#e8402c',kb:'#f8f8f8',hl:'#5a9a40',props:['round','round','pine','bush','windmill','cow','barn','flower','flower','balloon']},
 {n:'珊瑚海岸',e:'sea',g:'#f2dca0',gm:9,rd:'#6a6a76',ka:'#1fa8c8',kb:'#ffffff',hl:'#8ac070',props:['palm','palm','palm','umbrella','rock','hut','boat','bush','light','balloon'],sea:1},
 {n:'赤砂峽谷',e:'desert',g:'#e0a860',gm:9,rd:'#7a6458',ka:'#f0b030',kb:'#5a3a28',hl:'#c87a48',props:['cactus','cactus','mesa','mesa','rock','rock','skull','tent','cactus2','balloon']},
 {n:'銀松雪嶺',e:'snow',g:'#f0f6ff',gm:6,rd:'#7c8aa0',ka:'#2f78d8',kb:'#ffffff',hl:'#dce8f8',props:['pines','pines','pines','snowman','rock2','cabin','pines','lamp','ice','balloon']},
 {n:'霓虹夜城',e:'night',g:'#2c2a4c',gm:2,rd:'#34344e',ka:'#ff3ca0',kb:'#38e8ff',hl:'#2a2450',props:['tower','tower','tower','neon','neon','lamp','sign','tower','holo','lamp'],neon:1},
 {n:'熔岩火山',e:'lava',g:'#4a3438',gm:5,rd:'#3c3438',ka:'#ff7a20',kb:'#ffe070',hl:'#3a2428',props:['spike','spike','rock3','lavap','spike','bones','rock3','torch','spike','torch'],lava:1},
 {n:'糖果樂園',e:'candy',g:'#ffc0dc',gm:0,rd:'#b06a58',ka:'#ff6aa8',kb:'#ffffff',hl:'#ffa8cc',props:['lolli','lolli','cane','donut','icecream','gummy','cane','cake','lolli','balloon']},
 {n:'楓紅古道',e:'dusk',g:'#a88a48',gm:1,rd:'#66605e',ka:'#c83a28',kb:'#f4e6c8',hl:'#a86a3a',props:['maple','maple','maple','gate','lantern','stone','maple','pagoda','bush2','lantern']},
 {n:'蘑菇森林',e:'day',g:'#4c9a5c',gm:1,rd:'#7a6a5a',ka:'#8a5ae0',kb:'#ffe9a8',hl:'#3c7a50',props:['shroom','shroom','shroom2','round','fern','fern','shroom2','stump','crystal','flower']},
 {n:'星塵月面',e:'night',g:'#8a88a8',gm:5,rd:'#4e5074',ka:'#ffd35a',kb:'#7a5ae0',hl:'#6a6890',props:['crater','crystal','crystal','rocket','dome','rock4','rock4','flag','sat','crystal'],neon:1}];
/* 路面高度與方向（可用小數索引） */
const at=(T,s)=>{const N=T.N,i=((Math.floor(s)%N)+N)%N,j=(i+1)%N,u=s-Math.floor(s);return{x:lerp(T.X[i],T.X[j],u),y:lerp(T.Y[i],T.Y[j],u),z:lerp(T.Z[i],T.Z[j],u),h:T.H[i]+wrap(T.H[j]-T.H[i])*u,k:lerp(T.K[i],T.K[j],u),sl:(T.Y[j]-T.Y[i])/DS}};
const pos=(T,s,l,h=0)=>{const a=at(T,s);return[a.x-Math.cos(a.h)*l,a.y+h,a.z+Math.sin(a.h)*l]};/* l>0 在右邊 */
/* ---------- 佈景零件：每個都往 B（mb）加，座標原點在地上。樹、石頭、動物是 Blender 算好的看板，建築是烘好貼圖的模型（tools/prop3d） ---------- */
const SP=(k,n,lo,hi,sw,dy,dr)=>(B,R)=>{const s=lo+R()*(hi-lo);B.spr(n>1?k+Math.floor(R()*n):k,s,sw||0,R()<.5,dy?dy+R()*dr:0)},MD=(k,g,n)=>(B,R)=>B.mdl(n?k+Math.floor(R()*n):k,null,g);
const PROP={
 round:SP('round',3,.8,1.15,.012),pine:SP('pine',2,.85,1.3,.007),pines:SP('pines',2,.85,1.3,.005),maple:SP('maple',2,.9,1.25,.012),palm:SP('palm',2,.9,1.2,.014),
 bush(B,R){B.spr(R()<.6?'bush0':'bush1',.9+R()*.5,.02,R()<.5)},bush2:SP('bush2',1,.9,1.35,.02),flower:SP('flower',2,1,1.45,.03),fern:SP('fern',1,1,1.5,.02),
 rock:SP('rock',1,.7,1.3),rock2:SP('rock2',1,.7,1.3),rock3:SP('rock3',1,.9,1.6),rock4:SP('rock4',1,.8,1.5),stump:SP('stump',1,.9,1.2),stone:SP('stone',1,.9,1.2),
 cow:SP('cow',1,1,1.15),snowman:SP('snowman',1,1,1.15),umbrella:SP('umbrella',1,1,1.1),tent:SP('tent',1,.9,1.1),skull:SP('skull',1,.9,1.3),bones:SP('bones',1,.9,1.3),
 cactus:SP('cactus',1,.75,1.2),cactus2:SP('cactus2',1,.8,1.3),mesa:SP('mesa',1,.8,1.5),spike:SP('spike',1,.7,1.3),ice:SP('ice',1,.8,1.3,-.15),crystal:SP('crystal',3,.7,1.2,-.4),
 lolli:SP('lolli',3,.75,1.1,.006),cane:SP('cane',1,.8,1.2),donut:SP('donut',1,.9,1.1),icecream:SP('icecream',1,.75,1),gummy:SP('gummy',1,.9,1.3),cake:SP('cake',1,1,1.2),
 shroom:SP('shroom',4,.6,1.2),shroom2(B,R){const m=B.m0;for(let i=0;i<4;i++){B.at(M.ch(m,M.T((R()-.5)*2.6,0,(R()-.5)*2.6)));PROP.shroom(B,()=>R()*.4);B.at(m)}},
 lantern:SP('lantern',1,.9,1.1,-.2),lamp:SP('lamp',1,1,1.1,-.25),torch:SP('torch',1,.9,1.1,-.5),rocket:SP('rocket',1,.9,1.1),dome:SP('dome',1,.9,1.2),flag:SP('flag',1,1,1.1),sat:SP('sat',1,.9,1.1),
 balloon:SP('balloon',2,.8,1.1,0,10,14),
 barn:MD('barn'),hut:MD('hut'),boat:MD('boat'),light:MD('light'),cabin:MD('cabin'),gate:MD('gate'),pagoda:MD('pagoda'),
 windmill(B,R){B.mdl('wind');B.mdl('sail',M.ch(M.T(0,6.35,2.05),M.R([0,0,1],R()*6)))},
 tower(B,R){B.mdl('tower'+Math.floor(R()*3),M.S(.9+R()*.35,.8+R()*.5,.9+R()*.35),.55)},neon:MD('neon',.7,2),sign(B,R){PROP.neon(B,R)},
 holo(B,R){B.mat(7).cyl(0,.3,0,1.3,.6,'#4a4e78');B.mat(4).torus(0,3,0,1.4,.07,'#38e8ff','z',22,5).torus(0,3,0,1.4,.07,'#ff3ca0','x',22,5).torus(0,3,0,1.4,.07,'#ffd35a','y',22,5).ball(0,3,0,.5,.5,.5,'#ffffff',10)},
 lavap(B,R){const r=2+R()*2;B.mat(4).lathe(0,.12,0,[[r,0],[1e-3,.02]],'#ff6a1a',14).lathe(0,.15,0,[[r*.6,0],[1e-3,.02]],'#ffc040',12);B.mat(5).torus(0,.1,0,r,.35,'#2c2024','y',14,5)},
 crater(B,R){const r=2.5+R()*2;B.mat(5).torus(0,-.1,0,r,.7,'#a09ec0','y',20,6).lathe(0,.05,0,[[r*.8,0],[1e-3,-.02]],'#6a6888',16)}
};
/* 觀眾席：椅子、會歡呼的觀眾、遮棚 */
const stand=(B,R)=>{const m0=B.m0;B.mat(0);for(let i=0;i<5;i++)B.box(0,.5+i*.75,-i*1.15,16,1+i*1.5>1?1:.8,1.2,i%2?'#8f98ac':'#7e879c');for(let i=0;i<5;i++)for(let k=0;k<20;k++){const x=-7.7+k*.81,y=1+i*.75,z=-i*1.15;B.mat(0).box(x,y+.12,z-.38,.6,.55,.07,i%2?'#2f5aa8':'#2a4f96').box(x,y-.02,z-.16,.6,.07,.44,i%2?'#3a68ba':'#335da8');if(R()<.1)continue;B.at(M.ch(m0,M.T(x+(R()-.5)*.14,y-.02,z+.12)));B.fan(R()*48|0,1.55+R()*.2);B.at(m0)}
  [-8,8].forEach(x=>B.mat(7).cyl(x,3.6,-5,.14,7.2,'#8a92a8','y',undefined,7).cyl(x,3.4,.4,.14,6.8,'#8a92a8','y',undefined,7));B.mat(0).box(0,7,-2.3,17,.2,7,'#e84a4a').box(0,6.7,1.2,17,.7,.12,'#ffffff')};
/* 各場地路邊長什麼：g 草色、f 花色、s 石頭色、r 石頭比例 */
const VG=[{g:'#4f9a34',f:['#ff8ab8','#ffffff','#ffd84a','#c88aff'],s:'#a8a498',r:.12},{g:'#8ab05a',f:['#ff7a5a','#ffffff'],s:'#fff0e0',r:.55},{g:'#a89a4a',f:['#ff5a8a'],s:'#b87a4a',r:.6},{g:'#c8dcd8',f:['#8ac8ff'],s:'#ffffff',r:.6},{k:'gem',f:['#ff3ca0','#38e8ff','#8a5aff']},{k:'rock',s:'#5a4448'},{g:'#ff8ac8',f:['#ffe86a','#8ae8ff','#ffffff'],s:'#fff0fa',r:.35},{g:'#a88a30',f:['#ff6a2a','#e83a2a','#ffc83a'],s:'#8a8478',r:.2},{g:'#3a8a50',f:['#ff6a8a','#8ae8ff','#ffffff'],s:'#8a94a0',r:.15},{k:'gem',f:['#ffd35a','#8a7aff','#6ae8ff']}];
const RV=[{n:'胖達',c:'#4a4a58',f:'#ffffff',t:'bear',p:0},{n:'咪嚕',c:'#ff8a3a',f:'#ffb060',t:'cat',p:1},{n:'呱呱',c:'#4ac85a',f:'#7ae07a',t:'frog',p:2},{n:'企丸',c:'#3a6ae0',f:'#2c3a60',t:'penguin',p:3},{n:'兔莉',c:'#ff7ab8',f:'#fff0f6',t:'rabbit',p:1},{n:'鐵罐',c:'#8a94a8',f:'#c8d2e4',t:'robot',p:2},{n:'獅達',c:'#e8a82a',f:'#ffcf6a',t:'lion',p:0}];/* p：0 穩健 1 愛抄捷徑 2 愛擋路 3 甩尾高手 */
function driver(t,c,f){const B=mb();B.mat(0).lathe(0,.55,-.12,[[.3,0],[.34,.25],[.24,.55],[.1,.6]],c,12);[-1,1].forEach(s=>{B.ball(s*.3,1,.02,.11,.12,.2,c,8).ball(s*.23,1.02,.22,.09,.09,.1,'#ffffff',8)});B.box(0,.95,.12,.12,.34,.06,'#ffffff');
  const y=1.5,z=-.1;B.ball(0,y,z,.42,.4,.4,f,16);const eye=(sx,sy)=>[-1,1].forEach(s=>B.ball(s*(sx||.16),y+(sy||.05),z+.36,.065,.09,.04,'#1a1424',8).ball(s*(sx||.16)+.02,y+(sy||.05)+.03,z+.4,.022,.028,.015,'#ffffff',5));
  if(t==='bear'){[-1,1].forEach(s=>B.ball(s*.3,y+.33,z,.14,.14,.09,'#2a2a36',9).ball(s*.17,y+.04,z+.32,.12,.14,.08,'#2a2a36',9));eye();B.ball(0,y-.1,z+.4,.06,.04,.04,'#1a1424',7)}
  else if(t==='cat'){[-1,1].forEach(s=>B.cone(s*.25,y+.28,z,.14,.28,f,6).cone(s*.25,y+.28,z+.04,.08,.2,'#ffb8c0',6));eye();B.ball(0,y-.08,z+.4,.04,.03,.03,'#ff7a8a',6);for(let i=0;i<3;i++)B.box(0,y+.36-i*.02,z-.05-i*.13,.3,.05,.05,'#d8702a')}
  else if(t==='frog'){[-1,1].forEach(s=>B.ball(s*.22,y+.34,z+.12,.15,.15,.15,f,10).ball(s*.22,y+.36,z+.22,.1,.11,.08,'#ffffff',9).ball(s*.22,y+.36,z+.29,.05,.06,.03,'#1a1424',7));B.box(0,y-.12,z+.37,.3,.03,.04,'#2a6a3a')}
  else if(t==='penguin'){B.ball(0,y-.04,z+.12,.32,.3,.32,'#ffffff',12);eye(.14,.06);B.ball(0,y-.06,z+.44,.09,.05,.1,'#ffa030',7)}
  else if(t==='rabbit'){[-1,1].forEach(s=>B.ball(s*.16,y+.6,z-.05,.09,.34,.07,f,9).ball(s*.16,y+.6,z,.05,.25,.04,'#ff9ab8',8));eye();B.ball(0,y-.08,z+.4,.04,.03,.03,'#ff7a9a',6)}
  else if(t==='robot'){B.mat(7).box(0,y,z,.74,.62,.66,f,.92,.92);B.mat(4).box(0,y+.04,z+.34,.52,.18,.04,'#5af0ff');B.mat(7).cyl(0,y+.45,z,.03,.3,'#8a94a8','y',undefined,6);B.mat(4).ball(0,y+.62,z,.07,.07,.07,'#ff5a5a',7);B.mat(0)}
  else if(t==='lion'){for(let i=0;i<11;i++){const a=i/11*TAU;B.ball(Math.cos(a)*.4,y+Math.sin(a)*.4,z-.06,.17,.17,.16,'#c8702a',8)}B.ball(0,y,z+.08,.36,.35,.34,f,14);eye();B.ball(0,y-.08,z+.42,.06,.045,.04,'#6a3420',7)}
  else{/* 玩家：安全帽 */B.mat(7).ball(0,y+.02,z,.46,.45,.46,c,18).box(0,y+.12,z+.02,.12,.74,.88,'#ffffff',.6,.6);B.mat(7).ball(0,y-.01,z+.16,.36,.2,.34,'#1c2a4a',14);B.mat(4).box(-.12,y+.06,z+.49,.18,.035,.02,'#c8f0ff');B.mat(0)}
  return B}
return{DS,TH,at,pos,RV,PROP,driver,stand,VG}})();
