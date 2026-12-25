/* ===== 背包戰鬥介面：道具介紹卡、圖鑑、英雄選擇 ===== */
const BIMG={};const bImg=it=>BIMG[it.id]||(BIMG[it.id]=bIconSpr(it).toDataURL());
const bRC=['','#8a96a8','#4cc9f0','#b388ff','#ffb347','#ff5aa8'],bRN=['','普通','精良','稀有','史詩','傳說'];
function bCss(){if(document.getElementById('bgcss'))return;const s=document.createElement('style');s.id='bgcss';s.textContent=`
.bgov{position:fixed;inset:0;z-index:30;background:#050a18c8;display:flex;align-items:center;justify-content:center;padding:14px}
.bgc{width:100%;max-width:370px;max-height:88vh;overflow:auto;background:linear-gradient(180deg,#261a40,#140e24);border-radius:20px;box-shadow:0 0 0 2px var(--rc,#b388ff) inset,0 12px 40px #000a;padding:16px;color:#f0e8ff;font-size:14px;line-height:1.55;-webkit-overflow-scrolling:touch}
.bgh{display:flex;gap:12px;align-items:center}.bgh img,.bgh canvas{width:76px;height:76px;border-radius:14px;background:radial-gradient(#ffffff22,#0006);flex:none}
.bgh b{font-size:20px;display:block;line-height:1.2}.bgh i{font-style:normal;font-size:12px;color:#c8b8e8}
.bgtag{display:inline-block;font-size:11px;padding:1px 8px;border-radius:99px;margin:3px 4px 0 0;color:#1a1020;font-weight:800}
.bgs{margin:10px 0 0;padding:0;list-style:none}.bgs li{padding:2px 0 2px 16px;position:relative}.bgs li:before{content:'◆';position:absolute;left:0;color:var(--rc,#b388ff);font-size:10px;top:6px}
.bgl{margin:10px 0 0;color:#c8b8e8;font-size:13px;border-left:3px solid #ffffff22;padding-left:10px}
.bgr{margin-top:10px;background:#0005;border-radius:12px;padding:8px 10px;font-size:13px}.bgr div{display:flex;align-items:center;gap:4px;margin:3px 0;flex-wrap:wrap}.bgr img{width:26px;height:26px;border-radius:6px;background:#ffffff14}
.bgbt{display:flex;gap:8px;margin-top:14px}.bgbt button{flex:1;border:0;border-radius:12px;padding:11px 6px;font-weight:900;font-size:15px;color:#1a1020;background:#c8b8e8}
.bgtabs{display:flex;gap:4px;flex-wrap:wrap;margin:0 0 10px}.bgtabs button{border:0;border-radius:99px;padding:6px 11px;font-weight:800;font-size:13px;background:#ffffff18;color:#f0e8ff}.bgtabs button.on{background:#ffd166;color:#1a1020}
.bggrid{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.bggrid div{aspect-ratio:1;border-radius:10px;background:#ffffff10;display:flex;align-items:center;justify-content:center;border:2px solid var(--rc,#0000)}.bggrid img{width:86%;height:86%}.bggrid .no img{filter:brightness(0) opacity(.5)}
.bgrow{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid #ffffff14}.bgrow b{color:#ffd166}.bgrow small{display:block;color:#c8b8e8;font-size:12px}
.bghero{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bghero>div{background:#ffffff10;border-radius:14px;padding:8px;text-align:center;border:2px solid #0000}.bghero>div.on{border-color:#ffd166}.bghero>div.lk{opacity:.45}.bghero canvas{width:100%;height:auto}
.bghero b{display:block;font-size:15px}.bghero small{display:block;font-size:11px;color:#c8b8e8;line-height:1.35}
.bgmon{display:flex;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid #ffffff14}.bgmon canvas{width:70px;height:70px;flex:none;border-radius:12px;background:#0005}.bgmon small{display:block;font-size:12px;color:#c8b8e8}
`;document.head.appendChild(s)}
function bOverlay(html,col,onClose){bCss();const d=document.createElement('div');d.className='bgov';d.innerHTML=`<div class="bgc" style="--rc:${col||'#b388ff'}">${html}</div>`;document.body.appendChild(d);const was=typeof PAUSED!=='undefined'&&PAUSED;if(typeof setPause==='function'&&!was){setPause(true);const z=document.getElementById('pz');if(z)z.classList.remove('on')}
  const close=()=>{if(!d.parentNode)return;d.remove();if(typeof setPause==='function'&&!was){PAUSED=false;const z=document.getElementById('pz');if(z)z.classList.remove('on')}onClose&&onClose()};d.onclick=e=>{if(e.target===d)close()};d._close=close;return d}
const bTagHtml=g=>g.map(t=>`<span class="bgtag" style="background:${BTAG[t].c}">${t}</span>`).join('');
function bRecipeHtml(it,sv){const rs=BRCP.filter(r=>r[0]===it.id||r[1]===it.id||r[2]===it.id);if(!rs.length)return'';
  return`<div class="bgr"><b>熔鑄配方</b>（把一件拖到另一件上）${rs.map(r=>{const a=BIX[r[0]],b=BIX[r[1]],o=BIX[r[2]],kn=sv.rec[r[2]];return`<div><img src="${bImg(a)}">${a.n} ＋ <img src="${bImg(b)}">${b.n} → ${kn||r[2]===it.id?`<img src="${bImg(o)}"><b style="color:${bRC[o.R]}">${o.n}</b>`:'<b>？？？</b>'}</div>`}).join('')}</div>`}
function bInfo(it,lv,sv,o){o=o||{};const L=bItemLines(it,lv);
  const html=`<div class="bgh"><img src="${bImg(it)}"><div><b style="color:${bRC[it.R]}">${it.n}${lv>1?' '+'★'.repeat(lv-1):''}</b><i>${bRN[it.R]}${it.fz?'・熔鑄道具':''}・佔 ${it.w}×${it.h} 格${it.cd&&(it.dmg||it.poison)?'・武器':'・輔助'}</i><div>${bTagHtml(it.g)}</div></div></div>
  <ul class="bgs">${L.map(s=>`<li>${s}</li>`).join('')}</ul><div class="bgl">${it.l}</div>${it.g.map(t=>`<div class="bgr" style="margin-top:8px"><b style="color:${BTAG[t].c}">${t}系套裝</b>：2 件／4 件／6 件<br><small>${[0,1,2].map(i=>btbText(t,i)).join('；')}</small></div>`).join('')}
  ${bRecipeHtml(it,sv)}<div class="bgbt">${o.buy?`<button id="bgbuy" style="background:#ffd166">${o.buy}</button>`:''}${o.sell?`<button id="bgsell" style="background:#ff8a7a">${o.sell}</button>`:''}<button id="bgx">關閉</button></div>`;
  const d=bOverlay(html,bRC[it.R]);d.querySelector('#bgx').onclick=()=>d._close();if(o.buy)d.querySelector('#bgbuy').onclick=()=>{d._close();o.onBuy()};if(o.sell)d.querySelector('#bgsell').onclick=()=>{d._close();o.onSell()};return d}
function bHeroCanvas(h,w,hh,i){const cv=document.createElement('canvas');cv.width=w*2;cv.height=hh*2;const x=cv.getContext('2d');x.scale(2,2);const g=x.createLinearGradient(0,0,0,hh);g.addColorStop(0,h.col[0]+'55');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,w,hh);bHero(x,h,w/2,hh-8,hh/96,i||0,{wpn:BIX[h.kit[0]].cd?BIX[h.kit[0]]:BIX[h.kit[1]]});return cv}
function bMonCanvas(m,w,i){const cv=document.createElement('canvas');cv.width=w*2;cv.height=w*2;const x=cv.getContext('2d');x.scale(2,2);bMon(x,m,w/2+4,w-6,w/(m.o&&m.o.big?150:110),i||0,{});return cv}
function bHeroPick(sv,cur,onPick,force){const best=sv.best;const d=bOverlay(`<div style="text-align:center;margin-bottom:8px"><b style="font-size:19px">選擇你的英雄</b><br><small style="color:#c8b8e8">每位英雄有自己的起始裝備與天賦，點一下看故事</small></div><div class="bghero" id="bghl"></div><div class="bgr" id="bghd" style="min-height:70px">點英雄看介紹</div><div class="bgbt"><button id="bgok" style="background:#ffd166">出發</button>${force?'':'<button id="bgx">取消</button>'}</div>`,'#ffd166');
  let sel=cur>=0?cur:0;const box=d.querySelector('#bghl'),hd=d.querySelector('#bghd');
  const draw=()=>{box.innerHTML='';BHERO.forEach((h,i)=>{const lk=best<h.un;const e=document.createElement('div');if(i===sel)e.className='on';if(lk)e.classList.add('lk');e.appendChild(bHeroCanvas(h,140,110,i));e.insertAdjacentHTML('beforeend',`<b>${h.n}・${h.t}</b><small>${lk?`🔒 走到第 ${BHW[i]} 站`:h.g.join('・')}</small>`);e.onclick=()=>{if(lk){hd.innerHTML=`<b>${h.n}・${h.t}</b><br>${h.l}<br><small>🔒 旅程走到第 ${BHW[i]} 站就會加入</small>`;return}sel=i;draw()};box.appendChild(e)});
    const h=BHERO[sel];hd.innerHTML=`<b style="color:${h.col[2]}">${h.n}・${h.t}</b><br>${h.l}<br><small>天賦：${h.p}<br>起始裝備：${h.kit.map(k=>BIX[k].n).join('＋')}</small>`};draw();
  d.querySelector('#bgok').onclick=()=>{d._close();onPick(sel)};const x=d.querySelector('#bgx');if(x)x.onclick=()=>d._close();if(force)d.onclick=null;return d}
