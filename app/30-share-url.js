/* 首頁分享鍵：一按就把遊戲網址複製到剪貼簿（不開系統分享選單） */
(function(){
  const btn=document.getElementById('shareurl');
  if(!btn)return;
  /* LINE 裡點開會改用手機的瀏覽器，才能加到主畫面 */const pageUrl=()=>location.origin+location.pathname+'?openExternalBrowser=1';
  function fallbackCopy(text){
    const ta=document.createElement('textarea');
    ta.value=text;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;top:0;left:-9999px;opacity:0';
    document.body.appendChild(ta);ta.select();ta.setSelectionRange(0,text.length);
    let ok=false;try{ok=document.execCommand('copy')}catch(e){}
    ta.remove();return ok;
  }
  btn.addEventListener('click',async()=>{
    const url=pageUrl();
    let ok=false;
    try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(url);ok=true}}catch(e){}
    if(!ok)ok=fallbackCopy(url);
    if(ok){toastR('網址已複製，貼給朋友就能一起玩');beep(784,.08)}
    else{prompt('複製這個網址給朋友',url)}
  });
})();
