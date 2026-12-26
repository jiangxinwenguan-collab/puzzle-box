/* 產生試玩頁：node mist/tools/trial/mk.js <輸出資料夾> → index.html＋app.js（給 Artifact 用；入口選單在 lobby.js） */
const fs=require('fs'),cp=require('child_process'),path=require('path'),out=process.argv[2];fs.mkdirSync(out,{recursive:true});const f=out+'/index.html';
cp.execFileSync('node',[path.join(__dirname,'../build.js'),'--bundle',f]);let s=fs.readFileSync(f,'utf8');const a=s.lastIndexOf('<script>',s.indexOf('晨霧旅團：基底')),b=s.indexOf('</script>',a);let js=s.slice(a+8,b);
const put=(x,y)=>{if(js.split(x).length!==2)throw new Error('找不到 '+x);js=js.replace(x,()=>y)};
put('G.TI=MTI.bind(G);','G.TI=MTI.bind(G);if(window.__st){G.cam.yaw=-.45;MVIEW.cfg().z=.66;MVIEW.cfg().p=-.05;G.wx=window.__st>1?{k:1,t:600}:{k:0,t:400};window.__st=0}');
js+='\nwindow.__mist=()=>({MIZ,MD,MJ,MX,RG:MW.RG,F:ML.POI.ferry,camp:MW.POI.camp});\n'+fs.readFileSync(__dirname+'/lobby.js','utf8');
s=s.slice(0,a)+'<script src="app.js"></script>'+s.slice(b+9);s=s.replace(/<title>[^<]*/,'<title>晨霧旅團試玩版');fs.writeFileSync(f,s);fs.writeFileSync(out+'/app.js',js);console.log('試玩頁',out,(js.length/1048576).toFixed(1)+' MB');
