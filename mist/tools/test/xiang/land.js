// 從地圖圖稿的同一套公式取出青禾國的陸地範圍，32 公尺一格，存成兩張位元組圖
const fs=require('fs');const src=fs.readFileSync('../world/map.js','utf8');const W=require('../world/world.js');
const a=src.indexOf(' const hs=(x,y,s)=>'),b=src.indexOf(' const id=g.createImageData');let body=src.slice(a,b);
body=body.replace("if(dc>B){B=dc;k=i}});","if(dc>B){B=dc;k=i}if(i===3)D0=dc;else if(dc>D1)D1=dc});").replace("let L=-9,B=-9,k=-1;","let L=-9,B=-9,k=-1;D0=-9;D1=-9;");
const f=new Function('W','let D0,D1;'+body+';return (x,y)=>{const r=at(x,y);return[r[0],D0-D1,r[1]]}')(W);
const NX=89,NZ=65,o=new Uint8Array(NX*NZ*2);let art='';for(let j=0;j<NZ;j++){for(let i=0;i<NX;i++){const x=(i*32-1408)/1000+6.55,y=(j*32-1024)/1000+3.02,[l,m,k]=f(x,y);const L=k>6?-.1:l;o[(j*NX+i)*2]=Math.round(Math.max(0,Math.min(1,(L+.1)/.3))*255);o[(j*NX+i)*2+1]=Math.round(Math.max(0,Math.min(1,(m+.1)/.2))*255);if(i%2==0&&j%2==0)art+=L<0?'.':m<0?'x':L>.12?'#':'+'}if(j%2==0)art+='\n'}
console.log(art);const s=Buffer.from(o).toString('base64');console.log(s.length);fs.writeFileSync('/tmp/mist/land/xiang.b64',s);
for(const t of W.T.filter(t=>/橡冠|玫瑰港|鐘樓|磨坊|葡萄坡|獵月|綠泉|雪犬|樹頂|千帆/.test(t[0])))console.log(t[0],Math.round((t[2]-6.55)*1000),Math.round((t[3]-3.02)*1000));
