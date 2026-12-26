/* ===== 晨霧旅團：電腦的鍵盤和滑鼠 MPC =====
   手機的手勢照舊。偵測到滑鼠或鍵盤就把 G.pc 打開（畫面換成按鍵提示），一碰螢幕就關掉。
   按鍵看 e.code，開著中文輸入法也能用。 */
const MPC=(()=>{const hyp=Math.hypot;
/* 說明頁、設定頁、遊戲內提示共用這一份 */
const HELP=[['WASD 或方向鍵','走路'],['滑鼠左鍵','往游標那邊打（按住連打）'],['左鍵拖一筆','長招'],['空白鍵或 Shift','閃避'],['1 2 3 4','招式，朝游標放'],['右鍵拖曳、Q E','轉視角'],['滾輪','拉遠拉近'],['R','視角轉到角色背後'],['V','視角固定／跟著轉'],['F 或 Enter','說話、抓靈獸、繼續對話'],['H','喝藥水'],['T','自動冒險開關'],['B、M、J','背包、地圖、任務'],['Esc','關掉視窗']];
const fine=()=>{try{return matchMedia('(hover:hover) and (pointer:fine)').matches}catch(e){return false}};
function bind(G){const el=G.el,cv=G.cv,K=new Set();let turnAt=null,space=0,holdL=null;G.pc=fine();G.mouse=null;
const PT=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*400/r.width,(e.clientY-r.top)*G.A.H/r.height]};
const sheet=()=>{const s=document.getElementById('sheet');return s&&!s.hidden?s:null};
const busy=()=>G.load<1||G.bad;
/* ---------- 滑鼠 ---------- */
const down=e=>{if(e.target!==cv)return;if(e.pointerType!=='mouse'){G.pc=false;return}G.pc=true;G.mouse=PT(e);/* 右鍵、中鍵只拿來轉視角，不要讓遊戲當成按了一下 */if(e.button!==0){e.stopPropagation();return}holdL={x:G.mouse[0],y:G.mouse[1],sx:G.mouse[0],sy:G.mouse[1],t:performance.now(),moved:0,n:0}};
const move=e=>{if(e.pointerType!=='mouse')return;const p=PT(e);G.pc=true;G.mouse=p;if(holdL){if(!(e.buttons&1))holdL=null;else{holdL.x=p[0];holdL.y=p[1];if(hyp(p[0]-holdL.sx,p[1]-holdL.sy)>8)holdL.moved=1}}
 if(e.buttons&6&&(turnAt||e.target===cv)){if(turnAt&&!busy()&&!G.panel)MVIEW.turn(G,p[0]-turnAt[0],p[1]-turnAt[1]);turnAt=p}else if(turnAt){turnAt=null;MVIEW.save()}};
const upP=e=>{if(e.pointerType!=='mouse')return;if(turnAt&&!(e.buttons&6)){turnAt=null;MVIEW.save()}if(e.button===0){const q=holdL;holdL=null;/* 沒拖動的短按＝往游標打一下（拖的那種交給手勢） */if(q&&!q.moved&&!q.n&&performance.now()-q.t<300&&G.SW.on()&&!G.say&&!G.panel&&!busy()&&!MUI.hit(G,q.x,q.y)&&!G.SW.onIcon(q.x,q.y))G.SW.aim(q.x,q.y)}};
const ctx=e=>e.preventDefault(),mid=e=>{if(e.button===1)e.preventDefault()};
/* ---------- 鍵盤 ---------- */
const closeX=()=>{const x=el.querySelector('.mst [data-a="x"]');if(x)x.click();return!!x};
const panel=k=>{if(G.panel){closeX();return}MUI.open(G,k)};
const skill=n=>{const i=MJ.eq()[n];if(i===undefined||G.P.die)return;G.P.man=Math.max(G.P.man,3);if(G.P.sk[i]>0){G.say_(MD.SK[i].n+' 還要 '+Math.ceil(G.P.sk[i])+' 秒','#c8d2e0',15);return}G.SW.cast(i,G.mouse)};
const key=e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code,s=sheet();if(s){if(c==='Escape'){s.hidden=true;e.preventDefault()}return}
 const t=e.target&&e.target.tagName;if(t==='INPUT'||t==='TEXTAREA')return;
 if(c==='Escape'){if(G.panel)closeX();e.preventDefault();return}
 if(busy())return;
 if(G.panel){if(c==='KeyB'||c==='KeyM'||c==='KeyJ'||c==='Tab'){closeX();e.preventDefault()}else if((c==='Enter'||c==='Space')&&!el.querySelector('.mst [data-a="x"]')){/* 離線收穫那一張 */const b=el.querySelector('.mst button');if(b&&!e.repeat)b.click();e.preventDefault()}return}
 if(/^(Key[WASDQE]|Arrow(Up|Down|Left|Right))$/.test(c)){G.pc=true;K.add(c);e.preventDefault();return}
 if(!/^(Space|Shift(Left|Right)|Enter|Tab|Key[FRVHTBMJ]|(Digit|Numpad)[1-4])$/.test(c))return;G.pc=true;e.preventDefault();if(e.repeat)return;
 if(G.say){if(c==='Space'||c==='Enter'||c==='KeyF')G.talkNext();return}
 if(c==='Space'||c.startsWith('Shift')){if(G.SW.on())G.dodgeBtn();else if(!G.QH.C.busy()&&!space){space=performance.now();G.btnDown()}}
 else if(c==='KeyF'||c==='Enter'){if(G.actBtn)G.actBtn[1]()}
 else if(/[1-4]$/.test(c)){if(!G.QH.C.busy())skill(+c.slice(-1)-1)}
 else if(c==='KeyH')G.drink();
 else if(c==='KeyT'){G.S.auto=G.S.auto?0:1;G.P.man=0;G.say_(G.S.auto?'放手時會自己冒險':'全部自己操作','#f2f6ff')}
 else if(c==='KeyV')G.say_(MVIEW.follow()?'視角：跟著走路方向轉':'視角：固定','#cfe8ff');
 else if(c==='KeyR')MVIEW.behind(G);
 else if(c==='KeyB'||c==='Tab')panel('bag');else if(c==='KeyM')panel('map');else if(c==='KeyJ')panel('quest')};
