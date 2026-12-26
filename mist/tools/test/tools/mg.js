/* 測試共用：把旅團接成單檔，用無頭瀏覽器開起來，時間由測試自己推（不等真實時間）。
   run(視窗,倍率,async(頁,截圖,錯誤)=>{…},{save:存檔字串,nobuild:1})
   頁面裡可用：G 遊戲狀態、st(秒) 推時間、shot() 畫一格、J('MD') 拿程式裡的模組。截圖放 $MIST_OUT（預設 /tmp/mist）。 */
const {chromium}=require('playwright'),cp=require('child_process'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'../../..'),OUT=process.env.MIST_OUT||'/tmp/mist',ONE=OUT+'/one.html';fs.mkdirSync(OUT+'/o',{recursive:true});
exports.OUT=OUT;exports.build=(f=ONE)=>cp.execFileSync('node',[path.join(ROOT,'tools/build.js'),'--bundle',f,'--test']);
exports.open=async(o={})=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),x=await b.newContext({viewport:o.vp||{width:390,height:844},deviceScaleFactor:o.dpr||1,hasTouch:true,isMobile:true});
 await x.route(/^https?:/,r=>r.abort());const p=await x.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e.stack||e).slice(0,500)));p.on('console',m=>{if(m.type()==='error'||/shader/.test(m.text()))errs.push(m.text().slice(0,600))});
 await p.addInitScript(sv=>{localStorage.setItem('mist.how','1');localStorage.setItem('mist.mute','1');if(sv&&!localStorage.getItem('mist.save'))localStorage.setItem('mist.save',sv)},o.save||null);
 await p.goto('file://'+(o.file||ONE));await p.waitForFunction(()=>window.MIST_APP&&window.__E1,null,{timeout:30000});return{b,p,errs}};
exports.run=async(vp,dpr,fn,o={})=>{if(!o.nobuild&&!process.env.NB)exports.build();const {b,p,errs}=await exports.open({vp,dpr,save:o.save});
 await p.evaluate(()=>{window.requestAnimationFrame=f=>{window.__raf=f;return 1};window.J=s=>__E1(s);MIST_APP.play();const g=window.__m=window.__C=MIST_APP.run;window.G=g._G;window.__H=G.A.h;G.fastload=1;window.st=(s,d=1/30)=>{let n=Math.round(s/d);while(n--)g._S.step(d)};window.shot=()=>G.A.h.draw(document.querySelector('.cv').getContext('2d'));st(.04);st(.04)});
 await p.waitForTimeout(300);try{await fn(p,async f=>{await p.evaluate(()=>shot());await p.screenshot({path:OUT+'/o/'+f,type:'jpeg',quality:88})},errs)}finally{console.log('ERR',errs.length?errs:'none');await b.close()}};
