/* 證明「規則和地形資料」不靠畫面：在 Node 裡只載入 base、world、rules（加上 26w-mist-gl 的數學），
   沒有網頁、沒有 WebGL，跑數值、掉寶、任務、地形高度。換引擎時這支要一直能過。
   這幾個畫面檔只借它們的純計算：MG 的 V M TAU lerp sm wrap rgb mixc mulc ih vn mb sdf，和 MST 的街道位置；新引擎要保留這些名字。用法：node rules.js */
const fs=require('fs'),path=require('path'),vm=require('vm'),S=path.join(__dirname,'../../src');
const L=['base','world','rules'].flatMap(d=>fs.readdirSync(S+'/'+d).map(f=>[f,S+'/'+d+'/'+f]));for(const f of['26w-mist-gl.js','26w1c-mist-build.js','26w1d-mist-iprop.js','26w1j-mist-street.js'])L.push([f,S+'/view/'+f]);L.sort((a,b)=>a[0]<b[0]?-1:1);
const st={},box={console,window:{},localStorage:{getItem:k=>st[k]??null,setItem:(k,v)=>{st[k]=String(v)},removeItem:k=>{delete st[k]}},atob,MLUX:new Proxy({},{get:()=>''}),MTX:{},MLX:{},document:new Proxy({},{get(_,k){throw new Error('規則層用到了 document.'+String(k))}})};
vm.createContext(box);vm.runInContext(L.map(q=>fs.readFileSync(q[1],'utf8')).join('')+';globalThis.X={MD,ME,MX,MJ,MN,MW,ML,MI}',box);const {MD,ME,MX,MJ,MN,MW,ML}=box.X,A=require('assert');
const s=MD.load();A.equal(s.lv,1);A.ok(MD.Q.length>90,'任務數 '+MD.Q.length);A.ok(MD.stat().hp>0);
for(const lv of[1,20,40,60])for(let i=0;i<4;i++){const g=MD.roll(lv,2,1,i);A.ok(g&&g.v>0&&g.n,'裝備 '+lv);A.ok(MX.worth(g)>0)}
let n=0;for(const z of[-120,0,120,1800,4000,8400,14000,22000])for(let x=-600;x<=600;x+=60){const y=MW.H(x,z);A.ok(Number.isFinite(y),'地形 '+x+','+z);n++}
for(const t of ME.TOWN)A.ok(t.n);A.ok(Object.keys(MJ.JOB).length>=2);MD.save();A.ok(st['mist.save']);
console.log(`規則層 OK：任務 ${MD.Q.length} 個、聚落 ${ME.TOWN.length} 個、地形取樣 ${n} 點，沒有用到網頁或 WebGL`);