function bCodex(sv,tab){tab=tab||'item';const T=[['item','道具'],['rcp','熔鑄'],['bld','流派'],['mon','魔物'],['hero','英雄'],['story','故事']];
  const d=bOverlay(`<div class="bgtabs">${T.map(([k,n])=>`<button data-t="${k}" class="${k===tab?'on':''}">${n}</button>`).join('')}</div><div id="bgcb"></div><div class="bgbt"><button id="bgx">關閉</button></div>`,'#ffd166');
  d.querySelectorAll('.bgtabs button').forEach(b=>b.onclick=()=>{d._close();bCodex(sv,b.dataset.t)});d.querySelector('#bgx').onclick=()=>d._close();const B=d.querySelector('#bgcb');
  if(tab==='item'){const seen=BITEMS.filter(i=>sv.seen[i.id]).length;B.innerHTML=`<small style="color:#c8b8e8">已發現 ${seen} / ${BITEMS.length} 件（剪影＝還沒見過，熔鑄道具要合成才會出現）</small><div class="bggrid" style="margin-top:8px">${BITEMS.map(i=>`<div data-i="${i.id}" class="${sv.seen[i.id]?'':'no'}" style="--rc:${sv.seen[i.id]?bRC[i.R]:'#0000'}"><img src="${bImg(i)}"></div>`).join('')}</div>`;
    B.querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>{const it=BIX[e.dataset.i];if(!sv.seen[it.id]){return}bInfo(it,1,sv)})}
  if(tab==='rcp'){const k=BRCP.filter(r=>sv.rec[r[2]]).length;B.innerHTML=`<small style="color:#c8b8e8">已熔鑄 ${k} / ${BRCP.length} 道配方。把配方裡的兩件道具在背包裡疊在一起就會熔成新道具。</small><div class="bgr">${BRCP.map(r=>{const a=BIX[r[0]],b=BIX[r[1]],o=BIX[r[2]],kn=sv.rec[r[2]],ka=sv.seen[a.id],kb=sv.seen[b.id];return`<div><img src="${bImg(a)}" style="${ka?'':'filter:brightness(0)'}">${ka?a.n:'？'} ＋ <img src="${bImg(b)}" style="${kb?'':'filter:brightness(0)'}">${kb?b.n:'？'} → ${kn?`<img src="${bImg(o)}"><b style="color:${bRC[o.R]}">${o.n}</b>`:'<b>？？？</b>'}</div>`}).join('')}</div>`}
  if(tab==='bld'){const k=ALLBUILDS.filter(b=>sv.bld[b]).length;B.innerHTML=`<small style="color:#c8b8e8">流派 ${k} / ${ALLBUILDS.length}：背包裡同系道具 2／4／6 件發動套裝。單系 4 件以上＝單系流派；兩系各 3 件以上＝雙系流派，兩系武器的效果會互相共鳴。打贏一波就記錄。</small>
    ${BTK.map(t=>`<div class="bgrow"><span class="bgtag" style="background:${BTAG[t].c}">${t}</span><div><b>${BPURE[t]}流</b>${sv.bld[t]?' ✅':''}<small>${[0,1,2].map(i=>`${[2,4,6][i]} 件：${btbText(t,i)}`).join('<br>')}</small></div></div>`).join('')}
    <div class="bgr"><b>雙系流派（91 種）</b><br><small>兩系共鳴：A 系武器也帶 B 系的效果，B 系武器也帶 A 系的效果</small><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-top:6px">${ALLBUILDS.slice(14).map(b=>{const [p,q]=b.split('+');return`<span style="font-size:12px;${sv.bld[b]?'color:#ffd166;font-weight:800':'color:#8a7aa8'}">${sv.bld[b]?bBuildName(b):'？？流'}<br><small style="color:#8a7aa8">${p}＋${q}</small></span>`}).join('')}</div></div>`}
  if(tab==='mon'){B.innerHTML=BMON.map((ms,ri)=>`<div class="bgr"><b>${BREG[ri].n}</b>（旅程第 ${ri*5+1}～${ri*5+5} 站）</div>`+ms.map((m,j)=>`<div class="bgmon" data-m="${ri}_${j}"><span></span><div><b style="color:${m.boss?'#ff5aa8':'#ffd166'}">${sv.mon[m.n]?m.n:'？？？'}${m.boss?'（首領）':''}</b><small>${sv.mon[m.n]?m.l:'還沒遇過'}</small><small>${sv.mon[m.n]?m.ab.map(a=>BABD[a]).join('<br>'):''}</small></div></div>`).join('')).join('');
    B.querySelectorAll('[data-m]').forEach(e=>{const [ri,j]=e.dataset.m.split('_').map(Number),m=BMON[ri][j],cv=bMonCanvas(m,70,j);if(!sv.mon[m.n])cv.style.filter='brightness(0)';e.firstChild.replaceWith(cv)})}
  if(tab==='hero'){B.innerHTML=BHERO.map((h,i)=>`<div class="bgrow"><span data-h="${i}"></span><div><b>${h.n}・${h.t}</b>${sv.best<h.un?` 🔒 走到第 ${BHW[i]} 站`:''}<small>${h.l}</small><small>天賦：${h.p}</small><small>起始：${h.kit.map(k=>BIX[k].n).join('＋')}</small></div></div>`).join('');
    B.querySelectorAll('[data-h]').forEach(e=>{const cv=bHeroCanvas(BHERO[+e.dataset.h],80,90,+e.dataset.h);cv.style.cssText='width:80px;height:90px;flex:none';e.replaceWith(cv)})}
  if(tab==='story'){B.innerHTML=`<div class="bgr"><b>熔鑄背包傳說</b><br>大地「艾爾德」上的每一位冒險者都背著一只<b>熔鑄背包</b>——古代工匠拉姆留下的禮物：放進去的道具靠得夠近，就會熔成全新的東西。<br><br>一百年前，大地中央裂開了一道<b>空洞</b>。它吞掉光、吞掉聲音、也吞掉人的記憶；被它染上的生物變成了魔物。你們這支小隊要從低語蘑菇林出發，一路走到空洞深淵。</div>`+BREG.map((r,i)=>`<div class="bgrow"><b style="min-width:20px">${i+1}</b><div><b>${r.n}</b><small>${r.intro}</small><small style="color:#ff9ad8">${sv.story['b'+i]?r.boss:'（打倒這裡的首領才會揭曉）'}</small></div></div>`).join('')}
  return d}