const spaceUp=()=>{if(space){G.btnUp(performance.now()-space);space=0}};
const keyUp=e=>{K.delete(e.code);if(e.code==='Space'||e.code.startsWith('Shift'))spaceUp()};
const blur=()=>{K.clear();holdL=turnAt=null;spaceUp();G.kbJoy(null)};
const L=[[el,'pointerdown',down,true],[window,'pointermove',move,true],[window,'pointerup',upP,true],[window,'pointercancel',blur,true],[el,'contextmenu',ctx],[el,'mousedown',mid],[window,'keydown',key],[window,'keyup',keyUp],[window,'blur',blur]];
for(const [t,n,f,c] of L)t.addEventListener(n,f,!!c);
return{K,off(){for(const [t,n,f,c] of L)t.removeEventListener(n,f,!!c)},
 /* 每一格：把按住的方向鍵變成搖桿、Q E 轉視角、按住左鍵連打 */
 tick(dt){if(G.panel){K.clear();holdL=null;G.kbJoy(null);return}
  const h=(a,b)=>K.has(a)||K.has(b)?1:0,x=h('KeyD','ArrowRight')-h('KeyA','ArrowLeft'),y=h('KeyW','ArrowUp')-h('KeyS','ArrowDown'),l=hyp(x,y);G.kbJoy(l?[x/l,y/l]:null);
  const r=h('KeyE','KeyE')-h('KeyQ','KeyQ');if(r)MVIEW.turn(G,r*dt*180,0);
  const q=holdL;if(q&&!q.moved&&performance.now()-q.t>300&&G.SW.on()&&!G.say&&!MJ.is('sword','guard')&&!MJ.is('sword','blade')&&!MJ4.draw()&&!MUI.hit(G,q.x,q.y)&&!G.SW.onIcon(q.x,q.y)){q.n++;G.SW.aim(q.x,q.y,1)}}}}
return{bind,HELP,fine}})();
