/* 上方標題列：標題和副標一律對整個畫面置中（左右按鈕寬度不同時，在少的那邊補空白） */
{document.head.insertAdjacentHTML('beforeend',`<style id="titlemid">
#play .top>.rb{order:-2}
#play .top>.mv{order:-1;white-space:nowrap}
#play .top>.mv:empty{display:none}
#play .top>.tools{order:1}
#play .top>.t,.top>.t{min-width:0}
.top>.t.two{white-space:normal;line-height:1.15;text-wrap:balance}
</style>`);
const fit=top=>{const t=top.querySelector(':scope>.t');if(!t||!top.offsetWidth)return;
  t.classList.remove('two');t.style.fontSize=t.style.margin='';
  /* 先量左右各被佔了多少，再把少的那邊補到一樣 */
  const p=top.getBoundingClientRect(),r=t.getBoundingClientRect(),raw=(p.right-r.right)-(r.left-p.left),
    room=Math.max(0,r.width-130),d=Math.max(-room,Math.min(room,raw));/* 至少留 130px 給字，極端狀況寧可稍微偏一點 */
  t.style.margin=d>0?`0 0 0 ${d}px`:`0 ${-d}px 0 0`;
  /* 放不下：字先縮小，還是放不下才折兩行 */
  const rg=document.createRange();rg.selectNodeContents(t);const over=()=>rg.getBoundingClientRect().width>t.clientWidth+.5;
  for(let s=15;s>=13&&over();s--)t.style.setProperty('font-size',s+'px','important');
  if(over())t.classList.add('two')};
for(const top of document.querySelectorAll('.in.top')){
  const run=()=>fit(top),ro=new ResizeObserver(run),mo=new MutationObserver(run);
  ro.observe(top);
  for(const el of top.children){if(el.classList.contains('t'))mo.observe(el,{childList:true,characterData:true,subtree:true});
    else{ro.observe(el);mo.observe(el,{childList:true,characterData:true,subtree:true})}}}}
