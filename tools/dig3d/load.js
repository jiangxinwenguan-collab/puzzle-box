/* 在 node 裡載入規則檔（不含畫面） */
const fs=require('fs'),p=require('path'),A=p.join(__dirname,'../../app/');module.exports=new Function(fs.readFileSync(A+'26zk1-dig-data.js')+'\n'+fs.readFileSync(A+'26zk2-dig-core.js')+'\nreturn{DGD,DGM}')();
