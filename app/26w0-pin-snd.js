/* 彈珠砲台的音樂與音效：聲音檔由 tools/snd/pin.py 算出來（原創），進遊戲才載入；還沒載好或載不到時照舊用 beep */
const PSND=(()=>{const MAP=/*MAP*/{"hit":[0.2,0.757],"tri":[1.0069,0.298],"tok":[1.3547,0.12],"gun0":[1.525,0.225],"gun1":[1.7996,0.225],"quick":[2.0747,0.105],"bomb":[2.2297,0.358],"mis":[2.6377,0.591],"log":[3.2783,0.615],"zap":[3.9437,0.247],"ice":[4.2406,0.557],"fire":[4.8481,0.71],"kun":[5.608,0.327],"boom":[5.9849,0.461],"toss":[6.4955,0.213],"mag":[6.7581,0.409],"bang0":[7.2172,0.789],"bang1":[8.0561,0.795],"big":[8.9014,1.826],"shat":[10.7774,0.637],"splat":[11.4648,0.244],"hole":[11.7585,0.91],"pop0":[12.7185,0.109],"pop1":[12.8778,0.109],"pop2":[13.0363,0.109],"bdie":[13.1954,2.272],"coin":[15.5174,0.866],"heal":[16.4336,0.923],"call":[17.4066,1.199],"wall":[18.6555,0.498],"thud":[19.2032,0.207],"crack":[19.46,0.301],"go":[19.811,1.122],"boss":[20.9827,2.632],"clear":[23.6645,1.824],"win":[25.5385,2.419],"lose":[28.0073,2.742],"put":[30.7996,0.416],"merge":[31.2659,1.263],"sell":[32.5788,0.816],"ball":[33.4448,0.703],"roll":[34.1983,0.678],"pick":[34.926,0.258],"click":[35.2337,0.06],"no":[35.344,0.487],"perk":[35.881,1.322],"mar":[37.2525,0.996],"cast":[38.2982,1.496],"anvil":[39.8445,0.793],"frost":[40.688,0.804],"fw":[41.5424,1.296],"charge":[42.8887,0.71],"roo":[43.6486,1.307]}/*MAP_END*/;
const LV={hub:[.62,0,0],shop:[.8,0,0],fight:[.62,.8,0],boss:[.5,.78,.95],end:[.2,0,0]},LOOP=48,PRE=.25,SEMI=[-5,-3,0,2,4,7,9,12,14,16],MAXV=20;
let on=0,mode='hub',tm=0,off=0,spr=null,mus=null,ld=0,G=null,gc=null,src=null,t0=0,cur='',ends=[],last={};
const mu=()=>HB.st('pinfort').mu!==0,vis=()=>curG&&curG.id==='pinfort'&&$('play').classList.contains('on');
/* 解碼時直接降到 32k，手機記憶體省三分之一；不支援就用原本的 */
const get=async(f,sr)=>{const D=window.SND_DATA&&SND_DATA[f],h=(window.SND_FILES||{})[f];let b;if(D){const s=atob(D),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);b=u.buffer}else{const r=await fetch('snd/'+f+(h?'?h='+h:''));if(!r.ok)throw Error(f);b=await r.arrayBuffer()}
  const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;let c;try{c=new OC(2,1,sr)}catch(e){c=new OC(2,1,44100)}return new Promise((y,n)=>c.decodeAudioData(b,y,n))};
const load=()=>{if(ld)return;ld=1;
  get('pin-s.mp3',44100).then(b=>{/* 0.1 秒處有一聲對時，抵銷各家解碼器多出來的空白 */const d=b.getChannelData(0),n=b.sampleRate*.28|0;let m=0,k=0;for(let i=0;i<n;i++){const v=Math.abs(d[i]);if(v>m){m=v;k=i}}off=k/b.sampleRate;spr=b}).catch(()=>{ld=0});
  Promise.all([1,2,3].map(i=>get(`pin-${i}.mp3`,32000))).then(b=>{mus=b;tick()}).catch(()=>{})};
/* 混音：音效和音樂各一條，最後過一個壓縮器，同時很多聲音也不會破 */
const graph=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)()}catch(e){return null}if(gc===ac)return G;gc=ac;src=null;const m=ac.createDynamicsCompressor();m.threshold.value=-9;m.knee.value=5;m.ratio.value=12;m.attack.value=.003;m.release.value=.16;const o=ac.createGain();o.gain.value=.48;m.connect(o);o.connect(ac.destination);/* 總音量壓在別款遊戲的提示聲之上一點，不會突然很大聲 */const g=()=>{const q=ac.createGain();q.connect(m);return q};G={fx:g(),mu:g(),st:[]};G.fx.gain.value=.62;G.mu.gain.value=1;return G};
const start=()=>{const g=graph();if(!g||src||!mus)return;t0=ac.currentTime+.06;cur='';g.st=[];src=mus.map((b,i)=>{const s=ac.createBufferSource(),q=ac.createGain();s.buffer=b;s.loop=true;s.loopStart=PRE;s.loopEnd=PRE+LOOP;q.gain.value=0;s.connect(q);q.connect(g.mu);s.start(t0,PRE);g.st.push(q);return s})};
const stop=()=>{if(!src)return;const t=ac.currentTime;G.st.forEach(q=>{q.gain.cancelScheduledValues(t);q.gain.setTargetAtTime(0,t,.08)});src.forEach(s=>{try{s.stop(t+.5)}catch(e){}});src=null;cur=''};
const levels_=()=>{const k=mode+(PAUSED?'p':'');if(!src||k===cur)return;const f=!cur,t=ac.currentTime;cur=k;/* 換層對準半小節，鼓才會剛好踩在拍子上 */const u=f||PAUSED?t:t0+Math.ceil(Math.max(0,t-t0))*1;G.st.forEach((q,i)=>q.gain.setTargetAtTime(LV[mode][i]*(PAUSED?.3:1),Math.max(t,u),mode==='end'||mode==='shop'?.45:f?.5:.1))};
const wake=()=>{if(on&&ac&&ac.state!=='running'&&ac.resume){const p=ac.resume();p&&p.catch&&p.catch(()=>{})}};
const tick=()=>{if(!on)return;if(!vis()){leave();return}if(muted||document.hidden||!mu())stop();else{start();levels_()}};
const leave=()=>{on=0;clearInterval(tm);stop();beepX=null};
document.addEventListener('visibilitychange',()=>{if(on){if(!document.hidden)wake();tick()}});
['pointerdown','touchend'].forEach(e=>document.addEventListener(e,wake,{capture:true,passive:true}));
/* 播一個音效：v 音量、r 快慢（音高）、x 畫面左右 0～400、dl 延遲、gap 同一聲最短間隔。回傳 false＝還沒載好，請用舊的 beep */
const play_=(k,o)=>{if(!on||!spr)return false;const q=MAP[k];if(!q)return false;if(muted||!graph()||ac.state!=='running')return true;o=o||{};const t=ac.currentTime,at=t+(o.dl||0),r=o.r||1;if(at-(last[k]||-9)<(o.gap===undefined?.03:o.gap))return true;ends=ends.filter(e=>e>t);if(ends.length>=MAXV&&!o.top)return true;last[k]=at;ends.push(at+q[1]/r);
  try{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=spr;s.playbackRate.value=r;g.gain.value=o.v===undefined?.6:o.v;s.connect(g);if(o.x!==undefined&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=clamp((o.x-200)/200,-1,1)*.6;g.connect(p);p.connect(G.fx)}else g.connect(G.fx);s.start(at,off+q[0],q[1])}catch(e){}return true};
