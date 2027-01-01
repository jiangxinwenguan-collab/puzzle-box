/* ===== 棋類對戰（圍爐象棋 pxq、圍爐五子棋 pgomo、圍爐暗棋 pdark）=====
   規則與電腦棋力在 26t6a（CHS）和 26m（DCK）；這裡是對局流程、連線資料和畫面。
   三款共用一套 duel()：兩個人下，房間裡多的人觀戰、猜誰會贏，下完輪流上場（贏的留下來守擂台）。
   狀態 s：p 兩個下棋的座位 [先手,後手]、t 輪到哪一邊、g 棋局、h 悔棋用的舊局面、q 排隊的座位、ask 正在問對方的事、bet 觀眾猜的邊 */
(()=>{const {def,one,btn,nm,rule,svgU,shuf}=PT,{XQ,GO}=CHS,D=window.DCK,CN=D.CN;
const cp=o=>JSON.parse(JSON.stringify(o));

/* ---------- 棋子與棋盤的圖 ---------- */
const KAI='&quot;Kaiti TC&quot;,&quot;BiauKai&quot;,&quot;DFKai-SB&quot;,&quot;STKaiti&quot;,&quot;KaiTi&quot;,&quot;Noto Serif TC&quot;,&quot;Songti TC&quot;,serif';
const pcSvg=(q,up)=>{const c=q>>3?'#20222e':'#b5231c';return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 108"><defs><radialGradient id="a" cx=".36" cy=".28" r=".85"><stop stop-color="${up?'#fff8e2':'#e9c78c'}"/><stop offset=".6" stop-color="${up?'#f1d9a6':'#c8965a'}"/><stop offset="1" stop-color="${up?'#d9b373':'#9a6430'}"/></radialGradient><linearGradient id="s" x2="0" y2="1"><stop stop-color="#b87a3c"/><stop offset="1" stop-color="#5a3010"/></linearGradient><filter id="w" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".02 .22" numOctaves="3" seed="${q+3}"/><feColorMatrix values="0 0 0 0 .42 0 0 0 0 .22 0 0 0 0 .06 0 0 0 .9 -.28"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>
<path d="M4 50V58A46 46 0 0096 58V50Z" fill="url(#s)"/><circle cx="50" cy="50" r="46" fill="url(#a)"/><circle cx="50" cy="50" r="46" filter="url(#w)" opacity=".5"/><circle cx="50" cy="50" r="45.200" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.600"/><circle cx="50" cy="50" r="46" fill="none" stroke="#6a3a14" stroke-width="1.400"/>`+
(up?`<circle cx="50" cy="50.800" r="37" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.600"/><circle cx="50" cy="50" r="37" fill="none" stroke="${c}" stroke-width="2.600"/><g font-family="${KAI}" font-weight="900" font-size="53" text-anchor="middle"><text x="50.500" y="70" fill="#fff" fill-opacity=".75">${CN[q>>3][q&7]}</text><text x="50" y="68.500" fill="${c}" stroke="${c}" stroke-width="1.300">${CN[q>>3][q&7]}</text></g>`
 :`<circle cx="50" cy="50" r="36" fill="none" stroke="#7a4a1c" stroke-width="2.200"/><g fill="#8a5524" stroke="#6a3c12" stroke-width=".8">${[0,1,2,3,4,5].map(i=>`<path transform="rotate(${i*60} 50 50)" d="M50 46C58 38 57 28 50 21C43 28 42 38 50 46Z"/>`).join('')}</g><circle cx="50" cy="50" r="6" fill="#e9c78c" stroke="#6a3c12" stroke-width="1.500"/>`)+'</svg>'};
/* 實拍棋子只差字：木餅用底圖，字另外疊上去（刻進木頭再上漆） */
const glSvg=q=>{const c=q>>3?'#1a1c26':'#a81a12',t=CN[q>>3][q&7];return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 108"><g font-family="${KAI}" font-weight="900" font-size="52" text-anchor="middle"><text x="50.800" y="70.400" fill="#ffe2b0" fill-opacity=".8">${t}</text><text x="50" y="69" fill="${c}" stroke="${c}" stroke-width="1.400">${t}</text></g></svg>`};
const pcC=q=>rule(q===16?'zqb':'zq'+q,svgU(pcSvg(q&15,q!==16)),q===16?'var(--pcx1)':`url("${svgU(glSvg(q&15))}"),var(--pcx0)`);
const stSvg=c=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="a" cx=".34" cy=".28" r=".8">${c===1?'<stop stop-color="#8a90a4"/><stop offset=".28" stop-color="#3a3e4e"/><stop offset="1" stop-color="#07080d"/>':'<stop stop-color="#fff"/><stop offset=".55" stop-color="#f4f1ea"/><stop offset="1" stop-color="#b3aa9c"/>'}</radialGradient></defs><circle cx="50" cy="50" r="47" fill="url(#a)"/><ellipse cx="35" cy="28" rx="15" ry="9" transform="rotate(-32 35 28)" fill="#fff" opacity="${c===1?.38:.95}"/><path d="M20 72A38 38 0 0072 82" fill="none" stroke="#fff" stroke-opacity="${c===1?.16:.6}" stroke-width="3" stroke-linecap="round"/></svg>`;
const stC=c=>rule('zqs'+c,svgU(stSvg(c)),`var(--pgo${c===1?0:1})`);
/* 木頭棋盤底：木紋＋斜邊 */
const wood=(w,h,a,b,c,sd,inner)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" x2=".8" y2="1"><stop stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient><filter id="w" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".004 .075" numOctaves="4" seed="${sd}"/><feColorMatrix values="0 0 0 0 .32 0 0 0 0 .15 0 0 0 0 .04 0 0 0 1.500 -.52"/></filter></defs><rect width="${w}" height="${h}" fill="url(#g)"/><rect width="${w}" height="${h}" filter="url(#w)" opacity=".6"/>${inner}</svg>`;
const BD={
 pxq:()=>{const X=x=>30+x*50,Y=y=>30+y*50,L=[];for(let y=0;y<10;y++)L.push(`M${X(0)} ${Y(y)}H${X(8)}`);for(let x=0;x<9;x++)L.push(x%8?`M${X(x)} ${Y(0)}V${Y(4)}M${X(x)} ${Y(5)}V${Y(9)}`:`M${X(x)} ${Y(0)}V${Y(9)}`);for(const y of[0,7])L.push(`M${X(3)} ${Y(y)}L${X(5)} ${Y(y+2)}M${X(5)} ${Y(y)}L${X(3)} ${Y(y+2)}`);
  const m=[];for(const[x,y]of[[1,2],[7,2],[1,7],[7,7],[0,3],[2,3],[4,3],[6,3],[8,3],[0,6],[2,6],[4,6],[6,6],[8,6]])for(const a of[-1,1])for(const b of[-1,1]){if(x+a<0||x+a>8)continue;m.push(`M${X(x)+a*5} ${Y(y)+b*14}V${Y(y)+b*5}H${X(x)+a*14}`)}
  return wood(460,510,'#eec98a','#dcae68','#c08a48',7,`<rect x="22" y="22" width="416" height="466" fill="none" stroke="#5a2e0c" stroke-width="3.500"/><path d="${L.join('')}" stroke="#5a2e0c" stroke-width="1.700" fill="none"/><path d="${m.join('')}" stroke="#5a2e0c" stroke-width="1.500" fill="none"/><g font-family="${KAI}" font-weight="700" font-size="34" fill="#6a3812" text-anchor="middle"><text x="118" y="267" letter-spacing="14">楚河</text><text x="352" y="267" letter-spacing="14">漢界</text></g>`)},
 pgomo:()=>{const P=[];for(let i=0;i<15;i++)P.push(`M20 ${20+i*30}H440M${20+i*30} 20V440`);return wood(460,460,'#f0cf8e','#e0b468','#c8954c',21,`<path d="${P.join('')}" stroke="#5a3410" stroke-width="1.200"/><rect x="20" y="20" width="420" height="420" fill="none" stroke="#5a3410" stroke-width="2.600"/>${[[3,3],[11,3],[7,7],[3,11],[11,11]].map(([x,y])=>`<circle cx="${20+x*30}" cy="${20+y*30}" r="4.200" fill="#5a3410"/>`).join('')}`)},
 pdark:()=>{const L=[];for(let i=0;i<=4;i++)L.push(`M${15+i*50} 15V415`);for(let i=0;i<=8;i++)L.push(`M15 ${15+i*50}H215`);return wood(230,430,'#d9a566','#b87c3e','#8a5424',4,`<rect x="11" y="11" width="208" height="408" fill="none" stroke="#4a2408" stroke-width="2.500"/><path d="${L.join('')}" stroke="#4a2408" stroke-width="1.300"/>${[0,1].map(k=>`<path d="M65 ${65+k*200}L165 ${165+k*200}M165 ${65+k*200}L65 ${165+k*200}" stroke="#4a2408" stroke-opacity=".35" stroke-width="1"/>`).join('')}`)}};
/* 棋盤格數：寬、高（單位＝一格），第一個點離邊多遠 */
const GEO={pxq:[9.2,10.2,.6,.6,9],pgomo:[15.333,15.333,.6667,.6667,15],pdark:[4.6,8.6,.8,.8,4]};

document.head.insertAdjacentHTML('beforeend',`<style id="zqcss">
.pty .zq{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 8px 14px;pointer-events:auto;background:radial-gradient(120% 70% at 50% 38%,#3b4664,#1c2338 62%,#11162a);border-radius:20px}
.pty .zq .pb{display:flex;align-items:center;gap:9px;width:100%;max-width:520px;min-height:50px;padding:4px 10px;border-radius:14px;background:#0b1020a6;flex:none}
.pty .zq .pb.on{background:#33405f;box-shadow:inset 0 0 0 2px #ffd166}
.pty .zq.net .pb.up{padding-left:58px}
.pty .zq .pb i.a{width:40px;height:40px;border-radius:50%;background:#2d3757 center/cover;flex:none}
.pty .zq .pb.off i.a{opacity:.45}
.pty .zq .pb>div{flex:1;min-width:0}
.pty .zq .pb b{display:flex;align-items:center;gap:6px;font-size:15px;line-height:1.3;white-space:nowrap;overflow:hidden}
.pty .zq .pb small{display:block;font-size:12.5px;color:#c9d0e6;line-height:1.35;min-height:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pty .zq .pb .cap{display:flex;height:19px;align-items:center}.pty .zq .pb .cap u{width:18px;height:19px;margin-right:-5px;background-position:center;background-size:100% 100%;flex:none}
.pty .zq .pb .ch{width:20px;height:21px;background-position:center;background-size:100% 100%;flex:none}
.pty .zq .pb em{font-style:normal;font-weight:900;font-size:22px;color:#ffe2a0;min-width:24px;text-align:right}
.pty .zq .bw{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;width:100%}
.pty .zq .bd{position:relative;background-size:100% 100%;border-radius:7px;box-shadow:0 0 0 5px #6a3a16,0 0 0 6px #a86a32,0 0 0 8px #34190a,0 14px 30px 4px #000a;flex:none}
.pty .zq .bd>*{position:absolute;width:calc(var(--u)*var(--z,.94));height:calc(var(--u)*var(--z,.94));translate:-50% -50%;border:0;padding:0;background-color:transparent;background-position:center;background-size:100% 100%;background-repeat:no-repeat;min-height:0}
.pty .zq .pc{filter:drop-shadow(0 2px 1.500px #0008);--z:.96;z-index:2;aspect-ratio:100/108}
.pty .zq .pc.pk{z-index:5;scale:1.13;filter:drop-shadow(0 8px 5px #0009) drop-shadow(0 0 4px #ffe27a)}
.pty .zq .pc.tg::after{content:"";position:absolute;inset:-5%;border-radius:50%;border:3px solid #ff3b2f;box-shadow:0 0 8px #ff3b2f,inset 0 0 8px #ff3b2f80}
.pty .zq .pc.ck{animation:zqck .5s 4 alternate}@keyframes zqck{to{filter:drop-shadow(0 0 9px #ff2a1a) drop-shadow(0 0 4px #ff2a1a)}}
.pty .zq .pc.fall{rotate:78deg;opacity:.75;transition:rotate .5s .3s}
.pty .zq .go{z-index:3}.pty .zq .go::after{content:"";position:absolute;inset:33%;border-radius:50%;background:#2f9e5a;box-shadow:0 0 0 2px #fff,0 0 8px #0008}
.pty .zq .fr{--z:.9;border-radius:50%;box-shadow:inset 0 0 0 3px #ffe27a;opacity:.85;z-index:1}
.pty .zq .to{--z:1.04;border-radius:26%;box-shadow:inset 0 0 0 3px #ffe27a,0 0 10px #ffe27a80;z-index:1}
.pty .zq .hn{--z:1.06;border-radius:50%;box-shadow:0 0 0 3px #5fd0ff,0 0 14px #5fd0ff;z-index:6;pointer-events:none;animation:pth .5s infinite alternate}
.pty .zq .sn{--z:.93;filter:drop-shadow(1px 2px 1.500px #0009);z-index:2;pointer-events:none}
.pty .zq .sn.l::after{content:"";position:absolute;inset:36%;border-radius:50%;background:#ff4a3a}
.pty .zq .sn.w{animation:zqw .45s infinite alternate;z-index:4}@keyframes zqw{to{filter:drop-shadow(0 0 7px #ffe27a) brightness(1.18);scale:1.1}}
.pty .zq .sn.gh{opacity:.62;z-index:4}
.pty .zq .cx{z-index:1;width:calc(var(--u)*14);height:2px;background:#e8404a;border-radius:1px;pointer-events:none}.pty .zq .cx.v{width:2px;height:calc(var(--u)*14)}
.pty .zq .sq{--z:1;z-index:3}
.pty .zq .bn{--z:.5;color:#c8202a;font-weight:900;display:grid;place-items:center;font-size:calc(var(--u)*.55);line-height:1;z-index:1;pointer-events:none}
.pty .zq .ms{width:100%;max-width:520px;min-height:48px;display:flex;gap:8px;align-items:center;justify-content:center;flex:none}
.pty .zq .ms .bt{min-height:46px}.pty .zq .ms p{margin:0;flex:1;text-align:center;font-size:15px;color:#ffe9b8;min-width:0}
.pty .zq .res{z-index:7;left:50%;top:50%;width:max-content;max-width:94%;height:auto;padding:14px 22px;border-radius:18px;background:#11162af0!important;text-align:center;box-shadow:0 8px 30px #000c,inset 0 0 0 2px #ffd166;animation:zqr .4s .5s both}
.pty .zq .res b{display:block;font-size:25px;line-height:1.25}.pty .zq .res span{display:block;font-size:15px;color:#ffe2a0;margin-top:3px}
@keyframes zqr{from{opacity:0;scale:.7}}
@media (prefers-reduced-motion:reduce){.pty .zq .sn.w,.pty .zq .pc.ck,.pty .zq .hn{animation:none}}
</style>`);

/* ---------- 對局流程 ---------- */
const TALK={cap:['這顆我收下了','不好意思啦','謝謝招待','剛好肚子餓','這步我等很久了'],lost:['啊！我怎麼沒看到','手滑了啦','痛痛痛','先記在帳上','那顆是送你的（逞強）'],start:['請多指教','手下留情喔','今天手氣不錯','先喝口茶再說'],win:['承讓承讓','運氣好而已','薑還是老的辣'],lose:['再一盤！剛剛不算','我是在讓你','茶太燙，分心了'],chk:['將軍！小心喔','將軍～','你的帥在發抖']};
const bsay=(s,X,i,k,p=1)=>{if(X.seats[i].bot&&Math.random()<p)X.say(i,one(TALK[k]))};
const duel=(id,G,d)=>{
  const fresh=(s,X)=>{s.g=G.init(X);s.t=0;s.h=[];s.mn=0;s.last=null;s.ph='go';s.ask=null;s.res=null;s.bet={};s.ud=[0,0];s.no=[-99,-99];for(const i of s.p)bsay(s,X,i,'start',.6)};
  const end=(s,X,w,t)=>{s.ph='end';s.ask=null;s.res={w,t};if(w<0){s.sc[s.p[0]]++;s.sc[s.p[1]]++}else{s.sc[s.p[w]]+=3;s.w[s.p[w]]++;bsay(s,X,s.p[w],'win',.8);bsay(s,X,s.p[1-w],'lose',.8);
      for(const k in s.bet)if(s.bet[k]===w){s.sc[k]++;s.hit[k]++}}
    X.snd(w<0?'coin':'win');s.fin=s.rd>=s.RD;s.until=s.fin?X.wait(3600):X.wait(X.opt.pass?6e5:X.online?12000:9000)};
  const next=(s,X)=>{if(s.fin){const draw=s.sc.every(v=>v===s.sc[0]);s.over={draw,title:draw?'平手！':undefined,why:s.res.t,rank:s.sc.map((v,i)=>({i,sc:v,tx:X.n>2?`${v} 分・贏 ${s.w[i]} 盤${s.hit[i]?`・猜中 ${s.hit[i]}`:''}`:s.RD>1?`贏 ${s.w[i]} 盤`:draw?'和棋':s.w[i]?s.res.t:'下次討回來'})).sort((a,b)=>b.sc-a.sc)};return}
    s.rd++;const w=s.res.w;if(s.q.length){/* 擂台：贏的留下，輸的去排隊；和棋換先手下來。新上場的先走 */const o=w<0?0:1-w,stay=s.p[1-o];s.q.push(s.p[o]);s.p=[s.q.shift(),stay]}else s.p=w<0?[s.p[1],s.p[0]]:[s.p[1-w],s.p[w]];/* 輸的下一盤先走 */fresh(s,X)};
  const turnOf=(s,i)=>s.p.indexOf(i);
  def(id,Object.assign({min:2,max:12,bmax:2,pmax:2,fill:2,plain:1,tl:60,openHand:1,duel:1,
    init(X){const o=shuf([...Array(X.n).keys()]);/* 有真人觀戰時電腦不佔位子 */o.sort((a,b)=>(X.seats[a].bot?1:0)-(X.seats[b].bot?1:0));const p=shuf(o.slice(0,2));const s={p,q:o.slice(2),sc:Array(X.n).fill(0),w:Array(X.n).fill(0),hit:Array(X.n).fill(0),rd:1,RD:Math.max(X.opt.rd||1,X.n-1)};fresh(s,X);return s},
    /* 打字聊天：觀棋不語。觀戰的人可以聊天，不能教棋 */
    mum:v=>v.ph==='go'&&!v.p.includes(v.me)?{t:'觀棋不語：可以聊天，不能教棋'}:null,
    hush(s,i,x,X,pre){if(!pre&&i>=0&&s.ph==='go'&&turnOf(s,i)<0&&/[車车馬马炮砲包相象士仕帥帅將将兵卒]|走|[下擋堵]這|[下擋堵]那|吃[他它掉這那]|快[擋堵翻跳退逃]|[左右上下中]面|[左右]邊|中間|旁邊|角落|這[顆格裡]|那[顆格裡]|活三|衝四|翻[開這那]/.test(x))return'觀棋不語，下完再講'},
    wait:s=>s.ph!=='go'?[]:s.ask?[s.p[1-s.ask.by]]:[s.p[s.t]],
    act(s,i,a,X){const me=turnOf(s,i);
      if(a.k==='next'){if(s.ph!=='end'||s.fin||X.online&&X.seats[i].id!==1)return false;s.until=1;return}
      if(s.ph!=='go')return false;
      if(a.k==='bet'){if(me>=0||s.mn>=G.bet||s.bet[i]!==undefined||a.v!==0&&a.v!==1)return false;s.bet[i]=a.v;X.say(i,`${X.nm(s.p[a.v])}會贏！`);return}
      if(me<0)return false;const F=s.p[1-me],solo=!X.online&&!X.opt.pass;
      if(a.k==='giveup'){end(s,X,1-me,`${X.nm(i)} 認輸`);return}
      if(a.k==='yes'||a.k==='no'){if(!s.ask||s.ask.by===me)return false;const q=s.ask;s.ask=null;if(a.k==='no'){s.no[q.by]=s.mn;X.say(i,q.k==='undo'?'起手無回喔':'還要下！');return}if(q.k==='draw'){end(s,X,-1,'雙方同意和棋');return}back(s,q.by);X.say(i,'好啦，讓你一次');return}
      if(s.ask)return false;
      if(a.k==='draw'){if(X.opt.pass){end(s,X,-1,'雙方同意和棋');return}if(s.mn<10)return'才剛開始，再下一下吧';if(s.mn-s.no[me]<6)return'對方剛說不要，等一下再問';if(X.isBot(F)&&!G.tired(s,1-me,X)){s.no[me]=s.mn;X.say(F,'還要下！');return}if(X.isBot(F)){end(s,X,-1,'雙方同意和棋');return}s.ask={k:'draw',by:me};X.say(i,'和棋好不好？');return}
      if(a.k==='undo'){if(!G.undo)return false;if(!s.h.some(z=>z.t===me))return'還沒有可以悔的棋';if(s.ud[me]>=3)return'一盤最多悔三次';if(solo||X.opt.pass){back(s,me);return}if(s.mn-s.no[me]<2)return'對方剛說不行';if(X.isBot(F)){back(s,me);X.say(F,'好啦，讓你一次');return}s.ask={k:'undo',by:me};X.say(i,'讓我悔一步！');return}
      if(a.k==='hint'){if(!solo||me!==s.t)return false;const m=G.bot(s,me,2,X);X.cast({k:'hint',m},i);return false}
      if(me!==s.t)return false;
      const snap=G.undo?{t:s.t,g:cp(s.g),last:s.last,mn:s.mn}:null,r=G.play(s,me,a,X);if(typeof r==='string'||r===false)return r;
      if(snap){s.h.push(snap);if(s.h.length>8)s.h.shift()}s.mn++;X.snd(r.cap?'chcap':'chess');
      if(r.cap&&r.big)bsay(s,X,F,'lost',.55);else if(r.cap)bsay(s,X,i,'cap',.22);
      if(!r.keep)s.t=1-s.t;const o=G.over(s,X);if(o){end(s,X,o.w,o.t);return}
      if(r.pop){X.cast({k:'pop',t:r.pop,c:'#ff7a5a'});bsay(s,X,i,'chk',.4)}},
    tick(s,X,t){if(s.ph==='end'&&!s.over&&t>=s.until){next(s,X);return true}},
    think:(s,i,X)=>s.ask?1200:s.mn<2?900:500+Math.random()*700,
    bot(s,i,X){const me=turnOf(s,i);if(s.ask)return{k:s.ask.k==='undo'||G.tired(s,me,X)?'yes':'no'};return G.bot(s,me,X.lv(i),X)||{k:'giveup'}},
    view(s,i,X){return Object.assign({p:s.p,t:s.t,mn:s.mn,last:s.last,ph:s.ph,ask:s.ask,res:s.res,sc:s.sc,wn:s.w,rd:s.rd,RD:s.RD,q:s.q,bet:s.bet,cb:s.mn<G.bet,ud:s.ud,fin:s.fin?1:0,host:X.seats[i].id===1?1:0},G.view(s,turnOf(s,i),X))},
    got(S,v,o){if(!o||v.mn!==o.mn||v.rd!==o.rd||v.ph!==o.ph||v.t!==o.t){S.ui.sel=null;S.ui.sure=0;S.ui.hn=null}if(S.ui.sel==null&&v.chain>=0)S.ui.sel=v.chain},
    paint(v,S){const me=v.p.indexOf(v.me),pass=S.mode==='pass',lo=pass?(v.rd%2?0:1):me>=0?me:0,U=S.ui;const W=S.root.clientWidth||390,H=S.root.clientHeight||640,ge=GEO[id],u=Math.max(16,Math.min((W-28)/ge[0],(H-214)/ge[1]));
      /* 一人一支：自己永遠在下面；一支手機輪流：棋盤不轉 */
      const flip=G.flip&&lo===1,my=me>=0&&v.w.includes(v.me)&&v.ph==='go'&&!v.ask;
      const bar=(k,up)=>{const i=v.p[k],q=S.seats[i],on=v.ph==='go'&&v.w.includes(i);return`<div class="pb${on?' on':''}${up?' up':''}${v.off[i]?' off':''}" data-s="${i}"><i class="a" style="background-image:url(${q.av})"></i><div><b>${G.chip(v,k)}${nm(i)}${v.off[i]?'（代打）':''}</b><small>${G.cap(v,k)||(on?q.bot||v.off[i]?'想棋中…':v.ask?'考慮中…':'輪到這邊':k===0&&v.mn===0?'先走':'')}</small></div>${v.RD>1?`<em>${v.wn[i]}</em>`:''}</div>`};
      const at=(x,y)=>`left:${((ge[2]+x)*u).toFixed(1)}px;top:${((ge[3]+y)*u).toFixed(1)}px`,pos=j=>{let x=j%ge[4],y=j/ge[4]|0;if(flip){x=ge[4]-1-x;y=Math.round(ge[1]-2*ge[3])-y}return at(x,y)};
      let res='';if(v.ph==='end'){const r=v.res;res=`<div class="res"><b>${r.w<0?'和棋':v.p[r.w]===v.me&&S.mode!=='pass'?'你贏了！':`${S.seats[v.p[r.w]].nm} 贏了`}</b><span>${r.t}</span>${Object.keys(v.bet).length&&r.w>=0?`<span>${Object.keys(v.bet).filter(k=>v.bet[k]===r.w).map(k=>nm(+k)).join('、')||'沒有人'} 猜中</span>`:''}</div>`}
      let ms;const big=v.RD>1?`第 ${v.rd}／${v.RD} 盤`:'';
      if(v.ph==='end'){const nx=v.q.length?`下一個上場：${nm(v.q[0])}`:'下一盤輸的先走';ms=v.fin?`<p>${big?big+'，':''}結算中…</p>`:`<p>${nx}</p>${S.mode!=='net'||v.host?btn('next','下一盤',{c:'g'}):''}`}
      else if(me<0)ms=v.bet[v.me]!==undefined?`<p>${big}　你猜 ${nm(v.p[v.bet[v.me]])} 會贏</p>`:v.cb?`<p style="flex:.7">猜誰會贏？</p>${[0,1].map(k=>btn('bet',S.seats[v.p[k]].nm,{v:k})).join('')}`:`<p>${big}　觀戰中${v.q[0]===v.me?'，下一個換你上場':''}</p>`;
      else if(v.ask)ms=v.ask.by===me&&!pass?`<p>等對方回答…</p>`:`<p>${nm(v.p[v.ask.by])} ${v.ask.k==='undo'?'想悔一步':'想和棋'}</p>${btn('no','不要')}${btn('yes','好',{c:'g'})}`;
      else if(U.sure)ms=`<p>確定要認輸嗎？</p>${btn('_c','繼續下')}${btn('giveup','認輸',{c:'r'})}`;
      else ms=(G.ms&&G.ms(v,S,my))||`${G.undo?btn('undo','悔棋',{off:!v.mn||v.ud[me]>=3}):''}${S.mode==='solo'?btn('hint','提示',{off:!my}):''}${btn('draw','和棋')}${btn('_sure','認輸')}`;
      return{mid:`<div class="zq ${id}${S.mode==='net'?' net':''}">${bar(1-lo,1)}<div class="bw"><div class="bd ${rule('zq_'+id,svgU(BD[id]()))}" data-a="sq" data-v="-1" style="width:${(ge[0]*u).toFixed(1)}px;height:${(ge[1]*u).toFixed(1)}px;--u:${u.toFixed(2)}px">${G.board(v,S,{my,me,pos,at,flip})}${U.hn!=null?[].concat(U.hn).map(j=>`<i class="hn" style="${pos(j)}"></i>`).join(''):''}${res}</div></div>${bar(lo,0)}<div class="ms">${ms}</div></div>`}},
    after(v,S,root){const o=S.zm;S.zm=[v.rd,v.mn,v.ph];if(!o||o[0]!==v.rd||o[1]>=v.mn||window.__ptfast)return;if(G.fx)G.fx(v,S,root)},
    cast(m,S){if(m.k==='hint'&&m.m){const a=m.m;S.ui.hn=G.hint(a);S.redraw()}},
    on:Object.assign({_sure(S){S.ui.sure=1;S.redraw()},_c(S){S.ui.sure=0;S.redraw()},giveup(S){S.ui.sure=0;S.send({k:'giveup'})},sq(S,x){const v=S.v;if(!v||v.ph!=='go'||v.ask||!v.w.includes(v.me)||v.p.indexOf(v.me)<0)return;G.tap(S,v,+x,v.p.indexOf(v.me))}},G.on||{})},d))};
/* 悔棋：退到自己上一次要走的時候 */
const back=(s,me)=>{let z;while((z=s.h.pop())){s.g=z.g;s.t=z.t;s.last=z.last;s.mn=z.mn;if(z.t===me)break}s.ud[me]++};
/* 走動的棋子落下、被吃的地方冒一圈 */
const boom=(root,el,c)=>{const L=root.querySelector('.fxl');if(!L||!el)return;const a=root.getBoundingClientRect(),b=el.getBoundingClientRect(),x=b.left-a.left+b.width/2,y=b.top-a.top+b.height/2;for(let i=0;i<12;i++){const e=document.createElement('i'),r=i/12*6.283,z=b.width*(.8+Math.random()*.7);e.style.cssText=`position:absolute;left:${x}px;top:${y}px;width:8px;height:8px;margin:-4px;border-radius:${i%2?'50%':'2px'};background:${i%3?c:'#ffe2a0'}`;L.appendChild(e);e.animate([{transform:'none',opacity:0},{opacity:1,offset:.1},{transform:`translate(${Math.cos(r)*z}px,${Math.sin(r)*z}px) rotate(${r*90}deg) scale(.2)`,opacity:0}],{duration:520,delay:170,easing:'cubic-bezier(.1,.7,.4,1)',fill:'both'}).onfinish=()=>e.remove()}};
const mvFx=(v,S,root)=>{const L=v.last;if(!L)return;const e=root.querySelector(`.pc[data-v="${L[1]}"]`);if(!e)return;if(L[0]===L[1])e.animate([{transform:'perspective(300px) rotateY(180deg) scale(1.1)',filter:'brightness(.6)'},{transform:'perspective(300px) rotateY(90deg) scale(1.25)',filter:'brightness(.7)'},{transform:'none',filter:'none'}],{duration:380,easing:'ease-out'});else if(L[2])boom(root,e,L[2]>>3?'#4a4e62':'#d8402c')};
const caps=l=>l.length?`<span class="cap">${l.sort((a,b)=>(b&7)-(a&7)).map(q=>`<u class="${pcC(q)}"></u>`).join('')}</span>`:'';
/* 棋子＋可以走的點（象棋、暗棋共用） */
const pieces=(v,o,mv,ex)=>{let h='';if(v.last){const[a,b]=v.last;if(a!==b)h+=`<i class="fr" style="${o.pos(a)}"></i>`;h+=`<i class="to" style="${o.pos(b)}"></i>`}
  const T=new Set(mv.map(m=>m[1]));v.b.forEach((q,j)=>{if(q)h+=`<button class="pc ${pcC(q)} ${ex.sel===j?'pk':''} ${T.has(j)?'tg':''} ${ex.cl?ex.cl(q,j):''}" data-k="z${v.rd}_${v.d[j]}" data-a="sq" data-v="${j}" style="${o.pos(j)}" aria-label="${q===16?'蓋著的棋':(q>>3?'黑':'紅')+CN[q>>3][q&7]}"></button>`;else if(T.has(j))h+=`<button class="go" data-a="sq" data-v="${j}" style="${o.pos(j)}" aria-label="走到這裡"></button>`});return h};

/* ---------- 圍爐象棋 ---------- */
{const key=(b,t)=>b.map(q=>q.toString(16)).join('')+t;
/* 走這步會不會變成「一直將軍、同一局面第三次」：照規則要換走法。回傳 1 長將、2 雙方都沒在長將（和棋）、0 沒事 */
const rep=(g,c,f,t)=>{if(g.b[t])return 0;const b=g.b.slice();b[t]=b[f];b[f]=0;const k=key(b,1-c),at=[];g.ks.forEach((x,i)=>{if(x[0]===k)at.push(i)});if(at.length<2)return 0;const ck=XQ.chk(b,1-c)?1:0,seg=g.ks.slice(at[at.length-2]+1).concat([[k,ck]]),n=seg.length;const mine=seg.filter((_,i)=>(n-1-i)%2===0).every(x=>x[1]),his=seg.filter((_,i)=>(n-1-i)%2===1).every(x=>x[1]);return mine&&!his?1:his&&!mine?0:2};
const legal=(g,c)=>XQ.legal(g.b,c).filter(m=>rep(g,c,m/100|0,m%100)!==1);
const EAT=['','兵','炮','馬','車','象','士','將'];
duel('pxq',{flip:1,undo:1,bet:12,
  init(){const b=XQ.init();return{b,d:b.map((q,i)=>q?i:-1),ks:[[key(b,0),0]],qt:0}},
  play(s,c,a){if(a.k!=='mv')return false;const g=s.g,f=a.f|0,t=a.t|0,q=g.b[f];if(!q||q>>3!==c||!XQ.gen(g.b,c).includes(f*100+t))return false;if(!XQ.legal(g.b,c).includes(f*100+t))return XQ.chk(g.b,c)?'正被將軍，要先解圍':'這樣走，自己的將帥會被吃掉';const rp=rep(g,c,f,t);if(rp===1)return'不能一直重複將軍，換一步走';
    const z=g.b[t];g.b[t]=q;g.b[f]=0;g.d[t]=g.d[f];g.d[f]=-1;const ck=XQ.chk(g.b,1-c)?1:0,k=key(g.b,1-c);if(z){g.ks=[];g.qt=0}else g.qt++;if((q&7)===1&&!z)g.ks=[];/* 兵不會倒退，之前的局面不可能再出現 */g.ks.push([k,ck]);g.rp=rp===2?1:0;s.last=[f,t,z];return{cap:z,big:z&&[2,3,4].includes(z&7),pop:ck?'將軍！':''}},
  over(s,X){const g=s.g,c=s.t,l=legal(g,c);if(!l.length)return{w:1-c,t:XQ.chk(g.b,c)?'將死':XQ.legal(g.b,c).length?'只剩重複將軍可走':'困斃，沒有棋可以走'};if(g.rp)return{w:-1,t:'同樣的局面出現三次'};if(g.qt>=120)return{w:-1,t:'連續 60 回合沒有吃子'};if(XQ.dead(g.b))return{w:-1,t:'雙方都沒有能過河的棋了'};return null},
  bot(s,c,lv){const g=s.g,l=legal(g,c),cnt={};for(const x of g.ks)cnt[x[0]]=(cnt[x[0]]|0)+1;const e=XQ.ev(g.b,c),pen=m=>{const b=g.b,f=m/100|0,t=m%100;if(b[t])return 0;b[t]=b[f];b[f]=0;const n=cnt[key(b,1-c)]|0;b[f]=b[t];b[t]=0;return n?(e>-120?90*n:-60*n):0},r=XQ.think(g.b,c,l,lv,pen);return r&&{k:'mv',f:r.m/100|0,t:r.m%100}},
  tired(s,c){return s.mn>50&&XQ.ev(s.g.b,c)<60},
  view(s){return{b:s.g.b,d:s.g.d,ck:s.ph==='go'&&XQ.chk(s.g.b,s.t)?1:0,qt:s.g.qt}},
  chip:(v,k)=>`<span class="ch ${pcC(k*8+7)}"></span>`,
  cap(v,k){const n=[0,5,2,2,2,2,2,1],o=[];for(let q=1;q<8;q++){const e=(1-k)*8+q,h=v.b.filter(x=>x===e).length;for(let i=h;i<n[q];i++)o.push(e)}return caps(o)},
  board(v,S,o){const U=S.ui,mv=o.my&&U.sel!=null?XQ.legal(v.b.slice(),o.me).filter(m=>(m/100|0)===U.sel).map(m=>[U.sel,m%100]):[],L=v.res&&v.res.w>=0&&/將死|困斃/.test(v.res.t)?(1-v.res.w)*8+7:-1;return pieces(v,o,mv,{sel:o.my?U.sel:-1,cl:q=>q===L?'fall':v.ck&&q===v.t*8+7?'ck':''})},
  ms:(v,S,my)=>v.qt>=100?`<p>再 ${Math.ceil((120-v.qt)/2)} 回合沒吃子就和棋</p>${btn('_sure','認輸',{c:''})}`:'',
  tap(S,v,j,me){const U=S.ui,q=j>=0?v.b[j]:0;if(q&&q>>3===me){U.sel=U.sel===j?null:j;S.redraw();return}if(U.sel!=null&&j>=0){S.send({k:'mv',f:U.sel,t:j});return}if(U.sel!=null){U.sel=null;S.redraw()}},
  hint:a=>[a.f,a.t],fx:mvFx},{tip:'先把車馬炮都動出來，再一起進攻'})}

/* ---------- 圍爐五子棋 ---------- */
duel('pgomo',{undo:1,bet:10,
  init(X){return{b:Array(225).fill(0),fb:X.opt.fb?1:0,w:null}},
  play(s,c,a){if(a.k!=='put')return false;const g=s.g,p=a.p|0;if(p<0||p>224||g.b[p])return false;if(g.fb&&!c){const r=GO.ban(g.b,p);if(r)return`禁手：黑棋不能下${r}`}g.b[p]=c+1;s.last=[p,p,0];g.w=GO.five(g.b,p,c+1,g.fb&&!c);return{}},
  over(s){const g=s.g;if(g.w)return{w:1-s.t,t:'連成五顆'};if(g.b.every(Boolean))return{w:-1,t:'棋盤下滿了'};if(g.fb&&!s.t&&s.mn>200&&!g.b.some((z,p)=>!z&&!GO.ban(g.b,p)))return{w:-1,t:'黑棋沒有地方可以下'};return null},
  bot(s,c,lv){const p=GO.think(s.g.b,c+1,lv,s.g.fb);return p>=0?{k:'put',p}:null},
  tired:s=>s.mn>120,
  view(s,me){const g=s.g,bn=[];if(g.fb&&s.t===0&&s.ph==='go'&&s.mn>5)for(const p of GO.near(g.b))if(GO.ban(g.b,p))bn.push(p);return{b:g.b,win:g.w,bn,fb:g.fb}},
  chip:(v,k)=>`<span class="ch ${stC(k+1)}"></span>`,cap:()=>'',
  board(v,S,o){let h='';const U=S.ui,W=new Set(v.win||[]);v.b.forEach((z,j)=>{if(z)h+=`<i class="sn ${stC(z)}${v.last&&v.last[0]===j?' l':''}${W.has(j)?' w':''}" data-j="${j}" style="${o.pos(j)}"></i>`;else if(o.my)h+=`<button class="sq" data-a="sq" data-v="${j}" style="${o.pos(j)}" aria-label="${j%15+1} 之 ${(j/15|0)+1}"></button>`});
    if(o.my)for(const p of v.bn||[])h+=`<i class="bn" style="${o.pos(p)}">×</i>`;if(o.my&&U.sel!=null&&!v.b[U.sel])h+=`<i class="cx" style="${o.at(7,U.sel/15|0)}"></i><i class="cx v" style="${o.at(U.sel%15,7)}"></i><i class="sn gh ${stC(o.me+1)}" style="${o.pos(U.sel)}"></i>`;return h},
  ms:(v,S,my)=>my&&S.ui.sel!=null?`<p>再點一次同一格也可以</p>${btn('_c2','取消')}${btn('_put','下這裡',{c:'g'})}`:'',
  on:{_put(S){const p=S.ui.sel;if(p!=null)S.send({k:'put',p})},_c2(S){S.ui.sel=null;S.redraw()}},
  tap(S,v,j){if(j<0||v.b[j])return;if(S.ui.sel===j)S.send({k:'put',p:j});else{S.ui.sel=j;S.ui.hn=null;S.redraw()}},
  hint:a=>a.p,fx(v,S,root){const e=v.last&&root.querySelector(`.sn[data-j="${v.last[0]}"]`);e&&e.animate([{transform:'scale(1.5) translateY(-30%)',opacity:.2},{transform:'none',opacity:1}],{duration:190,easing:'ease-in'})}},{tip:'對方連三顆、兩頭都空的時候就要擋'});

/* ---------- 圍爐暗棋（台灣暗棋） ---------- */
{/* 玩法 md：'' 一般、1 連吃、3 半副；僵局 ed：'' 和棋、1 比剩下的棋 */
const LIM=30,own=(g,c)=>g.c<0?-1:c?1-g.c:g.c,num=(b,k)=>b.filter(q=>q&&(q>>3&1)===k).length,val=(b,k)=>b.reduce((a,q)=>a+(q&&(q>>3&1)===k?D.CV[q&7]:0),0);
const mvs=(g,c)=>{const k=own(g,c);return k<0?[]:D.moves(g.b,k).filter(m=>g.ch<0||m[0]===g.ch&&m[2])};
duel('pdark',{undo:0,bet:14,
  init(X){const md=X.opt.md|0,p=[];for(let c=0;c<2;c++)for(let k=1;k<8;k++)for(let i=0;i<(md===3?Math.ceil(D.CT[k]/2):D.CT[k]);i++)p.push(c*8+k+16);while(p.length<32)p.push(0);const b=shuf(p);return{b,d:b.map((q,i)=>q?i:-1),c:-1,qt:0,ch:-1,md,ed:X.opt.ed?1:0,dead:[],ks:{}}},
  play(s,c,a,X){const g=s.g;if(a.k==='stop'){if(g.ch<0)return false;g.ch=-1;return{}}
    if(a.k==='flip'){const i=a.f|0;if(!(g.b[i]>15)||g.ch>=0)return false;g.b[i]-=16;g.qt=0;g.ks={};s.last=[i,i,0];if(g.c<0){const k=g.b[i]>>3&1;g.c=c?1-k:k;X.cast({k:'pop',t:`${X.nm(s.p[c])} 是${k?'黑':'紅'}方`,c:k?'#c8d0ff':'#ff8a7a'})}return{}}
    if(a.k!=='mv')return false;const f=a.f|0,t=a.t|0,m=mvs(g,c).find(m=>m[0]===f&&m[1]===t);if(!m)return g.ch>=0?'連吃只能用同一顆棋再吃':'這樣不能走';
    const z=g.b[t],q=g.b[f];g.b[t]=q;g.b[f]=0;g.d[t]=g.d[f];g.d[f]=-1;s.last=[f,t,z||0];g.ch=-1;
    if(z){g.qt=0;g.ks={};g.dead.push(z);if(g.md===1){g.ch=t;if(!mvs(g,c).length)g.ch=-1}}else{g.qt++;const k=g.b.map(x=>x>15?'?':x.toString(16)).join('')+c;g.ks[k]=(g.ks[k]|0)+1;if(g.ks[k]>=3)g.rp=1}
    return{cap:z,big:z&&(z&7)>4,keep:g.ch>=0,pop:g.ch>=0?'可以連吃！':z&&(z&7)===7?(q&7)===1?'小兵立大功！':'將帥被吃了！':''}},
  over(s){const g=s.g;if(g.c<0)return null;const a=num(g.b,own(g,0)),b=num(g.b,own(g,1));if(!a||!b)return{w:a?0:1,t:'把對方的棋吃光了'};if(g.ch<0&&!g.b.some(q=>q>15)&&!mvs(g,s.t).length)return{w:1-s.t,t:'對方沒有棋可以走'};
    if(g.rp||g.qt>=LIM){const why=g.rp?'同樣的局面出現三次':`雙方 ${LIM} 步沒翻棋也沒吃子`;if(!g.ed)return{w:-1,t:why};const x=val(g.b,own(g,0)),y=val(g.b,own(g,1));return x===y?{w:-1,t:why}:{w:x>y?0:1,t:'僵持不下，剩下的棋比較大'}}return null},
  bot(s,c,lv){const g=s.g,k=own(g,c);if(k<0){const h=[];g.b.forEach((q,i)=>{if(q>15)h.push(i)});return h.length?{k:'flip',f:one(h)}:null}
    if(g.ch>=0){const m=mvs(g,c).sort((x,y)=>D.CV[y[2]&7]-D.CV[x[2]&7])[0];return m?{k:'mv',f:m[0],t:m[1]}:{k:'stop'}}
    /* 重複過的局面先避開，贏的時候才不會來回走 */
    const last=g.lm&&g.lm[c],r=D.best(g.b,k,[1,2,3][lv],[7,2.6,1.1][lv],last?[last]:null);if(!r)return null;const m=r[1];g.lm=g.lm||[null,null];g.lm[c]=m[0]===m[1]?null:[m[0],m[1]];return m[0]===m[1]?{k:'flip',f:m[0]}:{k:'mv',f:m[0],t:m[1]}},
  tired(s,c){const g=s.g;return s.mn>40&&g.c>=0&&val(g.b,own(g,c))<=val(g.b,own(g,1-c))},
  /* 蓋著的棋一律送 16，誰都看不到是什麼 */
  view(s){const g=s.g;return{b:g.b.map(q=>q>15?16:q),d:g.d,c:g.c,chain:g.ch>=0?g.ch:-1,dead:g.dead,qt:g.qt,ed:g.ed,md:g.md}},
  chip:(v,k)=>v.c<0?`<span class="ch ${pcC(16)}"></span>`:`<span class="ch ${pcC((k?1-v.c:v.c)*8+7)}"></span>`,
  cap(v,k){if(v.c<0)return'';const e=1-(k?1-v.c:v.c);return caps(v.dead.filter(q=>(q>>3&1)===e).map(q=>q&15))},
  board(v,S,o){const U=S.ui,k=v.c<0?-1:o.me?1-v.c:v.c,mv=o.my&&U.sel!=null&&k>=0?D.moves(v.b,k).filter(m=>m[0]===U.sel&&(v.chain<0||m[2])):[];return pieces(v,o,mv,{sel:o.my?U.sel:-1})},
  ms(v,S,my){if(my&&v.chain>=0)return`<p>這顆還可以再吃</p>${btn('stop','不吃了，換對方')}`;if(v.c<0)return`<p>${my?'點一顆棋翻開，翻到什麼顏色就是哪一方':'等對方翻第一顆棋'}</p>`;if(v.qt>=18)return`<p>再 ${LIM-v.qt} 步沒翻棋也沒吃子就${v.ed?'比剩下的棋':'和棋'}</p>${btn('_sure','認輸')}`;return''},
  tap(S,v,j,me){const U=S.ui,q=j>=0?v.b[j]:0,k=v.c<0?-1:me?1-v.c:v.c;if(v.chain>=0){if(j>=0&&j!==v.chain)S.send({k:'mv',f:v.chain,t:j});return}
    if(U.sel!=null&&j>=0&&j!==U.sel&&D.moves(v.b,k).some(m=>m[0]===U.sel&&m[1]===j)){S.send({k:'mv',f:U.sel,t:j});return}
    if(q===16){S.send({k:'flip',f:j});return}if(q&&q>>3===k){U.sel=U.sel===j?null:j;S.redraw();return}if(U.sel!=null){if(q)S.send({k:'mv',f:U.sel,t:j});U.sel=null;S.redraw()}},
  hint:a=>a.k==='flip'?a.f:[a.f,a.t],fx:mvFx},{tip:'大棋先躲在蓋著的棋旁邊，看到能吃的再出手'})}

PT.zq={pcC,stC,bdC:id=>rule('zq_'+id,svgU(BD[id]()))};/* 做首頁預覽圖用 */
/* 轉向或視窗大小變了，棋盤重算 */
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{const S=PT.S;if(S&&S.root&&S.v&&PT.DEF[S.gid].duel)S.redraw()},120)});
})();
