/* 第一次開合輯時首頁先出來，遊戲內容還在背景下載（載入程式在 tools/build.js）：
   這時點任何一款，先顯示「遊戲準備中」和進度，下載好自動進去。抓完之後這裡什麼都不做。 */
{const hold=f=>function(...a){if(window.$LZW)window.$LZW(()=>f(...a));else return f(...a)};
levels=hold(levels);play=hold(play)}