/* 大聲響時音樂先讓開一下 */
const duck=(v,d)=>{if(!src)return;const g=G.mu.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(v,t,.03);g.setTargetAtTime(1,t+d,.35)};
const rn=v=>1+(Math.random()-.5)*v,semi=n=>Math.pow(2,n/12);
/* 任何頻率都靠到 C 大調五聲音階，跟音樂才合 */
const tune=f=>{const n=12*Math.log2(f/523.25);let b=0,d=99;for(let o=-3;o<4;o++)for(const s of[0,2,4,7,9]){const e=Math.abs(o*12+s-n);if(e<d){d=e;b=o*12+s}}return semi(b)};
const bx=(f,dur,type,vol,dl)=>f<=180?play_('no',{v:.4,dl}):dur<=.06?play_('pick',{v:.34,r:clamp(f/520,.7,1.5),dl}):play_('mar',{v:clamp(vol*6,.12,.5),r:tune(f),dl,gap:.02});
const FIRE={gun:['gun0',.34],twin:['gun1',.34],tri3:['gun1',.36,1.12],quick:['quick',.26],bomb:['bomb',.5],mis:['mis',.34],log:['log',.5],zap:['zap',.3],ice:['ice',.36],fire:['fire',.4],kun:['kun',.3],disc:['kun',.28,.8],boom:['boom',.4],rock:['bomb',.42,1.3],weak:['gun0',.28,1.5],mark:['gun1',.3,1.35],inv:['mag',.3]},LAND={ice:['shat',.4],poi:['splat',.42],glue:['splat',.42,.8],hole:['hole',.5],inv:['mag',.34,1.3],rock:['thud',.4]},CAST={eng:'anvil',ice:'frost',gun:'fw',doc:'heal',mag:'charge',roo:'roo'};
return{enter(m){if(!vis())return;mode=m;load();graph();beepX=bx;ends=[];last={};if(!on){on=1;tm=setInterval(tick,200)}G&&src&&duck(1,0);tick()},mode(m){if(m!==mode){mode=m;tick()}},play:play_,duck,mu,
  setMu(v){HB.st('pinfort').mu=v?1:0;HB.save('pinfort');tick()},
  /* 每座武器固定一個音，彈珠繞一圈就像音樂盒轉一圈；越快越亮 */
  hit(i,w,e,x){const n=(i%w)+Math.floor(i/w),s=SEMI[Math.min(9,n)];return play_('hit',{v:.17+Math.min(.12,e*.035),r:semi(s+(e>2.2&&n<5?12:0)),x,gap:.05})},
  tri(l,x){return play_('tri',{v:.13+l*.012,r:semi([0,0,2,4,7,9][l]||0),x,gap:.05})},
  fire(k,l,x){const q=FIRE[k]||['toss',.36];return play_(q[0],{v:q[1]*(.9+l*.05),r:(q[2]||1)*rn(.09)*(1-(l-1)*.035),x,gap:.055})},
  land(k,r,x){const q=LAND[k];if(q)return play_(q[0],{v:q[1],r:(q[2]||1)*rn(.1),x,gap:.07});const b=k==='hgun';if(b)duck(.6,.25);return play_(Math.random()<.5?'bang0':'bang1',{v:b?.62:k==='mis'?.4:.52,r:clamp(1.25-r*.13,.7,1.3)*rn(.1),x,gap:.07})},
  pop(r,x){return play_('pop'+Math.floor(Math.random()*3),{v:.34,r:clamp(1.35-r*.9,.6,1.2)*rn(.12),x,gap:.045})},
  cast(k){play_('cast',{v:.55,top:1});return play_(CAST[k]||'cast',{v:.6,dl:.12,top:1})},
  big(k){duck(k==='bdie'||k==='win'||k==='lose'?.25:.5,k==='clear'?.8:1.3);return play_(k,{v:k==='bdie'?.85:.62,top:1,gap:.3})}}})();
/* 暫停畫面多一顆「音樂」開關（只有彈珠砲台），音效照常由右上角喇叭管 */
{const b=document.createElement('button');b.id='pzmu';b.className='pzb';b.style.display='none';const tx=()=>b.textContent='音樂：'+(PSND.mu()?'開':'關')+'（點一下切換）';b.onclick=()=>{PSND.setMu(!PSND.mu());tx();beep(660,.08)};$('pzbk').before(b);
 const SP1=setPause;setPause=function(v){SP1(v);if(v){const o=curG&&curG.id==='pinfort';b.style.display=o?'':'none';if(o)tx()}}}
