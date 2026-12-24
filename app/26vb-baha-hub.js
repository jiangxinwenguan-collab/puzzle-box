/* 不分關卡的遊戲共用：每款有自己的大本營（地圖、街道、碼頭…），在裡面決定下一步。
   play(g,0)＝大本營；play(g,n+1)＝用難度 n 打一場，要打什麼記在存檔的 m */
const HB=(()=>{const {T,mk,E}=XK,D={},C={};const key=id=>'puzzlebox.hb.'+id;
const st=id=>{if(!C[id]){let o={};try{o=JSON.parse(localStorage.getItem(key(id)))||{}}catch(e){}C[id]=Object.assign({c:0,up:{}},o)}return C[id]};
/* _t 是存檔時間：雲端同步整份選較新的，花掉的錢才不會回來 */
const save=id=>{const s=st(id);s._t=Date.now();try{localStorage.setItem(key(id),JSON.stringify(s))}catch(e){}};
const lv=(id,k)=>{const s=st(id);return(s.up[k]|0)+((s.run&&s.run.md&&s.run.md[k])||0)};
{const L=GROW.lv;GROW.lv=(id,k)=>D[id]?lv(id,k):L(id,k)}
/* 小目標：一次一個，幾場內就做得到，完成馬上給錢再換下一個；沒有時限、不會過期 */
const GL=[['w',3,n=>`贏 ${n} 場`],['c',150,n=>`賺 ${n} 金幣`],['s',2,n=>`拿 ${n} 次三星`],['w',5,n=>`贏 ${n} 場`],['r',3,n=>`連贏 ${n} 場`],['c',400,n=>`賺 ${n} 金幣`]];
const goal=id=>{const s=st(id),L=(D[id]&&D[id].goals)||GL;const i=s.gi|0,q=L[i%L.length],r=Math.floor(i/L.length);return{k:q[0],n:Math.round(q[1]*(q[0]==='c'?1+r*.6:Math.min(2,1+r*.34))),f:q[2],v:s.gv|0,pay:40+Math.min(20,i)*12}};
const goalT=id=>{const g=goal(id);return`小目標：${g.f(g.n)}（${Math.min(g.v,g.n)}／${g.n}）`};
/* 打完一場記一次；o={win,star,coin}，完成回傳獎金 */
const tick=(id,o)=>{const s=st(id),g=goal(id);if(g.k==='w'&&o.win)s.gv=g.v+1;else if(g.k==='s'&&o.star>2)s.gv=g.v+1;else if(g.k==='c')s.gv=g.v+Math.max(0,o.coin|0);else if(g.k==='r')s.gv=o.win?g.v+1:0;if((s.gv|0)>=g.n){s.gi=(s.gi|0)+1;s.gv=0;s.c+=g.pay;return g.pay}return 0};
const cost=(u,l)=>Math.round(u[4]*Math.pow(1.42,l)/5)*5;
const coin=(c,x,y,r)=>SP.coin?SP.coin(c,x,y,r):0;
/* 大本營畫面：def.home(H) 回傳 {draw,down,move,up,tip,btns} */
function home(g,def,el,ui){const H={g,st:st(g.id),save:()=>save(g.id),modal:null,mt:0,fx:SOLID.fx(),num:BK.nums(),BU:BK.bursts()};let scr=0,drag=null;
  H.go=m=>{H.st.m=m;H.save();beep(660,.1,'triangle',.06);A.after(.12,()=>play(g,(m.n|0)+1))};H.open=m=>{H.modal=m;H.mt=A.t;scr=0;beep(520,.05)};H.close=()=>{H.modal=null;beep(400,.04)};
  H.pay=v=>{if(H.st.c<v){beep(170,.08);H.num.add(200,A.H*.4,'錢不夠','#ff9a8a',18);return false}H.st.c-=v;H.save();return true};
  H.ups=()=>H.open({t:def.upT||'升級',up:1});
  let V=null;const BR=()=>{const b=(V.btns?V.btns():[]).filter(Boolean),w=384-(b.length-1)*8,k=b.map(q=>q[3]||1),s=k.reduce((a,q)=>a+q,0);let x=8;return b.map((q,i)=>{const r=[x,A.H-58,w*k[i]/s,50];x+=r[2]+8;return r})};
  const MR=()=>{const m=H.modal,U=def.up||[],h=m.up?Math.min(A.H-90,74+U.length*64+62):(m.h||150)+(m.t?44:16)+((m.btns||[]).length?64:10),y=Math.max(40,(A.H-h)/2);return[18,y,364,h]};
  const MB=()=>{const [x,y,w,h]=MR(),b=H.modal.up?[['關閉',0,H.close]]:H.modal.btns||[],W=w-24-(b.length-1)*8;return b.map((q,i)=>[x+12+i*(W/b.length+8),y+h-58,W/b.length,46])};
  const A=mk(el,ui,{hd:1,update(dt){V&&V.update&&V.update(dt);BK.tip(A,H.modal?'':def.goals===0||Math.floor(A.t/4)%2===0?V&&V.tip?V.tip():'':goalT(g.id))},
    draw(c){const t=A.t;V.draw(c,t);BK.card(c,8,8,384,38);coin(c,28,27,11);T(c,String(H.st.c),45,27.5,16,'#ffd86a',null,'left');const s=V.info?V.info():'';T(c,s,382,27.5,14,'#e6ecfa',null,'right');const b=(V.btns?V.btns():[]).filter(Boolean);BR().forEach((r,i)=>BK.btn(c,...r,b[i][0],b[i][1],b.length>2?15:17));H.fx.draw(c,1/60);H.BU.draw(c,1/60);
      if(H.modal){const m=H.modal,u=E.out(clamp((t-H.mt)*5,0,1)),[x,y,w,h]=MR();c.fillStyle=`rgba(5,8,16,${.66*u})`;c.fillRect(0,0,400,A.H);c.save();c.globalAlpha=u;c.translate(0,(1-u)*24);BK.card(c,x,y,w,h,{f:'#161e33',r:16});if(m.t)T(c,m.t,200,y+28,19,'#fff');
        if(m.up){(def.up||[]).forEach((q,i)=>{const l=H.st.up[q[0]]|0,mx=l>=q[3],Y=y+52+i*64,p=cost(q,l),nd=mx?null:HW.need(def,q,l),can=H.st.c>=p&&!mx&&(!nd||HW.has(nd));BK.card(c,x+10,Y,w-20,58,{f:'#0f1628'});T(c,q[1],x+24,Y+18,15,'#fff',null,'left');T(c,q[2],x+24,Y+39,12,'#aab6d4',null,'left');if(nd){HW.icon(c,nd[0],x+w-150,Y+39,12);T(c,`${HW.n(nd[0])}／${nd[1]}`,x+w-136,Y+39.5,12.5,HW.has(nd)?'#8affc0':'#ff9a8a',null,'left')}for(let k=0;k<q[3];k++){c.fillStyle=k<l?'#ffd86a':'#33405f';c.beginPath();c.roundRect(x+130+k*13,Y+13,10,9,3);c.fill()}BK.btn(c,x+w-94,Y+10,76,38,mx?'滿級':String(p),can,15)})}else if(m.draw)m.draw(c,x,y+(m.t?46:14),w,t);
        const B=m.up?[['關閉',0]]:m.btns||[];MB().forEach((r,i)=>BK.btn(c,...r,B[i][0],B[i][1],16));c.restore()}H.num.draw(c,1/60)},
    down(x,y){if(H.modal){const m=H.modal,[X,Y,w,h]=MR(),b=MB(),B=m.up?[['關閉',0,H.close]]:m.btns||[];if(A.t-H.mt<.15)return;for(let i=0;i<b.length;i++)if(inR(x,y,b[i])){B[i][2]();return}if(m.up){(def.up||[]).forEach((q,i)=>{const l=H.st.up[q[0]]|0,r=[X+w-100,Y+52+i*64,92,58];if(!inR(x,y,r)||l>=q[3])return;const nd=HW.need(def,q,l);if(nd&&!HW.has(nd)){beep(170,.08);H.num.add(200,A.H*.4,`${HW.G[nd[0]][0]}不夠，市集買得到`,'#ff9a8a',17);return}if(H.pay(cost(q,l))){if(nd)HW.add(nd[0],-nd[1]);H.st.up[q[0]]=l+1;H.save();[660,880].forEach((f,k)=>beep(f,.1,'sine',.06,k*.07));H.BU.hit(X+w-56,Y+81+i*64,3,1)}});return}if(m.down){m.down(x,y-(Y+(m.t?46:14)),X,w);return}if(!inR(x,y,[X,Y,w,h])&&!m.must)H.close();return}
      const b=(V.btns?V.btns():[]).filter(Boolean),R_=BR();for(let i=0;i<b.length;i++)if(inR(x,y,R_[i])){b[i][2]();return}V.down&&V.down(x,y)},
    move(x,y){if(!H.modal&&V.move)V.move(x,y)},up(x,y){if(!H.modal&&V.up)V.up(x,y)}});
  H.A=A;V=def.home(H);H.V=V;if(def.world){const b0=V.btns;V.btns=()=>{const b=(b0?b0():[]).filter(Boolean);return[['市集',0,()=>HW.open(H,def),.8]].concat(b)}}$('mv').textContent='';
  return{destroy(){A.stop()},_A:A,_every:.5,_S:()=>({ok:true,hub:1}),_H:H,_bot(){if(H.modal){const m=H.modal,b=m.up?null:(m.btns||[]).find(q=>q[1]);if(b)b[2]();else if(m.bot)m.bot();else H.modal=null}else if(V.bot)V.bot()}}}
/* def：place 大本營名字、title(st) 這一場的名字、win(st,星,S)/lose(st,S) 回傳 {t,p,b,again} */
const wrap=(id,def)=>{const g=GAMES.find(q=>q.id===id);if(!g)return;D[id]=def;delete GROW.DEF[id];const S0=g.start;g.endless=true;g.hub=1;g.lobby=()=>{};
  g.lvName=n=>n?(def.title?def.title(st(id)):def.place):def.place;g.prog=()=>{const s=def.prog?def.prog(st(id)):'';return s?`<span class="new">${s}</span>`:''};
  g.start=(N,el,ui)=>{const s=st(id);if(N===0)return home(g,def,el,ui);const n=Math.min(499,N-1),m=s.m&&s.m.n===n?s.m:{n,free:1};let ct=null,dn=false;
    /* 結算視窗一打開就換成這款自己的文字與按鈕 */
    const fix=r=>{const O=$('ov'),mo=new MutationObserver(()=>{if(!O.classList.contains('on'))return;mo.disconnect();if(curG!==g)return;$('ot').textContent=r.t;if(r.p)$('op').textContent=r.p.replace(/！。/g,'！');const a=$('oa'),b=$('ob');a.style.display=r.again?'':'none';b.style.cssText=r.again?'':'flex:1;width:100%;grid-column:1/-1';a.textContent='回'+def.place;a.onclick=()=>play(g,0);b.textContent=r.again?r.again:r.b||'回'+def.place;b.onclick=r.again?()=>play(g,N):()=>play(g,0)});mo.observe(O,{attributes:true,attributeFilter:['class']});setTimeout(()=>mo.disconnect(),4000)};
    const gl=(r,x,o)=>{const p=tick(id,o);r.p=(r.p||x||'')+(p?`。小目標完成，多拿 ${p}！`:`。${goalT(id)}`)};
    const u2=Object.assign({},ui,{win(k,x){if(dn)return;dn=true;const c0=s.c,r=(def.win&&!m.free&&def.win(s,k,ct._S(),x))||{};if(!m.free){gl(r,x,{win:1,star:k,coin:s.c-c0});const g_=HW.earn(id,def,k,m);if(g_)r.p+=`。帶回${g_}`}save(id);ui.win(k,x);fix(Object.assign({t:'打贏了！',p:x},r))},lose(a,x){if(dn)return;dn=true;const c0=s.c,r=(def.lose&&!m.free&&def.lose(s,ct._S()))||{};if(!m.free)gl(r,x,{win:0,star:0,coin:s.c-c0});save(id);ui.lose(a,x);fix(Object.assign({t:a,p:x,again:'再試一次'},r))}});
    ct=S0.call(g,n,el,u2,m);ct._m=m;return ct}};
/* 返回鍵：在場上就回大本營，在大本營就回首頁 */
{const L=levels;levels=function(g){if(!g.hub)return L(g);if($('play').classList.contains('on')&&curG===g&&curN===0){home_();return}play(g,0)};const home_=()=>$('ohome').onclick();
 const P=play;play=function(g,n){$('oa').style.display='';$('ob').style.cssText='';P(g,n);const h=!!g.hub;$('oback').style.display=h?'none':'';if(h){$('mv').textContent='';if(n===0)JOY.end()}$('reset').style.visibility=h&&n===0?'hidden':''}}
/* 共用畫法：圓形節點、虛線路 */
const node=(c,x,y,r,col,o)=>{o=o||{};if(o.glow)BK.add(c,()=>BK.glow(c,x,y,r*2.1,o.glow,.55));BK.shadow(c,x,y+r*.62,r*1.05,r*.45,.8);const g=c.createRadialGradient(x-r*.35,y-r*.45,r*.1,x,y,r);g.addColorStop(0,shade(col,.45));g.addColorStop(.6,col);g.addColorStop(1,shade(col,-.45));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.lineWidth=o.on?3.5:2;c.strokeStyle=o.on||'#0a0f1ecc';c.stroke()};
const road=(c,x0,y0,x1,y1,col,w,dash,t)=>{const mx=(x0+x1)/2+(y1-y0)*.10,my=(y0+y1)/2-(x1-x0)*.10,p=()=>{c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(mx,my,x1,y1);c.stroke()};c.lineCap='round';c.strokeStyle='#0a0f1e99';c.lineWidth=w+3;p();c.strokeStyle=col;c.lineWidth=w;if(dash){c.setLineDash([2,w*2.6]);c.lineDashOffset=-(t||0)*14}p();c.setLineDash([])};
return{goal,goalT,tick,st,save,lv,wrap,node,road,coin,D,cost}})();
