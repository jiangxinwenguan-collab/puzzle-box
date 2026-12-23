/* ===== 衣箱開獎畫面 ===== show(結果, 目前的人, 關掉時回傳要穿的編號或 0) */
(()=>{
const C=window.COSD,beep=(...a)=>{try{window.PBX.beep(...a)}catch(e){}};
document.head.insertAdjacentHTML('beforeend',`<style>
#coov{position:fixed;inset:0;z-index:10050;display:none;flex-direction:column;align-items:center;justify-content:center;background:#0d0926;color:#fff;padding:env(safe-area-inset-top) 14px calc(14px + env(safe-area-inset-bottom));overflow:hidden}
#coov.on{display:flex}#coov .st{position:relative;width:min(92vw,54vh);aspect-ratio:3/4;flex:0 1 auto;min-height:0}#coov .st canvas{position:absolute;inset:0;width:100%;height:100%}
#coov .st canvas.p{animation:coin .5s cubic-bezier(.2,.9,.3,1.2) both}@keyframes coin{0%{opacity:0;transform:translateY(8%) scale(.9)}100%{opacity:1;transform:none}}
#coov .bg{position:absolute;inset:0;background:radial-gradient(60% 46% at 50% 44%,var(--rc),transparent 72%);opacity:.42;transition:opacity .3s}#coov h3{margin:8px 0 2px;font-size:24px;position:relative}#coov p{margin:0 0 4px;font-size:13.5px;line-height:1.5;color:#d9d2f2;text-align:center;position:relative;max-width:34em}#coov em{font-style:normal;font-weight:900;color:var(--rc)}
#coov .bt{display:flex;gap:10px;width:100%;max-width:420px;margin-top:12px;position:relative}#coov .bt button{flex:1;min-height:48px;border-radius:999px;font-weight:900;font-size:15px;background:#ffffff1f;color:#fff}#coov .bt button.go{background:linear-gradient(180deg,#ffe28a,#f0a830);color:#3a2400}
#coov .g{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;width:100%;max-width:560px;position:relative}#coov .g button{display:flex;flex-direction:column;align-items:center;padding:4px 2px 6px;border-radius:12px;background:#ffffff10;box-shadow:0 0 0 2px var(--rc) inset;font-size:11px;font-weight:800;color:#fff;min-width:0}#coov .g canvas{width:100%;aspect-ratio:3/4}#coov .g small{color:var(--rc);font-size:10.5px}
@media(max-width:420px){#coov .g{grid-template-columns:repeat(4,1fr)}}@media(prefers-reduced-motion:reduce){#coov .st canvas.p{animation:none}}
</style>`);
document.body.insertAdjacentHTML('beforeend','<div id="coov" role="dialog" aria-label="衣箱結果"><div class="bg"></div><div id="coin"></div></div>');
const ov=document.getElementById('coov'),box=document.getElementById('coin');box.style.cssText='display:flex;flex-direction:column;align-items:center;width:100%;min-height:0;max-height:100%;position:relative';
const load=id=>window.AV3_.costume.load(id);let raf=0,seq=0;
function show(R,me,done){const my=++seq,big=R.length===1?R:R.filter(r=>r.r>=2&&!r.dup),end=id=>{cancelAnimationFrame(raf);seq++;ov.classList.remove('on');done(id||0)};let i=0;ov.classList.add('on');
  const one=async()=>{cancelAnimationFrame(raf);if(i>=big.length)return R.length===1?end(0):grid();const r=big[i++],o=C.L[r.id];ov.style.setProperty('--rc',C.RC[o.r]);
    box.innerHTML=`<div class="st"><canvas width="576" height="768"></canvas><canvas class="f" width="288" height="384"></canvas></div><h3>${o.n}</h3><p><em>${C.RN[o.r]}</em>・${o.t}</p><p>${r.dup?`已經有了，換成 ${r.cl} 布料`:'新的一套！'}</p><div class="bt"><button data-a="n">${i<big.length||R.length>1?'繼續':'收下'}</button><button class="go" data-a="w">穿上</button></div>`;
    box.querySelector('[data-a=n]').onclick=one;box.querySelector('[data-a=w]').onclick=()=>end(r.id);
    const ok=await load(r.id);if(my!==seq||!ov.classList.contains('on'))return;const cv=box.querySelector('canvas');if(ok){const im=window.AV.shot(Object.assign({},me,{cs:r.id}),'pv',576,768,{pose:o.r>1?'cheer':'idle',ang:0});if(im&&cv.isConnected){cv.getContext('2d').drawImage(im,0,0);cv.classList.add('p')}}
    [523,659,784,1046].slice(0,o.r+1).forEach((f,k)=>beep(f,.14,'sine',.06,k*.09));if(o.r>1)try{FX.confetti([C.RC[o.r],'#ffffff'])}catch(e){}
    const f=box.querySelector('.f'),q=f.getContext('2d');if(o.fx){const lp=()=>{if(!f.isConnected||my!==seq)return;q.clearRect(0,0,288,384);window.COSFX(q,144,372,325,o.id,performance.now()/1000);raf=requestAnimationFrame(lp)};lp()}};
  const grid=()=>{const nw=R.filter(r=>!r.dup).length,cl=R.reduce((s,r)=>s+r.cl,0),top=Math.max(...R.map(r=>r.r));ov.style.setProperty('--rc',C.RC[top]);
    box.innerHTML=`<h3>這次抽到</h3><p>新的 ${nw} 套${cl?`・重複的換成 ${cl} 布料`:''}。點一套就能穿上。</p><div class="g">${R.map((r,k)=>`<button data-k="${k}" style="--rc:${C.RC[r.r]}"><canvas width="144" height="192"></canvas>${C.L[r.id].n}<small>${r.dup?`布料 +${r.cl}`:C.RN[r.r]+'・新'}</small></button>`).join('')}</div><div class="bt"><button class="go">收下</button></div>`;
    box.querySelector('.bt button').onclick=()=>end(0);const seen={};let k=0;box.querySelectorAll('.g button').forEach(b=>b.onclick=()=>end(R[+b.dataset.k].id));
    const next=async()=>{if(my!==seq||k>=R.length)return;const r=R[k],cv=box.querySelector(`[data-k="${k}"] canvas`);k++;let im=seen[r.id];if(!im&&await load(r.id)&&my===seq)im=seen[r.id]=window.AV.shot(Object.assign({},me,{cs:r.id}),'pv',144,192,{pose:'idle'});if(im&&cv)cv.getContext('2d').drawImage(im,0,0);setTimeout(next,0)};next()};
  big.length?one():grid()}
window.COSUI={show};
})();