/* 旅程走到第幾站，英雄會加入 */
const BHW=[0,0,6,11,16,21];
/* ===== 背包戰鬥本體 ===== */
const bag={id:'bag',cat:'act',name:'背包戰鬥',color:'#f8961e',chap:BCHAP,desc:'在熔鑄背包裡排好武器和輔助道具，跟魔物自動對戰。點道具看介紹；把配方裡的兩件疊在一起「熔鑄」成新道具（45 道配方），同款同星合成升星。同系道具湊 2／4／6 件發動套裝，單系或雙系組合成 105 種流派。6 位英雄、6 大區域、36 種魔物，一路走到空洞深淵。',
  icon:'<rect x="8" y="8" width="60" height="60" rx="8" fill="#1f3150"/><rect x="14" y="24" width="48" height="38" rx="6" fill="#7a4a2a"/><rect x="18" y="28" width="8" height="18" rx="2" fill="#4cc9f0"/><rect x="30" y="28" width="16" height="16" rx="3" fill="#b388ff"/><rect x="50" y="28" width="8" height="8" rx="2" fill="#ff6f61"/><rect x="50" y="40" width="8" height="8" rx="2" fill="#8ac926"/><path d="M28 24q0-10 10-10t10 10" fill="none" stroke="#c8955a" stroke-width="4"/>',
  start(n,el,ui){const fc=FREE.run('bag'),RS=fc&&fc.sv,SD=fc?(RS?RS.sd:1+Math.floor(Math.random()*1e6)):n;if(fc)n=0;const nE=fc?6:AE(n),pk=k=>PK('bag',k);let sv=bgLoad();
    let ri=Math.min(5,Math.floor(n/50)),REG=BREG[ri],MONS=BMON[ri],isBoss=n%10===9,waves=Math.min(8,3+Math.floor(nE/12))+(isBoss?1:0);
    /* 旅程：每五站一個地方，第五站是首領，走完六個地方再從頭繞、越來越強 */
    const setR=w=>{const a=Math.floor(w/5);ri=a%6;REG=BREG[ri];MONS=BMON[ri];isBoss=w%5===4;waves=a*5+5};if(fc)setR(RS?RS.w:0);
    if(fc&&sv.best>=BHERO[fc.hero].un){sv.hero=fc.hero}
    let hero=sv.hero>=0&&sv.best>=BHERO[sv.hero].un?sv.hero:0,H=BHERO[hero];
    let GW=6,GH=3,expN=0;const EXPC=[6,9,13];
    let placed=[],offer=[],phase='shop',wave=0,gold=10+Math.floor(nE*.45)+pk('kit')*3,foe=null,drag=null,fx=[],log=[],uid=1,spent=0,overlay=null;
    let P={hp:40,mhp:40,sh:0,mana:0,burn:0,poi:0,frostT:0,rev:0,hurt:0,swing:0,lunge:0},S=null,drumT=0;
    const mk=(id,lv)=>({d:BIX[id],lv:lv||1,x:0,y:0,t:0,id:uid++,stone:0,sil:0,gro:0});
    const occ=(skip)=>{const o=Array(GW*GH).fill(null);placed.forEach(it=>{if(it===skip)return;for(let dy=0;dy<it.d.h;dy++)for(let dx=0;dx<it.d.w;dx++){const k=(it.y+dy)*GW+it.x+dx;if(it.x+dx<GW&&it.y+dy<GH)o[k]=it}});return o};
    const fits=(d,x,y,skip)=>{if(x<0||y<0||x+d.w>GW||y+d.h>GH)return false;const o=occ(skip);for(let dy=0;dy<d.h;dy++)for(let dx=0;dx<d.w;dx++)if(o[(y+dy)*GW+x+dx])return false;return true};
    const freeSpot=(d,skip)=>{for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(fits(d,x,y,skip))return[x,y];return null};
    const adj=(a,b)=>{const ax2=a.x+a.d.w,ay2=a.y+a.d.h,bx2=b.x+b.d.w,by2=b.y+b.d.h;const hx=a.x<bx2&&b.x<ax2,hy=a.y<by2&&b.y<ay2;return(hx&&(ay2===b.y||by2===a.y))||(hy&&(ax2===b.x||bx2===a.x))};
    const place=it=>{const p=freeSpot(it.d);if(!p)return false;it.x=p[0];it.y=p[1];placed.push(it);return true};
    const seeIt=id=>{if(!sv.seen[id]){sv.seen[id]=1;bgSave(sv)}};
    const giveKit=()=>{placed=[];H.kit.forEach(k=>{const it=mk(k);place(it);seeIt(k)})};giveKit();
    /* ---- 數值計算：套裝、流派、相鄰加成 ---- */
    const calc=()=>{const cnt={};BTK.forEach(t=>cnt[t]=0);const act=placed.filter(i=>!(i.sil>0));act.forEach(i=>i.d.g.forEach(t=>cnt[t]++));
      const tier=t=>cnt[t]>=6?2:cnt[t]>=4?1:cnt[t]>=2?0:-1,TV=t=>{const k=tier(t);return k<0?0:BTB[t][0][k]};
      const srt=BTK.filter(t=>cnt[t]>=3).sort((a,b)=>cnt[b]-cnt[a]);let build=null;if(srt.length>=2)build=bBuildKey(srt[0],srt[1]);else if(srt.length&&cnt[srt[0]]>=4)build=srt[0];
      const res=build&&build.includes('+')?build.split('+'):null;
      const g={arm:TV('鋼'),hp:0,dodge:TV('風'),regen:TV('自然'),crit:TV('暗'),haste:TV('機械'),petd:TV('獸'),pethaste:0,lsall:0,gold:TV('金'),sh0:tier('鋼')<0?0:[5,10,20][tier('鋼')],thorns:0,fsh:0,exe:0,revive:0,drum:0,heal:1+TV('聖'),holy:tier('聖')>=0,starM:1+TV('星'),critM:1.8+(tier('暗')<0?0:[.2,.4,.7][tier('暗')]),thr:hero===1?8:10,cnt,build,tier};
      if(hero===0)g.sh0+=5;if(hero===2)g.crit+=.08;if(hero===3){g.petd+=2;g.regen+=.3}if(hero===4)g.haste+=.08;if(hero===5){g.heal+=.3;g.hp+=10}
      if(res){res.forEach(t=>{if(t==='鋼')g.arm+=1;if(t==='風')g.dodge+=.05;if(t==='自然')g.regen+=.5;if(t==='機械')g.haste+=.05;if(t==='獸')g.petd+=2;if(t==='暗')g.crit+=.04})}
      act.forEach(i=>{const d=i.d,m=i.lv===1?1:i.lv===2?1.8:3.2;if(d.cd)return;g.arm+=(d.arm||0)*m;g.hp+=(d.hp||0)*m;g.dodge+=(d.dodge||0)*m;g.regen+=(d.regen||0)*m;g.crit+=(d.crit||0);g.haste+=(d.haste||0)*m;g.petd+=(d.petd||0)*m;g.pethaste+=d.pethaste||0;g.lsall+=d.lsall||0;g.gold+=(d.gold||0)*m;g.sh0+=(d.sh0||0)*m;g.thorns+=(d.thorns||0)*m;g.fsh+=d.fsh||0;g.exe+=d.exe||0;g.revive=Math.max(g.revive,d.revive||0);if(d.drum)g.drum=d.drum});
      act.forEach(i=>{const d=i.d,m=i.lv===1?1:i.lv===2?1.8:3.2;if(!d.cd)return;/* 有冷卻的輔助（藥水）也照算被動 */g.arm+=(d.arm||0)*m;g.hp+=(d.hp||0)*m;g.regen+=(d.regen||0)*m;g.gold+=(d.gold||0)*m;g.lsall+=d.lsall||0;g.dodge+=(d.dodge||0)});
      g.dodge=Math.min(.6,g.dodge);g.haste=Math.min(.6,g.haste);
      for(const i of placed){const d=i.d,m=i.lv===1?1:i.lv===2?1.8:3.2;if(!d.cd){i.E=null;continue}
        const E={cd:d.cd*(i.lv>1?.9:1),dmg:(d.dmg||0)*m,hits:d.hits||1,burn:(d.burn||0)*m,chill:(d.chill||0)*m,poison:(d.poison||0)*m,shock:d.shock||0,stun:d.stun||0,ls:(d.ls||0)+g.lsall,crit:d.crit||0,star:d.star||0,heal:(d.heal||0)*m,shield:(d.shield||0)*m,cleanse:d.cleanse,pierce:d.pierce,gdmg:(d.gdmg||0)*m,open:(d.open||0)*m,frz:d.frz||0,pet:d.pet,steam:d.steam,tags:new Set(d.g)};
        let cdm=1;act.forEach(s=>{if(s===i||!adj(s,i))return;const a=s.d.adj;if(s.d.grow&&s.gro)E.dmg+=s.gro;if(!a)return;const sm=s.lv===1?1:s.lv===2?1.8:3.2;if(a.dmg&&E.dmg)E.dmg+=a.dmg*sm;if(a.cd)cdm*=1-a.cd*(s.lv>1?1.3:1);if(a.tag)E.tags.add(a.tag);E.burn+=(a.burn||0)*sm;E.chill+=(a.chill||0)*sm;E.poison+=(a.poison||0)*sm;E.shock+=a.shock||0;E.ls+=a.ls||0;E.star+=a.star||0});
        if(res&&(E.tags.has(res[0])||E.tags.has(res[1]))){E.tags.add(res[0]);E.tags.add(res[1]);E.res=1}
        const dealer=E.dmg>0;if(dealer){if(E.tags.has('火'))E.burn=Math.max(E.burn,1)+TV('火')+(hero===0?1:0);if(E.tags.has('冰'))E.chill=Math.max(E.chill,1)+TV('冰');if(E.tags.has('毒'))E.poison=Math.max(E.poison,1)+TV('毒');if(E.tags.has('雷'))E.shock=Math.max(E.shock,.15)+TV('雷');if(E.tags.has('血'))E.ls=Math.max(E.ls,.06)+TV('血');if(E.tags.has('暗'))E.crit+=.06;if(E.tags.has('星'))E.star=Math.max(E.star,1);if(E.tags.has('聖')&&!E.heal)E.heal=1;if(E.tags.has('金'))E.gdmg=Math.max(E.gdmg,.1)}
        else if(E.poison>0&&E.tags.has('毒'))E.poison+=TV('毒');
        if(E.pet)E.dmg+=g.petd;E.cd=Math.max(.25,E.cd*cdm*(1-g.haste)*(E.pet?1-g.pethaste:1));i.E=E}
      return g};
    const recalc=()=>{const oldM=P.mhp;S=calc();P.mhp=40+pk('hp')*6+S.hp;if(P.mhp>oldM)P.hp+=P.mhp-oldM;P.hp=Math.min(P.hp,P.mhp)};
    recalc();P.hp=P.mhp;
    if(RS){for(let i=0;i<RS.expN;i++){expN++;if(expN===1)GH=4;else if(expN===2)GW=7;else GH=5}placed=RS.it.filter(q=>BIX[q[0]]).map(q=>{const it=mk(q[0],q[1]);it.x=q[2];it.y=q[3];it.gro=q[4];return it});wave=RS.w;gold=RS.gold;spent=RS.spent;offer=RS.of.map(d=>d?BIX[d]:null);recalc();P.hp=Math.min(P.mhp,RS.hp)}
    if(fc)fc.sc=[wave];
    /* ---- 商店 ---- */
    const pool=BITEMS.filter(i=>!i.fz);
    const newOffer=()=>{offer=[0,1,2,3,4].map(()=>{const r=Math.random();const up=wave*.03+Math.min(.2,nE*.0015),R=r<.42-up?1:r<.78-up?2:r<.95-up*.4?3:4;let cand=pool.filter(i=>Math.min(4,i.R)===R);if(Math.random()<.3){const hc=cand.filter(i=>i.g.some(t=>H.g.includes(t)));if(hc.length)cand=hc}
      if(Math.random()<.25&&placed.length){const want=[];placed.forEach(p=>BRCP.forEach(rc=>{const o=rc[0]===p.d.id?rc[1]:rc[1]===p.d.id?rc[0]:null;if(o&&!BIX[o].fz)want.push(o)}));if(want.length)return BIX[pick(Math.random,want)]}
      return pick(Math.random,cand.length?cand:pool)});offer.forEach(o=>seeIt(o.id))};newOffer();
    const sellV=it=>Math.max(1,Math.floor((it.d.price||8)*(it.lv===1?1:it.lv===2?2:4)/2));
    const L=()=>{const ext=A.H-640,TOP=Math.round(206+ext*.5),cy=TOP+26,by=TOP+132,bt=TOP+184,avail=A.H-bt-8,cs=Math.floor(Math.min(62,372/GW,avail/GH)),ox=Math.round((400-GW*cs)/2),oy=Math.round(bt+Math.min(14,(avail-GH*cs)/2));return{TOP,cy,by,bt,cs,ox,oy,gy:TOP-22,k:Math.max(1,Math.min(1.45,TOP/230))}};
    const OX=i=>6+i*78;
    /* ---- 魔物 ---- */
    const mkFoe=wv=>{const last=wv===waves-1,boss=last&&isBoss,elite=fc?wv%5===2:last&&!isBoss,R2=rng(SD*977+wv*31+7);const m=boss?MONS[5]:MONS[Math.floor(R2()*5)];
      const sc=fc?(1+wv*.25)*(1+wv*.024):(1+nE*.03)*(1+wv*.27),hp=Math.round(80*sc*(boss?2.2:elite?1.4:1));const ab=m.ab.slice();if(elite){const ex=Object.keys(BABD).filter(a=>!ab.includes(a)&&a!=='split');ab.push(ex[Math.floor(R2()*ex.length)])}
      return{m,boss,elite,hp,mhp:hp,at:(2.4+(fc?wv*.05:nE*.035))*(1+wv*(fc?.1:.12))*(boss?1.25:elite?1.12:1),cd:1.6,spd:boss?1.45:1.6,ab,burn:0,chill:0,poi:0,frz:0,stun:0,sh:0,shellT:0,tm:{},fl:0,atk:0,split:0}};
    let pv=null;const preview=()=>{if(!pv||pv.w!==wave)pv={w:wave,f:mkFoe(wave)};return pv.f};
    const has=a=>foe&&foe.ab.includes(a);
    const say=(t,c)=>{log.unshift({t,c:c||'#f0e8ff',l:3.5});if(log.length>4)log.pop()};
    const pop=(t,x,y,c,z)=>fx.push({t,x,y,c,l:.9,z:z||18});
    const dealFoe=(d,col,tag)=>{if(!foe||foe.hp<=0)return 0;if(foe.shellT>0){pop('無敵',300,L().gy-90,'#c8c2b0',14);return 0}d=Math.max(0,d);if(foe.sh>0){const a=Math.min(foe.sh,d);foe.sh-=a;d-=a}foe.hp-=d;foe.fl=.12;if(d>=1)pop(Math.round(d)+(tag||''),300+(Math.random()-.5)*50,L().gy-70-Math.random()*30,col||'#fff',d>=30?24:18);return d};
    const healP=v=>{v*=S.heal*(has('curse')?.5:1);if(v<=0)return;P.hp=Math.min(P.mhp,P.hp+v);if(S.holy)P.sh+=v*.3};
    const projs=[];
    const hitWith=(it)=>{const E=it.E;for(let h=0;h<E.hits;h++){if(!foe||foe.hp<=0)return;
      if(has('dodge')&&Math.random()<.15){pop('閃避',300,L().gy-90,'#a6f0d8',14);continue}
      let d=E.dmg+(E.gdmg?E.gdmg*gold:0);const cr=Math.random()<Math.min(.85,E.crit+S.crit);if(cr)d*=S.critM;if(S.exe&&foe.hp<foe.mhp*.3)d*=1+S.exe;if(has('harden')&&!E.pierce)d=Math.max(1,d-2);
      const dd=dealFoe(d,cr?'#ffd166':'#fff',cr?'!':'');if(cr&&hero===2)foe.poi+=1;
      if(E.burn)foe.burn+=E.burn;if(E.poison)foe.poi+=E.poison;if(E.chill){foe.chill+=E.chill;if(foe.chill>=10){foe.chill=0;foe.frz=2;pop('冰凍！',300,L().gy-110,'#7fd8ff',20)}}
      if(E.shock&&Math.random()<E.shock){dealFoe(2+E.dmg*.6,'#ffe14a','⚡');fx.push({bolt:1,l:.25})}
      if(E.stun&&Math.random()<E.stun){foe.stun=1;pop('暈',300,L().gy-112,'#ffd166',16)}
      if(E.ls&&dd>0)healP(dd*E.ls);if(E.heal&&E.dmg)healP(E.heal);
      if(has('reflect')&&dd>0){P.hp-=dd*.15;P.hurt=.15}
      if(E.steam&&foe.burn>=5&&foe.chill>=5){dealFoe((foe.burn+foe.chill)*3,'#e8f4ff','蒸汽');foe.burn=0;foe.chill=0;PX.burst(300,L().gy-50,'#e8f4ff',24,200,5)}}};
    const trigger=it=>{const E=it.E;if(!E||(it.stone>0))return;const dealer=E.dmg>0||E.poison>0;
      if(dealer){hitWith(it);P.swing=.25;P.lunge=.25;const col=[...E.tags].map(t=>BTAG[t].c)[0]||'#fff';projs.push({it,x:120,y:L().gy-46,l:.28,ml:.28,c:col})}
      if(E.heal&&!E.dmg){const hv=E.heal+pk('potion');healP(hv);pop('+'+Math.round(hv*S.heal*(has('curse')?.5:1)),96,L().gy-100,'#8be04e',16)}
      if(E.shield){P.sh+=E.shield}if(E.cleanse){P.burn=0;P.poi=0}
      if(E.star){P.mana+=E.star;if(P.mana>=S.thr){P.mana-=S.thr;const sd=15*S.starM;dealFoe(sd,'#b9a6ff','✦');PX.burst(300,L().gy-50,'#b9a6ff',30,220,4);if(hero===1&&foe)foe.frz=Math.max(foe.frz,1)}}};
    const waveStart=()=>{foe=mkFoe(wave);if(!sv.mon[foe.m.n]){sv.mon[foe.m.n]=1;bgSave(sv)}phase='fight';recalc();P.sh=S.sh0;P.burn=0;P.poi=0;P.frostT=0;P.rev=0;P.mana=0;drumT=S.drum||0;
      placed.forEach(i=>{i.t=i.E?i.E.cd*(.4+Math.random()*.3):0;i.stone=0;i.sil=0});
      placed.forEach(i=>{if(i.E&&i.E.open){dealFoe(i.E.open+pk('bomb')*3,'#ff9a3c','💥');if(i.E.burn)foe.burn+=i.E.burn;if(i.E.frz)foe.frz=Math.max(foe.frz,i.E.frz)}});
      if(foe.boss)JOY.pop(`首領：${foe.m.n}`,'#ff5aa8',foe.ab.map(a=>BABD[a].split('：')[0]).join('・'));else if(foe.elite)JOY.pop(`精英 ${foe.m.n}`,'#ffb347',foe.ab.map(a=>BABD[a].split('：')[0]).join('・'));
      if(S.build&&!sv.bld[S.build])say(`流派發動：${bBuildName(S.build)}`,'#ffd166');beep(520,.08)};
    const waveEnd=()=>{wave++;beep(880,.15);if(S.build&&!sv.bld[S.build]){sv.bld[S.build]=1;bgSave(sv);JOY.pop(`新流派：${bBuildName(S.build)}`,'#ffd166','已記錄到圖鑑')}
      if(fc){if((wave-1)%5===4){sv.story['b'+ri]=1;const o=ri;setR(wave);JOY.pop(`離開${BREG[o].n}`,'#ffd166',`前面是${REG.n}`);if(!sv.story['r'+ri]){sv.story['r'+ri]=1;setTimeout(()=>{if(!A.done)JOY.note(REG.n,REG.intro,'#b388ff','故事')},900)}}else setR(wave);
        BHERO.forEach((h,i)=>{if(sv.best<h.un&&wave>=BHW[i]){sv.best=h.un;JOY.pop(`${h.n}願意同行了`,'#ffd166','下次旅程可以選')}});bgSave(sv);fc.sc=[wave]}
      else if(wave>=waves){if(n>sv.best){sv.best=n;bgSave(sv)}if(isBoss&&!sv.story['b'+ri]){sv.story['b'+ri]=1;bgSave(sv)}phase='done';return A.end(ui,true,lvStars(P.hp/P.mhp,.6,.3),`打完 ${waves} 波・${S.build?bBuildName(S.build):'自由搭配'}`)}
      placed.forEach(i=>{if(i.d.grow)i.gro+=1});
      const intr=S.tier('金')>=0?Math.min(5,Math.floor(gold*.1)):0,earn=6+wave+Math.floor(nE/6)+Math.round(S.gold)+intr+(hero===4?1:0);gold+=earn;
      P.hp=Math.min(P.mhp,P.hp+P.mhp*.45+pk('rest')*3);foe=null;phase='shop';newOffer();JOY.pop(`+${earn} 金幣`,'#ffd166',intr?`含利息 ${intr}`:'去商店補貨');saveR()};
    const saveR=()=>{if(!fc)return;const s=FREE.of('bag');s.run={__v:Date.now(),w:wave,sd:SD,hero,gold,expN,hp:P.hp,spent,it:placed.map(i=>[i.d.id,i.lv,i.x,i.y,i.gro]),of:offer.map(d=>d?d.id:0)};FREE.sv()};
    /* ---- 合成 ---- */
    const tryFuse=(it,tgt)=>{const rc=bRecipe(it.d.id,tgt.d.id);if(rc){const o=mk(rc[2],1);const keep=[tgt.x,tgt.y];placed=placed.filter(p=>p!==tgt&&p!==it);let p=fits(o.d,keep[0],keep[1])?keep:freeSpot(o.d);if(!p){placed.push(tgt);if(!placed.includes(it)&&it._from==='bag')placed.push(it);JOY.pop('空間不夠','#ff6f61',`${o.d.n} 要 ${o.d.w}×${o.d.h} 格`);return 'nospace'}o.x=p[0];o.y=p[1];placed.push(o);seeIt(o.d.id);const nw=!sv.rec[o.d.id];sv.rec[o.d.id]=1;bgSave(sv);PX.burst(L().ox+o.x*L().cs+o.d.w*L().cs/2,L().oy+o.y*L().cs+o.d.h*L().cs/2,bRC[o.d.R],34,240,5);[523,659,784,1046].forEach((f,k)=>beep(f,.12,'sine',.07,k*.07));JOY.pop(`熔鑄：${o.d.n}！`,bRC[o.d.R],nw?'新配方已記錄到圖鑑':'');recalc();return'ok'}
      if(it.d.id===tgt.d.id&&it.lv===tgt.lv&&tgt.lv<3){tgt.lv++;placed=placed.filter(p=>p!==it);PX.burst(L().ox+tgt.x*L().cs+tgt.d.w*L().cs/2,L().oy+tgt.y*L().cs+tgt.d.h*L().cs/2,'#ffd166',26,220,4);JOY.pop(`${tgt.d.n} 升到 ${'★'.repeat(tgt.lv-1)}`,'#ffd166','兩件同款同星合成');beep(784,.12);recalc();return'ok'}
      return null};
    const buy=(i,x,y)=>{const d=offer[i];if(!d)return false;if(gold<d.price){JOY.pop('金幣不夠','#ff6f61',`要 ${d.price} 金`);return false}const it=mk(d.id);
      if(x!=null){const tgt=placed.find(o=>x>=o.x&&x<o.x+o.d.w&&y>=o.y&&y<o.y+o.d.h);if(tgt){it._from='offer';const r=tryFuse(it,tgt);if(r==='ok'){gold-=d.price;spent+=d.price;offer[i]=null;return true}if(r)return false}
        if(fits(d,x,y)){it.x=x;it.y=y;placed.push(it)}else if(!place(it)){JOY.pop('背包滿了','#ff6f61','拖出背包可以賣掉');return false}}
      else{/* 先試著直接熔鑄 */const tgt=placed.find(o=>bRecipe(o.d.id,d.id)||(o.d.id===d.id&&o.lv===1));if(tgt){it._from='offer';if(tryFuse(it,tgt)==='ok'){gold-=d.price;spent+=d.price;offer[i]=null;return true}}if(!place(it)){JOY.pop('背包滿了','#ff6f61','先賣掉或擴充背包');return false}}
      gold-=d.price;spent+=d.price;offer[i]=null;beep(600,.05);recalc();return true};
    const sell=it=>{placed=placed.filter(o=>o!==it);const v=sellV(it);gold+=v;pop(`賣出 +${v}`,200,L().cy+50,'#ffd166',16);beep(300,.06);recalc()};
    const expand=()=>{if(expN>=3)return;const c=EXPC[expN];if(gold<c){JOY.pop('金幣不夠','#ff6f61',`擴充要 ${c} 金`);return}gold-=c;expN++;if(expN===1)GH=4;else if(expN===2)GW=7;else GH=5;JOY.pop('背包變大了','#c8955a',`${GW}×${GH} 格`);beep(660,.08)};
    const showInfoPlaced=it=>{overlay=bInfo(it.d,it.lv,sv,phase==='shop'?{sell:`賣掉 +${sellV(it)} 金`,onSell:()=>sell(it)}:{})};
    const showInfoOffer=i=>{const d=offer[i];if(!d)return;overlay=bInfo(d,1,sv,{buy:`買下 ${d.price} 金`,onBuy:()=>buy(i)})};
    const heroPick=force=>{overlay=bHeroPick(sv,hero,i=>{hero=i;H=BHERO[i];sv.hero=i;bgSave(sv);if(wave===0&&spent===0){giveKit();recalc();P.hp=P.mhp}},force)};
    /* ---- 劇情 ---- */
    setTimeout(()=>{if(A.done)return;if(sv.hero<0&&!fc){heroPick(true)}
      if((fc?wave===0:n%50===0)&&!sv.story['r'+ri]){sv.story['r'+ri]=1;bgSave(sv);JOY.note(fc?REG.n:`第 ${ri+1} 區・${REG.n}`,REG.intro,'#b388ff','故事')}
      else if(!fc&&isBoss&&!sv.story['k'+n]){sv.story['k'+n]=1;bgSave(sv);JOY.note(`首領關：${MONS[5].n}`,REG.boss,'#ff5aa8','故事')}},400);
    /* ---- 互動 ---- */
    let down=null;
    const cellAt=(x,y,l)=>[Math.floor((x-l.ox)/l.cs),Math.floor((y-l.oy)/l.cs)];
    const HND={tall:1,
      down(x,y){const l=L();down={x,y,t:A.t};
        for(const it of placed)if(inR(x,y,[l.ox+it.x*l.cs,l.oy+it.y*l.cs,it.d.w*l.cs,it.d.h*l.cs])){drag={it,from:'bag',dx:x-(l.ox+it.x*l.cs),dy:y-(l.oy+it.y*l.cs),mv:0};return}
        if(phase==='shop')offer.forEach((d,i)=>{if(d&&inR(x,y,[OX(i),l.cy,74,98]))drag={d,i,from:'offer',dx:d.w*l.cs/2,dy:d.h*l.cs/2,mv:0}})},
      move(x,y){if(drag&&down&&Math.hypot(x-down.x,y-down.y)>8)drag.mv=1},
      up(x,y){const l=L(),tap=down&&Math.hypot(x-down.x,y-down.y)<9&&A.t-down.t<.5;const dr=drag;drag=null;
        if(tap){
          if(dr&&dr.from==='bag')return showInfoPlaced(dr.it);if(dr&&dr.from==='offer')return showInfoOffer(dr.i);
          if(phase==='shop'){if(inR(x,y,[6,l.by,90,40])){if(gold>=1){gold--;newOffer();beep(700,.05)}else JOY.pop('金幣不夠','#ff6f61','刷新要 1 金');return}
            if(inR(x,y,[100,l.by,92,40]))return expand();if(inR(x,y,[196,l.by,70,40])){overlay=bCodex(sv);return}if(inR(x,y,[270,l.by,124,40]))return waveStart();
            if(wave===0&&!fc&&inR(x,y,[40,l.gy-110*l.k,120,120*l.k]))return heroPick(false)}
          else if(inR(x,y,[300,l.by,94,40])){overlay=bCodex(sv);return}
          const mf=foe||(phase==='shop'?preview():null);if(inR(x,y,[220,l.gy-130*l.k,170,150*l.k])&&mf){const foe=mf;overlay=bOverlay(`<div class="bgmon"><span id="bgmc"></span><div><b style="font-size:18px">${foe.m.n}${foe.boss?'（首領）':foe.elite?'（精英）':''}</b><small>${foe.m.l}</small></div></div><ul class="bgs">${foe.ab.map(a=>`<li>${BABD[a]}</li>`).join('')}</ul><div class="bgbt"><button id="bgx">關閉</button></div>`,'#ff5aa8');overlay.querySelector('#bgmc').replaceWith(bMonCanvas(foe.m,80));overlay.querySelector('#bgx').onclick=()=>overlay._close()}
          return}
        if(!dr)return;const [gx,gy]=[Math.round((x-dr.dx-l.ox)/l.cs),Math.round((y-dr.dy-l.oy)/l.cs)];const inside=x>l.ox-24&&x<l.ox+GW*l.cs+24&&y>l.oy-24&&y<l.oy+GH*l.cs+24;
        if(dr.from==='offer'){if(!inside)return;const [cx,cy]=cellAt(x,y,l);const tg=placed.find(o=>cx>=o.x&&cx<o.x+o.d.w&&cy>=o.y&&cy<o.y+o.d.h);buy(dr.i,tg?cx:gx,tg?cy:gy);return}
        const it=dr.it;if(!inside){if(phase==='shop')sell(it);else JOY.pop('戰鬥中不能賣','#ff6f61','打完這波再賣');return}
        const [cx,cy]=cellAt(x,y,l);const tg=placed.find(o=>o!==it&&cx>=o.x&&cx<o.x+o.d.w&&cy>=o.y&&cy<o.y+o.d.h);
        if(tg){it._from='bag';const r=tryFuse(it,tg);if(r)return}
        if(fits(it.d,gx,gy,it)){it.x=gx;it.y=gy;beep(500,.04);recalc()}},
      update(dt){fx=fx.filter(f=>(f.l-=dt)>0);log.forEach(g=>g.l-=dt);for(const p of projs)p.l-=dt;for(let i=projs.length-1;i>=0;i--)if(projs[i].l<=0)projs.splice(i,1);
        P.swing=Math.max(0,P.swing-dt*2);P.lunge=Math.max(0,P.lunge-dt*2);P.hurt=Math.max(0,P.hurt-dt);if(foe){foe.fl=Math.max(0,foe.fl-dt);foe.atk=Math.max(0,foe.atk-dt*3)}
        if(phase!=='fight'||!foe)return;
        const spd=P.frostT>0?1/1.3:1;P.frostT=Math.max(0,P.frostT-dt);
        for(const it of placed){if(it.sil>0)it.sil-=dt;if(!it.E)continue;if(it.stone>0){it.stone-=dt;continue}it.t-=dt*spd;if(it.t<=0){it.t+=it.E.cd;trigger(it)}}
        if(S.drum){drumT-=dt;if(drumT<=0){drumT=S.drum;pop('咚！',100,L().gy-120,'#ffb347',20);placed.forEach(it=>{if(it.E&&(it.E.dmg>0))trigger(it)})}}
        foe.ft=(foe.ft||0)+dt;if(foe.ft>30){const k=.03*dt*(1+(foe.ft-30)/10);foe.hp-=foe.mhp*k;P.hp-=P.mhp*k;if(!foe.ot){foe.ot=1;say('延長賽：雙方每秒都會掉血','#ff9a3c')}}
        /* 狀態 */if(foe.burn>0){dealFoe(foe.burn*dt);foe.burn=Math.max(0,foe.burn-dt*Math.max(.4,foe.burn*.1))}if(foe.poi>0)dealFoe(foe.poi*.5*dt);
        if(S.regen)P.hp=Math.min(P.mhp,P.hp+S.regen*dt*(has('curse')?.5:1));
        if(has('burnYou')){P.hp-=(1+nE/40)*dt}if(P.poi>0)P.hp-=P.poi*.4*dt;
        /* 魔物技能 */const tm=foe.tm,tk=(k,p)=>{tm[k]=(tm[k]||0)+dt;if(tm[k]>=p){tm[k]=0;return true}return false};
        if(foe.shellT>0)foe.shellT-=dt;
        if(has('regen')&&tk('rg',5)){foe.hp=Math.min(foe.mhp,foe.hp+foe.mhp*.06);pop('再生',300,L().gy-120,'#7dff8a',14)}
        if(has('petrify')&&tk('pt',6)){const ws=placed.filter(i=>i.E&&i.E.dmg>0&&!(i.stone>0));if(ws.length){const w=pick(Math.random,ws);w.stone=3;say(`${foe.m.n} 石化了 ${w.d.n}`,'#c9d2de')}}
        if(has('silence')&&tk('si',7)){const ss=placed.filter(i=>!i.E&&!(i.sil>0));if(ss.length){const w=pick(Math.random,ss);w.sil=4;say(`${w.d.n} 被封印 4 秒`,'#a77bff');recalc();setTimeout(()=>{if(!A.done)recalc()},4100)}}
        if(has('cleanse')&&tk('cl',7)&&(foe.burn+foe.poi+foe.chill)>3){foe.burn=0;foe.poi=0;foe.chill=0;say(`${foe.m.n} 淨化了身上的狀態`,'#e8f4ff')}
        if(has('shell')&&tk('sh',10)){foe.shellT=2;say(`${foe.m.n} 進入硬殼`,'#c8c2b0')}
        if(has('summon')&&tk('su',9)){foe.sh+=foe.mhp*.15;say(`${foe.m.n} 召來護盾`,'#b388ff')}
        if(has('frost')&&tk('fr',8)){P.frostT=3;say('霜咬：你的道具變慢 3 秒','#7fd8ff')}
        if(foe.frz>0)foe.frz-=dt;else if(foe.stun>0)foe.stun-=dt;else{foe.cd-=dt/(1+.05*foe.chill);
          if(foe.cd<=0){foe.cd=foe.spd*(has('enrage')&&foe.hp<foe.mhp/2?.6:1);foe.atk=1;const hitN=has('multi')?2:1;
            for(let k=0;k<hitN;k++){if(Math.random()<S.dodge){pop('閃避',100,L().gy-100,'#a6f0d8',15);continue}let d=Math.max(1,foe.at*(hitN>1?.6:1)-S.arm);if(has('drain')&&P.sh>0)P.sh*=.5;const a=Math.min(P.sh,d);P.sh-=a;d-=a;P.hp-=d;P.hurt=.25;if(d>0)pop('-'+Math.round(d),100,L().gy-90,'#ff6f61',18);
              if(has('lifesteal'))foe.hp=Math.min(foe.mhp,foe.hp+d*.5);if(has('poisonYou'))P.poi+=1;if(has('steal')&&gold>0){gold--;pop('-1 金',150,L().gy-120,'#ffd166',14)}
              if(S.thorns)dealFoe(S.thorns,'#9fb3c8','');if(S.fsh)foe.chill+=S.fsh}}}
        if(P.hp<=0){if(S.revive&&!P.rev){P.rev=1;P.hp=P.mhp*S.revive;JOY.pop('鳳凰重生！','#ff9a3c','帶著一半生命站起來');PX.burst(100,L().gy-40,'#ff9a3c',40,260,5)}else{phase='done';if(fc){fc.sc=[wave];return A.end(ui,wave>=3,wave>=20?3:wave>=10?2:1,`倒在${REG.n}・走過 ${wave} 站・${S.build?bBuildName(S.build):'自由搭配'}`,'倒在路上了')}return A.end(ui,false,0,`撐到第 ${wave+1} / ${waves} 波・${foe.m.n}`,`${H.n}倒下了`)}}
        if(foe.hp<=0){if(has('split')&&!foe.split){foe.split=1;foe.hp=foe.mhp*.35;foe.burn=0;foe.poi=0;say(`${foe.m.n} 分裂出分身！`,'#a77bff');return}PX.burst(300,L().gy-40,foe.m.c[0],40,260,5);waveEnd()}},
      draw(c){const l=L(),W=400,t=A.t;
        if(GX13.on()){GX13.bagd(c,{A,l,ri,placed,offer,P,H,S,foe,phase,nf:!foe&&phase==='shop'?preview():null,wave,waves,isBoss,projs,fx,log,gold,drag,expN,EXPC,GW,GH,OX,REG,sv,has,cellAt,fits,sellV});return}
        D.rr(c,0,0,400,640,0,'#13213a');
        /* 戰鬥場景 */c.save();c.beginPath();c.rect(0,0,W,l.TOP);c.clip();bRegionBG(c,ri,W,l.TOP);
        const wpn=placed.filter(i=>i.E&&i.E.dmg>0).sort((a,b)=>b.E.dmg-a.E.dmg)[0];
        bHero(c,H,100+P.lunge*30,l.gy,1.05*l.k,t,{wpn:wpn?wpn.d:null,swing:P.swing*4,hurt:P.hurt,walk:phase==='shop'?0:0});
        if(foe)bMon(c,foe.m,300,l.gy,(foe.boss?.8:.9)*l.k,t,{atk:foe.atk,flash:foe.fl,frozen:foe.frz>0,elite:foe.elite,aura:foe.elite});
        else if(phase==='shop'){const nf=preview();c.save();c.globalAlpha=.8;bMon(c,nf.m,300,l.gy,(nf.boss?.8:.9)*l.k,t,{elite:nf.elite});c.restore();c.save();c.font='800 12px -apple-system,sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#0a1222';const s1=`下一波：${nf.m.n}${nf.boss?'（首領）':nf.elite?'（精英）':''}`;c.strokeText(s1,300,l.gy+14);c.fillStyle='#ffcf8a';c.fillText(s1,300,l.gy+14);c.font='700 10px -apple-system,sans-serif';const s2=nf.ab.map(a=>BABD[a].split('：')[0]).join('・')+'　點我看技能';c.strokeText(s2,300,l.gy+28);c.fillStyle='#ffffffbb';c.fillText(s2,300,l.gy+28);c.restore()}
        for(const p of projs){const k=1-p.l/p.ml,px=p.x+(290-p.x)*k,py=p.y-Math.sin(k*Math.PI)*30;SP.glow(c,px,py,14,p.c,.8);c.save();c.translate(px,py);c.rotate(k*8);c.drawImage(bIconSpr(p.it.d),-11,-11,22,22);c.restore()}
        if(fx.some(f=>f.bolt)){c.strokeStyle='#ffe14a';c.lineWidth=3;c.beginPath();c.moveTo(300,0);for(let i=1;i<6;i++)c.lineTo(300+(Math.random()-.5)*30,i*(l.gy-60)/5);c.stroke()}
        /* 血條 */const bar=(x,y,w,v,mx,sh,col,nm,right)=>{D.rr(c,x-2,y-2,w+4,14,7,'#0a1222');D.bar(c,x,y,w,10,v/mx,col);if(sh>0){c.globalAlpha=.8;D.rr(c,x,y,Math.min(w,w*sh/mx),10,5,'#e8f4ff');c.globalAlpha=1}c.save();c.font='800 11px -apple-system,sans-serif';c.textBaseline='middle';c.textAlign=right?'right':'left';c.lineWidth=3;c.strokeStyle='#0a1222';const s2=`${Math.max(0,Math.ceil(v))}/${Math.round(mx)}${sh>=1?` 盾${Math.round(sh)}`:''}`;c.strokeText(s2,right?x+w:x,y+21);c.fillStyle='#fff';c.fillText(s2,right?x+w:x,y+21);c.font='900 13px -apple-system,sans-serif';c.strokeText(nm,right?x+w:x,y-12);c.fillStyle=right?'#ffd0c8':'#d0f0ff';c.fillText(nm,right?x+w:x,y-12);c.restore()};
        bar(12,26,150,P.hp,P.mhp,P.sh,'#8ac926',`${H.n}・${H.t}`);
        D.rr(c,12,52,150,6,3,'#0a1222');D.rr(c,12,52,Math.max(3,150*P.mana/S.thr),6,3,'#b9a6ff');
        const sts=[];if(P.poi>0)sts.push(['☠'+Math.round(P.poi),'#8be04e']);if(P.frostT>0)sts.push(['霜咬','#7fd8ff']);if(has('burnYou'))sts.push(['灼燒','#ff7a3c']);if(has('curse'))sts.push(['詛咒','#a77bff']);sts.forEach(([s2,cc],i)=>D.tx(c,s2,30+i*40,68,11,cc));
        if(foe){bar(238,26,150,foe.hp,foe.mhp,foe.sh,foe.boss?'#ff5aa8':'#ff6f61',foe.m.n,1);const fs=[];if(foe.burn>=1)fs.push(['🔥'+Math.round(foe.burn),'#ff9a3c']);if(foe.chill>=1)fs.push(['❄'+Math.round(foe.chill),'#7fd8ff']);if(foe.poi>=1)fs.push(['☠'+Math.round(foe.poi),'#8be04e']);if(foe.frz>0)fs.push(['冰凍','#bfefff']);if(foe.shellT>0)fs.push(['硬殼','#c8c2b0']);fs.forEach(([s2,cc],i)=>D.tx(c,s2,372-i*38,62,12,cc));
          c.save();c.font='700 10px -apple-system,sans-serif';c.textAlign='right';c.fillStyle='#ffcf8a';foe.ab.forEach((a,i)=>c.fillText(BABD[a].split('：')[0],388,78+i*12));c.restore()}
        c.save();c.font='800 11px -apple-system,sans-serif';c.textAlign='center';c.fillStyle='#ffffffcc';c.fillText(`${REG.n}・第 ${Math.min(wave+1,waves)} / ${waves} 波${isBoss?'・首領關':''}`,200,12);c.restore();
        if(phase==='shop'&&wave===0)D.tx(c,'點英雄可換人',100,l.gy+14,10,'#ffffff99');
        c.restore();
        /* 中段：商店或戰況 */const my=l.TOP;const g=c.createLinearGradient(0,my,0,A.H);g.addColorStop(0,'#2a1a14');g.addColorStop(1,'#140c0a');c.fillStyle=g;c.fillRect(0,my,W,A.H-my);c.fillStyle='#ffffff10';for(let i=0;i<8;i++)c.fillRect(0,my+18+i*((A.H-my)/8),W,1);
        c.fillStyle='#0008';c.fillRect(0,my,W,4);
        const bchip=()=>{const tags=BTK.filter(t=>S.cnt[t]>=2).sort((a,b)=>S.cnt[b]-S.cnt[a]).slice(0,5);let xx=8;if(phase==='shop'){c.save();c.font='900 13px -apple-system,sans-serif';c.textBaseline='middle';c.textAlign='left';c.fillStyle='#ffd166';const gs=`💰${gold}`;c.fillText(gs,8,my+15);xx+=c.measureText(gs).width+8;c.restore()}c.save();c.font='800 11px -apple-system,sans-serif';c.textBaseline='middle';c.textAlign='left';tags.forEach(t=>{const tr=S.tier(t),s2=`${t}${S.cnt[t]}${['','·','··','···'][tr+1]}`,w2=c.measureText(s2).width+12;D.rr(c,xx,my+8,w2,16,8,BTAG[t].c);c.fillStyle='#1a1020';c.fillText(s2,xx+6,my+16);xx+=w2+4});
          c.textAlign='right';c.fillStyle='#ffd166';c.font='900 12px -apple-system,sans-serif';c.fillText(S.build?bBuildName(S.build):'尚未成流派',392,my+16);c.restore()};
        bchip();
        if(phase==='shop'){
          offer.forEach((d,i)=>{if(!d)return;const x=OX(i),y=l.cy,ok=gold>=d.price;c.save();if(!ok)c.globalAlpha=.5;D.rr(c,x,y,74,98,12,'#3a2a20');c.lineWidth=2.5;c.strokeStyle=bRC[d.R];c.beginPath();c.roundRect(x+1,y+1,72,96,11);c.stroke();
            const rc=placed.some(p=>bRecipe(p.d.id,d.id));if(rc){SP.glow(c,x+37,y+36,40,'#ffd166',.35+.15*Math.sin(t*5))}
            c.drawImage(bIconSpr(d),x+11,y+6,52,52);D.tx(c,d.n,x+37,y+66,d.n.length>4?10:12,'#fff');c.save();c.font='700 9px -apple-system,sans-serif';c.textAlign='center';c.fillStyle='#c8b8e8';c.fillText(d.g.join('・')+`  ${d.w}×${d.h}`,x+37,y+79);c.restore();
            D.ci(c,x+14,y+90,8,'#ffd166');D.tx(c,d.price,x+14,y+90,10,'#2a0f14');if(rc)D.tx(c,'可熔鑄',x+48,y+90,10,'#ffd166');c.restore()});
          D.btn(c,6,l.by,90,40,'刷新 1金','#7d93b0');D.btn(c,100,l.by,92,40,expN<3?`擴充 ${EXPC[expN]}金`:'已最大','#c8955a');D.btn(c,196,l.by,70,40,'圖鑑','#b388ff');D.btn(c,270,l.by,124,40,wave===0?'出發！':'下一波','#f8961e')}
        else{c.save();c.font='700 11px -apple-system,sans-serif';c.textAlign='left';const act=BTK.filter(t=>S.tier(t)>=0).sort((a,b)=>S.cnt[b]-S.cnt[a]).slice(0,3);act.forEach((t,i)=>{c.fillStyle=BTAG[t].c;const tx=`${t} ${S.cnt[t]} 件：${btbText(t,S.tier(t))}`;c.fillText(tx.length>30?tx.slice(0,30)+'…':tx,10,l.by-8-(act.length-1-i)*15)});c.font='700 12px -apple-system,sans-serif';log.forEach((g2,i)=>{c.globalAlpha=Math.min(1,g2.l);c.fillStyle=g2.c;c.fillText(g2.t,10,my+44+i*17)});c.globalAlpha=1;c.fillStyle='#ffffff88';c.font='700 11px -apple-system,sans-serif';c.fillText('自動戰鬥中・可拖動重排・點道具看介紹',10,l.by+22);c.restore();D.btn(c,300,l.by,94,40,'圖鑑','#b388ff')}
        /* 背包 */const {cs,ox,oy}=l;D.rr(c,ox-14,oy-14,GW*cs+28,GH*cs+28,18,'#6a4020');c.save();c.setLineDash([6,5]);c.lineWidth=2;c.strokeStyle='#e8c89a77';c.beginPath();c.roundRect(ox-8,oy-8,GW*cs+16,GH*cs+16,14);c.stroke();c.restore();
        for(let i=0;i<GW*GH;i++){const X=ox+i%GW*cs+2,Y=oy+Math.floor(i/GW)*cs+2;c.fillStyle='#3a2214';c.beginPath();c.roundRect(X,Y,cs-4,cs-4,8);c.fill();c.fillStyle='#00000040';c.fillRect(X+3,Y+3,cs-10,3)}
        if(oy+GH*cs+40<A.H){c.save();c.font='700 11px -apple-system,sans-serif';c.textAlign='center';c.fillStyle='#e8c89a88';c.fillText('點道具看介紹・拖到另一件上＝熔鑄／升星・拖出背包＝賣掉',200,oy+GH*cs+30);c.restore()}
        placed.forEach(it=>{if(drag&&drag.it===it&&drag.mv)return;const x=ox+it.x*cs,y=oy+it.y*cs,w=it.d.w*cs,h=it.d.h*cs;bDrawItem(c,it.d,x,y,w,h,{lv:it.lv,stone:it.stone>0,sil:it.sil>0,glow:it.E&&it.E.res?'#ffd166':null});
          if(it.E&&phase==='fight'&&!(it.stone>0)){D.rr(c,x+7,y+h-11,w-14,5,2,'#0008');D.rr(c,x+7,y+h-11,Math.max(2,(w-14)*(1-it.t/it.E.cd)),5,2,'#ffd166')}
          if(it.d.grow&&it.gro){D.tx(c,'+'+it.gro,x+w-12,y+12,11,'#8be04e')}});
        if(drag&&drag.mv){const d=drag.from==='bag'?drag.it.d:drag.d,x=A.ptr.x-drag.dx,y=A.ptr.y-drag.dy;const [cx,cy]=cellAt(A.ptr.x,A.ptr.y,l);const tg=placed.find(o=>o!==drag.it&&cx>=o.x&&cx<o.x+o.d.w&&cy>=o.y&&cy<o.y+o.d.h);
          if(tg){const rc=bRecipe(d.id,tg.d.id),mg=d.id===tg.d.id&&(drag.it?drag.it.lv:1)===tg.lv&&tg.lv<3;if(rc||mg){SP.glow(c,ox+tg.x*cs+tg.d.w*cs/2,oy+tg.y*cs+tg.d.h*cs/2,70,'#ffd166',.7);D.tx(c,rc?`熔鑄 → ${sv.rec[rc[2]]?BIX[rc[2]].n:'？？？'}`:'升星！',200,oy-22,14,'#ffd166')}}
          else{const gx=Math.round((x-ox)/cs),gy=Math.round((y-oy)/cs);if(fits(d,gx,gy,drag.it)){c.fillStyle='#8be04e44';c.fillRect(ox+gx*cs,oy+gy*cs,d.w*cs,d.h*cs)}}
          c.globalAlpha=.88;bDrawItem(c,d,x,y,d.w*cs,d.h*cs,{lv:drag.it?drag.it.lv:1});c.globalAlpha=1;
          if(drag.from==='bag'&&phase==='shop'&&!(A.ptr.y>oy-24&&A.ptr.y<oy+GH*cs+24&&A.ptr.x>ox-24&&A.ptr.x<ox+GW*cs+24))D.tx(c,`放開賣掉 +${sellV(drag.it)} 金`,200,oy-22,14,'#ffd166')}
        fx.forEach(f=>{if(!f.t)return;c.save();c.globalAlpha=Math.min(1,f.l*2.5);c.font=`900 ${f.z}px -apple-system,system-ui,sans-serif`;c.textAlign='center';c.lineWidth=4;c.strokeStyle='#0a1222';const yy=f.y-(0.9-f.l)*40;c.strokeText(f.t,f.x,yy);c.fillStyle=f.c;c.fillText(f.t,f.x,yy);c.restore()});
      }};const A=arena(el,HND);
    /* 測試用掛勾 */window.__BG={get S(){return{phase,wave,waves,gold,hp:P.hp,mhp:P.mhp,foe,placed,offer,S,hero}},buy,sell,start:waveStart,expand,step(dt){A.t+=dt;HND.update(dt)},fuse:tryFuse,
      auto(){let guard=40;while(guard-->0){const aff=offer.map((d,i)=>[d,i]).filter(([d])=>d&&d.price<=gold).sort((a,b)=>b[0].R-a[0].R||(b[0].cd?1:0)-(a[0].cd?1:0));if(!aff.length)break;if(!buy(aff[0][1])){if(expN<3&&gold>=EXPC[expN])expand();else break}}
        for(let k=0;k<6;k++){let done=false;for(const a of placed){for(const b of placed){if(a!==b&&(bRecipe(a.d.id,b.d.id)||(a.d.id===b.d.id&&a.lv===b.lv&&b.lv<3))){if(tryFuse(a,b)==='ok'){done=true;break}}}if(done)break}if(!done)break}}};
    return{destroy(){A.stop();if(overlay&&overlay._close)overlay._close();document.querySelectorAll('.bgov').forEach(e=>e.remove());if(typeof PAUSED!=='undefined'&&PAUSED){}},giftAt:[4,10],gift(){if(A.done)return'';P.hp=P.mhp;if(phase==='fight'&&foe)foe.hp*=0.6;else gold+=5;return phase==='fight'?'神秘藥水：回滿血，魔物掉血':'神秘藥水：回滿血＋5 金'}};
  }};

