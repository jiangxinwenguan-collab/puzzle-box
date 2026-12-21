/* ===== v19 華麗插畫：首頁海報、選關／遊戲內蒸汽龐克星軌裝飾 =====
   全部是一次產生的靜態 SVG 圖（data URL，瀏覽器會快取點陣），不用濾鏡、不重畫，iPhone 順暢度不受影響 */
const LUX=(()=>{
  const f=n=>+n.toFixed(1);
  const rnd=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}};
  const PAL=['#ff5a6e','#ffd447','#3ad0ff','#5ee07a','#b06bff','#ff9f40','#ff7ad9','#4f7bff'];
  const DEFS=`<defs>
<linearGradient id="qg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c8"/><stop offset=".35" stop-color="#f2c350"/><stop offset=".7" stop-color="#9a6316"/><stop offset="1" stop-color="#f7d77a"/></linearGradient>
<linearGradient id="qg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".5" stop-color="#c98a24"/><stop offset="1" stop-color="#6a3e0c"/></linearGradient>
<radialGradient id="qh" cx=".32" cy=".28" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".45" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="qs" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>
<radialGradient id="qw" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="#ffe9a8" stop-opacity=".45"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
<linearGradient id="qwd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a0642c"/><stop offset=".5" stop-color="#6b3c16"/><stop offset="1" stop-color="#3a1e08"/></linearGradient>
<linearGradient id="qgl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".25" stop-color="#fff" stop-opacity=".55"/><stop offset=".4" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".18"/></linearGradient>
<linearGradient id="qst" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a6478"/><stop offset="1" stop-color="#262c3a"/></linearGradient>
<linearGradient id="qpa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbeac0"/><stop offset="1" stop-color="#d9b77a"/></linearGradient>
</defs>`;
  /* 小零件 */
  const orb=(x,y,r,c)=>`<circle cx="${f(x)}" cy="${f(y+r*.12)}" r="${f(r)}" fill="#0006"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#qs)"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#qh)"/>`;
  const sp=(x,y,s,c='#fff')=>`<path d="M${f(x)} ${f(y-s)}Q${f(x+s*.18)} ${f(y-s*.18)} ${f(x+s)} ${f(y)}Q${f(x+s*.18)} ${f(y+s*.18)} ${f(x)} ${f(y+s)}Q${f(x-s*.18)} ${f(y+s*.18)} ${f(x-s)} ${f(y)}Q${f(x-s*.18)} ${f(y-s*.18)} ${f(x)} ${f(y-s)}Z" fill="${c}"/>`;
  const gearP=(x,y,r,n=10)=>{let d='';const ri=r*.8;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,w=Math.PI/n*.55;
    d+=(i?'L':'M')+f(x+Math.cos(a-w)*ri)+' '+f(y+Math.sin(a-w)*ri)+'L'+f(x+Math.cos(a-w*.7)*r)+' '+f(y+Math.sin(a-w*.7)*r)+'L'+f(x+Math.cos(a+w*.7)*r)+' '+f(y+Math.sin(a+w*.7)*r)+'L'+f(x+Math.cos(a+w)*ri)+' '+f(y+Math.sin(a+w)*ri)}return d+'Z'};
  const gear=(x,y,r,n,fill='url(#qg2)',op=1)=>`<g opacity="${op}"><path d="${gearP(x,y,r,n)}" fill="${fill}" stroke="#3a2208" stroke-width="${f(r*.06)}"/><circle cx="${x}" cy="${y}" r="${f(r*.55)}" fill="none" stroke="#3a220888" stroke-width="${f(r*.08)}"/><circle cx="${x}" cy="${y}" r="${f(r*.2)}" fill="#3a2208"/><circle cx="${x}" cy="${y}" r="${f(r*.09)}" fill="#ffe9a0"/></g>`;
  const rivet=(x,y,r=2.2)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#6a3e0c"/><circle cx="${f(x-r*.3)}" cy="${f(y-r*.3)}" r="${f(r*.55)}" fill="#ffe9a0"/>`;
  const plate=(x,y,w,h,r=8)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#00000066" transform="translate(0 4)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#qg2)"/><rect x="${x+3}" y="${y+3}" width="${w-6}" height="${h-6}" rx="${r-2}" fill="#241a30"/>`+[[x+6,y+6],[x+w-6,y+6],[x+6,y+h-6],[x+w-6,y+h-6]].map(p=>rivet(p[0],p[1],1.8)).join('');
  const tile=(x,y,w,h,c,r=5)=>`<rect x="${f(x)}" y="${f(y+2)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="#0007"/><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${c}"/><rect x="${f(x+1.5)}" y="${f(y+1.5)}" width="${f(w-3)}" height="${f(h*.42)}" rx="${r-1}" fill="#fff" opacity=".35"/><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="none" stroke="#0004"/>`;
  const glow=(x,y,r,op=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#qw)" opacity="${op}"/>`;
  const tx=(x,y,s,t,c='#fff',st='#3a2208')=>`<text x="${x}" y="${y}" font-size="${s}" font-weight="900" text-anchor="middle" dominant-baseline="central" font-family="-apple-system,'PingFang TC',sans-serif" fill="${c}" stroke="${st}" stroke-width="${f(s*.12)}" paint-order="stroke">${t}</text>`;
  const hexPts=(x,y,r)=>Array.from({length:6},(_,i)=>{const a=Math.PI/3*i+Math.PI/6;return f(x+Math.cos(a)*r)+','+f(y+Math.sin(a)*r*.62)}).join(' ');
  const tube=(x,y,h,cols)=>{const w=20,lh=(h-10)/4;let s=`<rect x="${x-w/2-1}" y="${y}" width="${w+2}" height="${h}" rx="10" fill="#0005" transform="translate(2 3)"/>`;
    s+=`<clipPath id="tc${x}"><rect x="${x-w/2}" y="${y}" width="${w}" height="${h}" rx="10"/></clipPath><g clip-path="url(#tc${x})"><rect x="${x-w/2}" y="${y}" width="${w}" height="${h}" fill="#ffffff14"/>`;
    cols.forEach((c,i)=>{const yy=y+h-(i+1)*lh;s+=`<rect x="${x-w/2}" y="${f(yy)}" width="${w}" height="${f(lh+.5)}" fill="${c}"/><ellipse cx="${x}" cy="${f(yy)}" rx="${w/2}" ry="2.2" fill="#fff" opacity=".35"/>`});
    return s+`<rect x="${x-w/2}" y="${y}" width="${w}" height="${h}" fill="url(#qgl)"/></g><rect x="${x-w/2}" y="${y}" width="${w}" height="${h}" rx="10" fill="none" stroke="#e8f6ff" stroke-opacity=".75" stroke-width="1.6"/><rect x="${x-w/2-3}" y="${y-3}" width="${w+6}" height="6" rx="3" fill="url(#qg)"/>`};
  const person=(x,y,c,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="9" rx="6" ry="2" fill="#0005"/><path d="M-6 8q0-10 6-10t6 10z" fill="${c}"/><circle cy="-6" r="4.6" fill="#ffd9b8"/><path d="M-4.6-7a4.6 4.6 0 019.2 0q-4.6-2-9.2 0z" fill="#3a2208"/><path d="M-5 0q5 3 10 0" stroke="#fff6" fill="none"/></g>`;
  const car=(x,y,w,h,c,rot=0)=>`<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="${-w/2}" y="${-h/2+2}" width="${w}" height="${h}" rx="6" fill="#0007"/><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="6" fill="${c}"/><rect x="${-w/2+3}" y="${-h/2+h*.18}" width="${w-6}" height="${h*.22}" rx="3" fill="#bfe8ff"/><rect x="${-w/2+3}" y="${h/2-h*.32}" width="${w-6}" height="${h*.16}" rx="3" fill="#9cc8ffcc"/><rect x="${-w/2+2}" y="${-h/2+1}" width="${w*.3}" height="${h-2}" rx="4" fill="#fff" opacity=".22"/><circle cx="${-w/2+4}" cy="${-h/2+3}" r="1.6" fill="#fff6a8"/><circle cx="${w/2-4}" cy="${-h/2+3}" r="1.6" fill="#fff6a8"/></g>`;
  const bar=(x1,y1,x2,y2,c,w=6)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;

  /* 分館背景 */
  const BG={
    observatory:(R,W)=>{let s=`<circle cx="160" cy="60" r="64" fill="none" stroke="#ffd98a" stroke-opacity=".28" stroke-width="2"/><ellipse cx="160" cy="60" rx="64" ry="22" fill="none" stroke="#ffd98a" stroke-opacity=".25" stroke-width="1.5" transform="rotate(-25 160 60)"/><ellipse cx="160" cy="60" rx="22" ry="64" fill="none" stroke="#ffd98a" stroke-opacity=".2" stroke-width="1.5" transform="rotate(-25 160 60)"/><path d="M28 40a18 18 0 1018 22 14 14 0 11-18-22z" fill="#fff2c4" opacity=".85"/>`;
      const pts=[[20,90],[48,72],[70,96],[60,124],[30,140]];s+=`<path d="M${pts.map(p=>p.join(' ')).join('L')}" fill="none" stroke="#9cc8ff" stroke-opacity=".5" stroke-width=".8"/>`+pts.map(p=>sp(p[0],p[1],2.6,'#cfe6ff')).join('');return s},
    alchemy:(R,W)=>`<g opacity=".55"><path d="M150 150h40v6h-40z" fill="url(#qwd)"/><path d="M158 150v-20l-6-10h16l-6 10v20z" fill="#7dffcf55" stroke="#bff" stroke-opacity=".5"/><circle cx="182" cy="140" r="8" fill="#ff7ad955" stroke="#fdd" stroke-opacity=".5"/><path d="M10 120h40v6H10z" fill="url(#qwd)"/><rect x="14" y="98" width="7" height="22" fill="#b06bff88"/><rect x="22" y="102" width="6" height="18" fill="#3ad0ff88"/><path d="M36 120v-12l-4-8h12l-4 8v12z" fill="#ffd44766"/></g>`+Array.from({length:7},()=>`<circle cx="${f(20+R()*160)}" cy="${f(30+R()*190)}" r="${f(1.5+R()*3)}" fill="none" stroke="#bfffe8" stroke-opacity=".5"/>`).join(''),
    clockwork:(R,W)=>gear(8,40,40,12,'#5a3a14',.55)+gear(196,210,46,14,'#5a3a14',.5)+gear(190,30,22,9,'#7a4e18',.5)+`<path d="M0 196h26v8H0zM174 70h26v8h-26z" fill="url(#qg2)" opacity=".7"/>`+rivet(22,200)+rivet(178,74),
    sandbox:(R,W)=>`<path d="M0 205l30-40 26 22 30-46 34 42 26-28 54 50v95H0z" fill="#00000055"/><path d="M118 190v-36l7-6 7 6v-10l9-8 9 8v10l7-6 7 6v36z" fill="#2a0e26" opacity=".9"/><path d="M141 132v-14l12 4-12 4" fill="${W.gl}"/><circle cx="34" cy="44" r="16" fill="#ffe9c4" opacity=".85"/><circle cx="40" cy="40" r="14" fill="${W.c2}" opacity=".7"/>`};

  /* 每款遊戲的主視覺（畫在 200x250 海報的中央） */
  const SC={
    crown:()=>{let s=glow(100,130,80,.45);const C=['#f7b2bd','#ffd59a','#bfeaa8','#a9def0','#c6c2ff'];for(let y=0;y<5;y++)for(let x=0;x<5;x++)s+=`<rect x="${42+x*23}" y="${78+y*23}" width="23" height="23" fill="${C[(x*2+y*3+(x>2?1:0))%5]}" stroke="#2a1c3a" stroke-width="1"/>`;
      s+=`<rect x="42" y="78" width="115" height="115" fill="none" stroke="#2a1c3a" stroke-width="4" rx="3"/>`;[[0,1],[2,4],[4,0],[1,3],[3,2]].forEach(([y,x])=>{s+=`<g transform="translate(${53.5+x*23} ${89.5+y*23})">${crownSvg(.5)}</g>`});return s+sp(160,70,6)+sp(40,200,4)},
    nono:()=>{let s=`<g transform="rotate(-3 100 140)"><rect x="34" y="64" width="134" height="140" rx="6" fill="url(#qpa)"/>`;const P=['00100','01110','11111','01010','10001'];
      P.forEach((r,y)=>[...r].forEach((v,x)=>{s+=`<rect x="${66+x*19}" y="${98+y*19}" width="18" height="18" rx="2" fill="${v==='1'?'#2b3f7a':'#fffaf0'}" stroke="#7a5a2a" stroke-width=".6"/>`}));
      ['1','3','5','1 1','1 1'].forEach((t,y)=>{s+=`<text x="62" y="${111+y*19}" text-anchor="end" font-size="10" font-weight="900" fill="#3a2a14">${t}</text>`});['2','4','3','4','2'].forEach((t,x)=>{s+=`<text x="${75+x*19}" y="93" text-anchor="middle" font-size="10" font-weight="900" fill="#3a2a14">${t}</text>`});
      return s+`</g>`+glow(150,80,30,.5)+sp(150,80,7)},
    arrow:()=>{let s=glow(100,130,80,.35)+`<rect x="34" y="70" width="132" height="132" rx="14" fill="#0d1838" stroke="#ffd98a77" stroke-width="2"/>`;
      const A=[['M50 90H100','#ff9f43',0],['M150 90V150','#4cc9f0',90],['M60 120V180H110','#b388ff',0],['M120 190H150','#7ae582',0],['M85 120H120V165','#ff8fa3',90]];
      A.forEach(([d,c,a])=>{const e=d.match(/([\d.]+)\D*$/)[0];void e;s+=`<path d="${d}" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`});
      return s+`<path d="M100 82l12 8-12 8z" fill="#ff9f43"/><path d="M142 150l8 12 8-12z" fill="#4cc9f0"/><path d="M110 172l12 8-12 8z" fill="#b388ff"/><path d="M150 182l12 8-12 8z" fill="#7ae582"/><path d="M112 165l8 12 8-12z" fill="#ff8fa3"/>`+sp(162,62,6)},
    bridge:()=>{let s=glow(100,130,80,.35);const I=[[50,85,'3'],[150,85,'2'],[50,175,'4'],[150,175,'3'],[100,130,'2']];
      s+=`<path d="M50 85H150M50 85V175M50 172H150M50 178H150M150 85V175" stroke="#ffd98a" stroke-width="3.5"/><path d="M100 130V175" stroke="#ffd98a" stroke-width="3.5" opacity="0"/>`;
      I.slice(0,4).forEach(([x,y,t])=>{s+=orb(x,y,16,'#4cc9f0')+tx(x,y,16,t,'#0a1322','#ffffff')});return s+orb(100,130,14,'#ffd166')+tx(100,130,14,'1','#3a2208','#fff')+sp(170,60,6)},
    lumen:()=>{let s=glow(100,130,90,.5);for(let y=0;y<4;y++)for(let x=0;x<4;x++){const on=(x*3+y*5)%4<2;s+=tile(44+x*29,82+y*29,26,26,on?'#ffd166':'#1c2a52',6)+(on?sp(57+x*29,95+y*29,6,'#fff8e0'):'')}return s},
    loop:()=>{let s=glow(100,130,80,.3);for(let y=0;y<6;y++)for(let x=0;x<6;x++)s+=`<circle cx="${40+x*24}" cy="${76+y*24}" r="2.6" fill="#cfe6ff"/>`;
      s+=`<path d="M40 76H112V100H160V196H64V148H40Z" fill="none" stroke="#7ae582" stroke-width="5" stroke-linejoin="round"/>`;
      [[52,88,'2'],[124,112,'2'],[76,136,'0'],[148,184,'2'],[52,160,'3']].forEach(([x,y,t])=>{s+=tx(x,y,15,t,'#ffd166','#1a1030')});return s+sp(165,62,6)},
    tangram:()=>`${glow(100,130,80,.4)}<g transform="translate(100 140) rotate(8) scale(1.6)"><path d="M-30 -30H30L0 0Z" fill="#ff8fa3"/><path d="M-30 -30V30L0 0Z" fill="#4cc9f0"/><path d="M30 -30V0L15 -15Z" fill="#7ae582"/><path d="M0 0L15 -15L30 0L15 15Z" fill="#ff9f43"/><path d="M-30 30H0L15 15H-15Z" fill="#5eead4"/><path d="M30 0V30H0Z" fill="#ffd166"/><path d="M-15 15L0 0L15 15Z" fill="#b388ff"/><path d="M-30 -30H30V30H-30Z" fill="none" stroke="#ffffff55" stroke-width="1"/></g>${sp(160,66,6)}${sp(40,196,4)}`,
    brew:()=>`${glow(100,120,80,.5)}<path d="M48 140H152L142 200H58Z" fill="#2c1a40" stroke="url(#qg)" stroke-width="5" stroke-linejoin="round"/><ellipse cx="100" cy="140" rx="52" ry="12" fill="#7ae582"/><ellipse cx="100" cy="138" rx="40" ry="6" fill="#bfffd8" opacity=".6"/>${orb(78,118,10,'#7ae582')}${orb(108,100,8,'#7ae582')}${orb(128,80,6,'#7ae582')}<g transform="translate(60 90)">${algIcon(0,1.1)}</g><g transform="translate(146 110)">${algIcon(1,1)}</g><g transform="translate(144 70)">${algIcon(2,.9)}</g>${sp(52,70,6)}`,
    trio:()=>{let s=glow(100,120,80,.4);[[50,82],[100,78],[150,82],[75,112],[125,112],[100,142]].forEach(([x,y],i)=>{s+=`<rect x="${x-20}" y="${y-20}" width="40" height="44" rx="7" fill="#0007" transform="translate(2 4)"/><rect x="${x-20}" y="${y-20}" width="40" height="44" rx="7" fill="#f6ecd2" stroke="#8a6a3a" stroke-width="2"/><g transform="translate(${x} ${y+2})">${algIcon([0,1,0,5,0,1][i],.9)}</g>`});
      s+=`<rect x="26" y="182" width="148" height="34" rx="8" fill="#2a1a10" stroke="#ffd98a88" stroke-width="2"/>`;[0,1].forEach(k=>{s+=`<rect x="${32+k*22}" y="186" width="20" height="26" rx="4" fill="#f6ecd2"/><g transform="translate(${42+k*22} 199)">${algIcon(0,.5)}</g>`});return s},
    shelf:()=>{let s=glow(100,130,80,.35);[[30,80],[104,80],[30,150],[104,150]].forEach(([x,y],j)=>{s+=`<rect x="${x}" y="${y}" width="68" height="60" rx="8" fill="#3a2414" stroke="#d6b26e" stroke-width="2.5"/><rect x="${x+4}" y="${y+30}" width="60" height="26" rx="5" fill="#5a3a20"/>`;
        [0,1,2].forEach(k=>{s+=`<g transform="translate(${x+14+k*20} ${y+42})">${algIcon([[1,1,1],[3,9,3],[9,0,9],[5,3,0]][j][k],.6)}</g><g transform="translate(${x+14+k*20} ${y+16})" opacity=".4">${algIcon((j+k)%12,.45)}</g>`})});return s+sp(170,66,6)},
    hue:()=>{let s=`<g transform="rotate(-4 100 140)">`;for(let y=0;y<6;y++)for(let x=0;x<5;x++){const u=x/4,v=y/5;s+=`<rect x="${46+x*22}" y="${76+y*22}" width="21" height="21" rx="3" fill="${okHex(.88-v*.35,.1*Math.cos(1+u*1.5+v),.1*Math.sin(1+u*1.5+v)+.02)}"/>`}
      return s+`<rect x="90" y="120" width="21" height="21" rx="3" fill="${okHex(.6,.1,-.08)}" stroke="#fff" stroke-width="2" transform="translate(6 -10) rotate(10 100 130)"/></g>`+sp(160,64,6)},
    pixshot:()=>{let s=`<rect x="38" y="70" width="124" height="124" rx="10" fill="none" stroke="#4a3a6a" stroke-width="12"/>`;const P=['0011100','0122210','1222221','1223221','0122210','0011100'];
      P.forEach((r,y)=>[...r].forEach((v,x)=>{if(v!=='0')s+=`<rect x="${66+x*10}" y="${100+y*10}" width="9.5" height="9.5" fill="${['','#ff6f91','#ffd166','#4cc9f0'][v]}"/>`}));
      return s+orb(60,194,9,'#ffd166')+orb(162,120,9,'#ff6f91')+`<path d="M162 120L126 120" stroke="#fff" stroke-width="2" stroke-dasharray="3 3"/>`+sp(160,58,6)},
    sand:()=>`${glow(100,150,80,.35)}<rect x="44" y="70" width="112" height="140" rx="8" fill="#0d0818" stroke="#8a5a2a" stroke-width="5"/><path d="M47 207V170Q70 160 90 172T130 166T153 160V207Z" fill="#ffd166"/><path d="M47 207V188Q80 182 110 190T153 186V207Z" fill="#4cc9f0"/><path d="M47 207V200Q90 196 153 202V207Z" fill="#ff6f91"/><g fill="#7ae582"><rect x="84" y="96" width="14" height="14"/><rect x="98" y="96" width="14" height="14"/><rect x="98" y="110" width="14" height="14"/><rect x="112" y="110" width="14" height="14"/></g>${sp(160,62,6)}`,
    bubble:()=>{let s=glow(100,120,80,.35);const C=['#ff6f91','#ffd166','#4cc9f0','#7ae582','#b388ff'];for(let y=0;y<4;y++)for(let x=0;x<(y%2?5:6);x++)s+=orb(46+x*22+(y%2?11:0),78+y*19,10.5,C[(x+y*2+(x>2?1:0))%5]);
      return s+`<path d="M100 200L120 150" stroke="#fff" stroke-width="2" stroke-dasharray="3 5"/>`+orb(100,204,11,'#4cc9f0')+sp(165,60,6)},
    water:()=>`<rect x="30" y="184" width="140" height="12" rx="3" fill="url(#qwd)"/><rect x="36" y="196" width="8" height="22" fill="#4a2a0c"/><rect x="156" y="196" width="8" height="22" fill="#4a2a0c"/>`+glow(120,110,60,.5)+tube(52,92,96,['#3ad0ff','#ff5a6e','#ffd447','#b06bff'])+tube(84,92,96,['#ff5a6e','#3ad0ff','#3ad0ff'])+tube(116,92,96,['#b06bff','#b06bff','#b06bff','#b06bff'])+tube(148,92,96,['#ffd447','#5ee07a'])+sp(116,84,7,'#fff')+sp(132,70,4,'#ffe9a8'),
    screw:()=>{let s=plate(26,112,148,100,12);const P=[['#ff5a6e',52,138],['#ffd447',84,150],['#3ad0ff',118,138],['#5ee07a',148,156],['#b06bff',62,184],['#ff5a6e',104,190],['#3ad0ff',140,190]];
      s+=`<rect x="40" y="128" width="62" height="34" rx="10" fill="#7a4ec0cc" transform="rotate(-8 70 145)"/><rect x="96" y="150" width="62" height="34" rx="10" fill="#2e9c8ccc" transform="rotate(10 127 167)"/>`;
      P.forEach(([c,x,y])=>{s+=orb(x,y,10,c)+`<path d="M${x-4} ${y-4}l8 8M${x+4} ${y-4}l-8 8" stroke="#0006" stroke-width="2.4" stroke-linecap="round"/>`});
      [['#ff5a6e',36],['#ffd447',84],['#3ad0ff',132]].forEach(([c,x])=>{s+=tile(x,56,40,30,c,6)+[0,1,2].map(i=>`<circle cx="${x+9+i*11}" cy="74" r="4" fill="#0005"/>`).join('')});return s+sp(160,50,6)},
    hexa:()=>{let s='';const H=[[100,170,'#ff5a6e',5],[70,152,'#3ad0ff',3],[130,152,'#ffd447',4],[70,190,'#5ee07a',2],[130,190,'#b06bff',6],[100,134,'#ff7ad9',2],[40,172,'#ffd447',1],[160,172,'#3ad0ff',3]].sort((a,b)=>a[1]-b[1]);
      H.forEach(([x,y,c,n])=>{for(let i=0;i<n;i++){const yy=y-i*6;s+=`<polygon points="${hexPts(x,yy+3,22)}" fill="#0006"/><polygon points="${hexPts(x,yy,22)}" fill="${c}" stroke="#0003"/><polygon points="${hexPts(x,yy-1.5,17)}" fill="#fff" opacity="${i===n-1?.28:.1}"/>`}});
      return glow(100,120,70,.4)+s+sp(150,96,6)},
    sudoku:()=>{let s=`<g transform="rotate(-4 100 140)"><rect x="34" y="72" width="132" height="132" rx="6" fill="#0006" transform="translate(3 4)"/><rect x="34" y="72" width="132" height="132" rx="6" fill="url(#qpa)"/>`;
      for(let i=1;i<9;i++){const w=i%3?0.6:1.8;s+=`<path d="M${34+i*14.67} 76V200M38 ${72+i*14.67}H162" stroke="#7a5420" stroke-width="${w}"/>`}
      const N='5 3 . . 7 . . . . 6 . . 1 9 5 . . . . 9 8 . . . . 6 . 8 . . . 6 . . . 3 4 . . 8 . 3 . . 1 7 . . . 2 . . . 6 . 6 . . . . 2 8 . . . . 4 1 9 . . 5 . . . . 8 . . 7 9'.split(' ');
      N.forEach((v,i)=>{if(v!=='.')s+=`<text x="${f(34+(i%9+.5)*14.67)}" y="${f(72+(Math.floor(i/9)+.62)*14.67)}" font-size="9" text-anchor="middle" font-weight="800" font-family="Georgia,serif" fill="${i%7?'#3a2208':'#2f6ad8'}">${v}</text>`});
      return glow(100,140,80,.35)+s+`</g>`+sp(166,70,7)+sp(40,214,5,'#ffe9a8')},
    light:()=>{let s=plate(28,64,144,150,12);s+=`<path d="M40 190L84 190L84 110L150 110L150 160" fill="none" stroke="#ffe066" stroke-width="9" stroke-opacity=".35" stroke-linejoin="round"/><path d="M40 190L84 190L84 110L150 110L150 160" fill="none" stroke="#fff8c0" stroke-width="3" stroke-linejoin="round"/>`;
      s+=bar(76,198,92,182,'url(#qg)',5)+bar(76,102,92,118,'url(#qg)',5)+bar(142,102,158,118,'url(#qg)',5);
      s+=glow(150,168,22)+`<path d="M150 156l10 12-10 12-10-12z" fill="#ff5a9e" stroke="#fff" stroke-width="1.5"/><path d="M150 156l4 12-4 12" fill="#fff" opacity=".4"/>`+orb(40,190,7,'#ffe066');return s+sp(116,96,5)},
    blocks:()=>{let s=plate(26,74,148,140,10);const C=['#ff5a6e','#ffd447','#3ad0ff','#5ee07a','#b06bff'],g=17;
      for(let r=0;r<7;r++)for(let c=0;c<8;c++){const x=34+c*g,y=82+r*g;s+=`<rect x="${x}" y="${y}" width="${g-2}" height="${g-2}" rx="3" fill="#ffffff10"/>`;if((r>3&&(c+r)%5)||(r===3&&c<5))s+=tile(x,y,g-2,g-2,C[(c*3+r)%5],3)}
      [[0,0],[1,0],[2,0],[1,1]].forEach(([c,r])=>{s+=tile(120+c*17,40+r*17,15,15,'#ff9f40',3)});return s+glow(145,55,30,.5)},
    match:()=>{let s=plate(26,70,148,146,12);const C=['#ff5a6e','#ffd447','#3ad0ff','#5ee07a','#b06bff'],R=rnd('m');
      for(let r=0;r<6;r++)for(let c=0;c<6;c++){const x=46+c*22,y=90+r*22,k=Math.floor(R()*5),col=C[k];
        if(k===0)s+=`<path d="M${x} ${y-9}l9 9-9 9-9-9z" fill="${col}"/><path d="M${x} ${y-9}l9 9-9 0z" fill="#fff" opacity=".35"/>`;
        else if(k===1)s+=`<path d="M${x} ${y-9}l2.6 5.6 6.2.7-4.6 4.2 1.2 6.1-5.4-3-5.4 3 1.2-6.1-4.6-4.2 6.2-.7z" fill="${col}"/>`;
        else s+=orb(x,y,8,col)}
      return glow(80,112,26)+s+sp(80,112,9)+sp(150,64,6)},
    merge:()=>{let s=plate(30,70,140,140,12);const V=[[2,'#ffd8a8'],[4,'#ffb36b'],[8,'#ff7a5a'],[16,'#ff5a8a'],[32,'#c45aff'],[64,'#5a8aff'],[128,'#3ad0ff'],[256,'#5ee07a'],[512,'#ffd447']];
      const B=[[0,1,2,0],[3,1,4,2],[5,6,7,3],[8,7,6,5]];B.forEach((row,r)=>row.forEach((k,c)=>{const x=40+c*31,y=80+r*31,[v,col]=V[k];s+=tile(x,y,27,27,col,7)+tx(x+13.5,y+14,v>99?10:13,v)}));
      return s+glow(150,80,24)+sp(158,62,8)},
    park:()=>{let s=plate(30,60,140,156,10);for(let i=0;i<5;i++)s+=`<path d="M42 ${86+i*24}h116" stroke="#fff" stroke-opacity=".12" stroke-dasharray="6 5"/>`;
      s+=car(64,92,44,22,'#ff5a6e')+car(130,120,22,46,'#3ad0ff',0)+car(70,140,22,46,'#ffd447')+car(110,180,44,22,'#5ee07a')+car(150,180,22,30,'#b06bff');
      s+=`<path d="M168 92h18l-6-6M186 92l-6 6" stroke="#ffe066" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="166" y="80" width="5" height="24" fill="url(#qg)"/>`;return s},
    stroke:()=>{const P=[[50,90],[110,72],[160,104],[140,160],[80,190],[48,140],[100,130]];let s=glow(100,130,80,.35);
      s+=`<path d="M${P.map(p=>p.join(' ')).join('L')}" fill="none" stroke="#7dd8ff" stroke-width="8" stroke-opacity=".3" stroke-linejoin="round"/><path d="M${P.map(p=>p.join(' ')).join('L')}" fill="none" stroke="#e6f6ff" stroke-width="2.5" stroke-linejoin="round"/><path d="M100 130L160 104M48 140L80 190" stroke="#9cc8ff" stroke-opacity=".35" stroke-dasharray="3 4"/>`;
      P.forEach((p,i)=>{s+=glow(p[0],p[1],12)+orb(p[0],p[1],5.5,i?'#bfe6ff':'#ffd447')});return s+sp(170,60,6)},
    pipe:()=>{let s=plate(28,66,144,148,10);const pp=(d,c)=>`<path d="${d}" fill="none" stroke="#3a2208" stroke-width="15" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="url(#qg2)" stroke-width="11" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`;
      s+=pp('M44 90H100V140H150V196','#3ad0ff')+pp('M44 196H80V160','#ffffff33')+pp('M128 90H156V120','#ffffff33');
      [[100,90],[100,140],[150,140]].forEach(p=>s+=rivet(p[0],p[1],3));s+=orb(44,90,10,'#3ad0ff')+glow(150,196,20)+orb(150,196,9,'#5ee07a');return s+sp(162,74,5)},
    box:()=>{let s=`<path d="M20 200L100 160L180 200L100 240z" fill="#2a3040"/>`;for(let i=0;i<5;i++)s+=`<path d="M${20+i*16} ${200-i*8}L${100+i*16} ${240-i*8}M${100-i*16} ${160+i*8}" stroke="#ffffff10"/>`;
      const cr=(x,y)=>`<rect x="${x}" y="${y}" width="40" height="38" rx="3" fill="#0006" transform="translate(3 4)"/><rect x="${x}" y="${y}" width="40" height="38" rx="3" fill="#b0702c"/><path d="M${x} ${y}l40 38M${x+40} ${y}l-40 38" stroke="#6b3c16" stroke-width="4"/><rect x="${x}" y="${y}" width="40" height="38" rx="3" fill="none" stroke="url(#qg)" stroke-width="3"/>${rivet(x+4,y+4,1.6)}${rivet(x+36,y+4,1.6)}${rivet(x+4,y+34,1.6)}${rivet(x+36,y+34,1.6)}`;
      s+=glow(136,190,26)+`<ellipse cx="136" cy="192" rx="20" ry="9" fill="none" stroke="#ffe066" stroke-width="2.5"/>`+cr(56,130)+cr(104,104);
      s+=`<g transform="translate(150 140)"><ellipse cy="26" rx="12" ry="4" fill="#0006"/><rect x="-11" y="-6" width="22" height="26" rx="8" fill="#3ad0ff"/><circle cy="-12" r="11" fill="#e6f6ff"/><rect x="-7" y="-15" width="14" height="6" rx="3" fill="#24304a"/><circle cx="-3" cy="-12" r="1.6" fill="#7dffcf"/><circle cx="3" cy="-12" r="1.6" fill="#7dffcf"/><path d="M0-23v-5" stroke="url(#qg)" stroke-width="2"/><circle cy="-29" r="2.5" fill="#ff5a6e"/></g>`;return s},
    mine:()=>{let s=plate(28,68,144,148,10);const N={'1':'#3ad0ff','2':'#5ee07a','3':'#ff5a6e'},M=['111..','1x21.','12x1.','.111.','.....'];
      M.forEach((row,r)=>[...row].forEach((v,c)=>{const x=40+c*25,y=80+r*25;if(v==='.')s+=tile(x,y,22,22,'#5b6fae',4);else{s+=`<rect x="${x}" y="${y}" width="22" height="22" rx="4" fill="#1a2238"/>`;
        if(v==='x')s+=glow(x+11,y+11,14)+`<path d="M${x+11} ${y+2}l7 9-7 9-7-9z" fill="#7dffcf"/><path d="M${x+11} ${y+2}l3 9-3 9" fill="#fff" opacity=".45"/>`;else s+=tx(x+11,y+11,13,v,N[v],'#0008')}}));
      s+=`<path d="M146 166v-20l12 5-12 5" fill="#ff5a6e" stroke="#3a2208"/><path d="M146 146v24" stroke="url(#qg)" stroke-width="2.5"/>`;return s},
    link:()=>{let s=plate(28,68,144,148,10);for(let r=0;r<5;r++)for(let c=0;c<5;c++)s+=`<circle cx="${50+c*25}" cy="${90+r*25}" r="2" fill="#ffffff30"/>`;
      const L=[['#ff5a6e','M50 90H100V115H125'],['#3ad0ff','M50 115V190H75'],['#ffd447','M75 140H100V190H150'],['#5ee07a','M150 90V165']];
      L.forEach(([c,d])=>{s+=`<path d="${d}" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" opacity=".45"/><path d="${d}" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
        const m=d.match(/[\d.]+/g).map(Number);s+=orb(m[0],m[1],8,c)+orb(m[m.length-2],m[m.length-1],8,c)});return s+sp(160,70,6)},
    tiles:()=>{let s=plate(30,64,140,148,12);const n=[1,2,3,4,5,6,7,0,8];n.forEach((v,i)=>{const x=40+(i%3)*42,y=76+Math.floor(i/3)*42;if(!v){s+=glow(x+19,y+19,22,.6);return}
      s+=`<rect x="${x}" y="${y+3}" width="38" height="38" rx="7" fill="#0007"/><rect x="${x}" y="${y}" width="38" height="38" rx="7" fill="url(#qg2)"/><rect x="${x+3}" y="${y+3}" width="32" height="32" rx="5" fill="#3a2a5a"/>`+tx(x+19,y+20,18,v,'#ffe9a0','#1a0e30')});
      return s+`<path d="M108 177h-14m4-4l-4 4 4 4" stroke="#fff" stroke-width="2" fill="none"/>`},
    bus:()=>{let s=`<path d="M0 196H200V250H0z" fill="#2a3040"/><path d="M0 222H200" stroke="#ffe066" stroke-width="3" stroke-dasharray="12 10"/>`;
      s+=`<g transform="translate(26 120)"><rect width="148" height="70" rx="14" fill="#0006" transform="translate(3 5)"/><rect width="148" height="70" rx="14" fill="#ffb02e"/><rect x="4" y="4" width="140" height="22" rx="10" fill="#fff" opacity=".25"/>`;
      ['#ff5a6e','#ff5a6e','#3ad0ff','#5ee07a','#ff5a6e'].forEach((c,i)=>{s+=`<rect x="${10+i*26}" y="12" width="22" height="24" rx="4" fill="#bfe8ff"/>`+person(21+i*26,30,c,.9)});
      s+=`<rect x="128" y="12" width="14" height="44" rx="3" fill="#7a4a10"/><circle cx="32" cy="70" r="12" fill="#222"/><circle cx="32" cy="70" r="5" fill="url(#qg)"/><circle cx="116" cy="70" r="12" fill="#222"/><circle cx="116" cy="70" r="5" fill="url(#qg)"/></g>`;
      ['#ff5a6e','#3ad0ff','#ff5a6e','#ffd447'].forEach((c,i)=>s+=person(40+i*22,90-i*4,c,1));return s+sp(170,82,6)},
    knot:()=>{const P=[[50,90],[150,86],[170,160],[100,200],[34,160],[100,130]],E=[[0,1],[1,2],[2,3],[3,4],[4,0],[0,5],[5,2],[1,5],[5,3]];let s=glow(100,140,80,.3);
      E.forEach(([a,b])=>{s+=`<path d="M${P[a][0]} ${P[a][1]}L${P[b][0]} ${P[b][1]}" stroke="#ffd98a" stroke-width="7" stroke-opacity=".25"/><path d="M${P[a][0]} ${P[a][1]}L${P[b][0]} ${P[b][1]}" stroke="#fff4cc" stroke-width="2.5"/>`});
      P.forEach((p,i)=>s+=orb(p[0],p[1],9,PAL[i]));return s},
    drip:()=>{let s=`<path d="M70 40h60l-8 22H78z" fill="url(#qg2)" stroke="#3a2208"/><ellipse cx="100" cy="40" rx="30" ry="6" fill="#3a2a5a" stroke="url(#qg)" stroke-width="2"/>`+glow(100,60,40,.6);
      const cup=(x,y,t)=>`<path d="M${x-18} ${y}h36l-6 22h-24z" fill="#bfe8ff55" stroke="#e6f6ff" stroke-width="1.5"/><path d="M${x-18} ${y}h36" stroke="url(#qg)" stroke-width="4"/>`+tx(x,y+12,11,t,'#ffe066');
      s+=cup(62,110,'×2')+cup(138,120,'×5')+cup(100,160,'×3');const R=rnd('drip');
      for(let i=0;i<26;i++){const x=60+R()*80,y=64+R()*150;s+=orb(x,y,3+R()*2.5,PAL[i%6])}
      s+=`<path d="M10 215v-20h10v6h8v-6h10v6h8v-6h10v20zM142 215v-20h10v6h8v-6h10v6h8v-6h10v20z" fill="#6b5a7a" stroke="#2a1a30"/><rect x="0" y="214" width="200" height="40" fill="#4a3a5a"/>`;return s},
    crowd:()=>{let s=`<rect x="20" y="60" width="160" height="24" rx="6" fill="#8a2b3a" stroke="url(#qg)" stroke-width="2"/>`+[0,1,2,3,4,5,6].map(i=>`<rect x="${24+i*22}" y="52" width="14" height="10" fill="#8a2b3a"/>`).join('');
      s+=`<rect x="34" y="120" width="56" height="22" rx="6" fill="#5ee07a" opacity=".75"/>`+tx(62,131,14,'×3')+`<rect x="110" y="120" width="56" height="22" rx="6" fill="#3ad0ff" opacity=".75"/>`+tx(138,131,14,'+5');
      const R=rnd('crowd');for(let i=0;i<22;i++)s+=person(50+R()*100,96+R()*110,'#3ad0ff',.55);
      s+=`<g transform="translate(100 214)"><rect x="-24" y="-12" width="48" height="20" rx="8" fill="#3ad0ff"/><rect x="-6" y="-34" width="12" height="26" fill="url(#qst)"/><circle cx="-14" cy="10" r="7" fill="#4a2a0c"/><circle cx="14" cy="10" r="7" fill="#4a2a0c"/></g>`;return s+glow(100,180,30,.5)}
  };
  const mon=(x,y,r,c)=>`<g transform="translate(${x} ${y})"><ellipse cy="${f(r*.95)}" rx="${f(r*.9)}" ry="${f(r*.25)}" fill="#0006"/><path d="M${-r} ${f(r*.6)}Q${-r} ${-r} 0 ${-r}Q${r} ${-r} ${r} ${f(r*.6)}l${f(-r*.4)} ${f(-r*.3)}l${f(-r*.4)} ${f(r*.3)}l${f(-r*.4)} ${f(-r*.3)}l${f(-r*.4)} ${f(r*.3)}z" fill="${c}"/><circle cx="${f(-r*.35)}" cy="${f(-r*.2)}" r="${f(r*.26)}" fill="#fff"/><circle cx="${f(r*.35)}" cy="${f(-r*.2)}" r="${f(r*.26)}" fill="#fff"/><circle cx="${f(-r*.3)}" cy="${f(-r*.15)}" r="${f(r*.12)}" fill="#1a0a20"/><circle cx="${f(r*.4)}" cy="${f(-r*.15)}" r="${f(r*.12)}" fill="#1a0a20"/><ellipse cx="${f(-r*.4)}" cy="${f(-r*.6)}" rx="${f(r*.3)}" ry="${f(r*.15)}" fill="#fff" opacity=".35"/></g>`;
  const hero=(x,y,s,c='#3ad0ff')=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="16" rx="12" ry="3.5" fill="#0006"/><path d="M-10 14q0-18 10-18t10 18z" fill="${c}"/><circle cy="-10" r="9" fill="#ffd9b8"/><path d="M-10-12q2-10 10-10t10 10q-4-3-10-3t-10 3z" fill="url(#qg)"/><circle cx="-3" cy="-9" r="1.4" fill="#222"/><circle cx="3" cy="-9" r="1.4" fill="#222"/><path d="M12-2l10-22" stroke="#e6f6ff" stroke-width="3.5" stroke-linecap="round"/><path d="M8 0h8" stroke="url(#qg)" stroke-width="3"/></g>`;
  const card=(x,y,c,rot,t)=>`<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-17" y="-24" width="34" height="48" rx="5" fill="#0007" transform="translate(2 3)"/><rect x="-17" y="-24" width="34" height="48" rx="5" fill="url(#qg)"/><rect x="-14" y="-21" width="28" height="42" rx="4" fill="${c}"/><circle cy="-4" r="9" fill="#fff" opacity=".85"/>${t||''}<rect x="-14" y="-21" width="28" height="14" rx="4" fill="#fff" opacity=".2"/></g>`;
  Object.assign(SC,{
    serpent:()=>{let s=`<rect x="0" y="0" width="200" height="240" fill="#101830"/>`+glow(100,120,90,.25);
      for(let i=0;i<6;i++)for(let j=0;j<6;j++)s+=`<circle cx="${18+i*34+(j%2)*17}" cy="${20+j*40}" r="14" fill="none" stroke="#1f2c4f" stroke-width="2"/>`;
      const body=(pts,c1,c2,r)=>pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${i%3?c1:c2}"/>`).join('');
      const path=(x0,y0,a,b,n,f)=>Array.from({length:n},(_,i)=>[x0+i*a,y0+Math.sin(i*f)*b]);
      s+=body(path(20,180,9,14,14,.55).reverse(),'#ff5a6e','#ffb0b8',9);
      s+=body(path(30,110,10,22,16,.4).reverse(),'#5ee07a','#c8ffd0',13);
      ['#ffd447','#3ad0ff','#ff9fd2','#b06bff','#ff9f40'].forEach((c,i)=>{s+=`<circle cx="${30+i*34}" cy="${60+(i%2)*120}" r="5" fill="${c}"/><circle cx="${30+i*34}" cy="${60+(i%2)*120}" r="10" fill="${c}" opacity=".25"/>`});
      s+=`<circle cx="186" cy="112" r="15" fill="#5ee07a"/><circle cx="190" cy="104" r="5" fill="#fff"/><circle cx="190" cy="120" r="5" fill="#fff"/><circle cx="192" cy="104" r="2.5" fill="#111"/><circle cx="192" cy="120" r="2.5" fill="#111"/>`;return s},
    hole:()=>{let s=`<ellipse cx="100" cy="190" rx="90" ry="34" fill="#2a3a2a"/>`+glow(100,170,60,.3)+`<ellipse cx="100" cy="172" rx="46" ry="16" fill="#05030c" stroke="#b06bff" stroke-width="3"/><ellipse cx="100" cy="172" rx="34" ry="11" fill="none" stroke="#7d4bff" stroke-opacity=".6" stroke-dasharray="4 5"/>`;
      const R=rnd('hole');for(let i=0;i<9;i++){const a=R()*6.28,d=40+R()*40;s+=tile(100+Math.cos(a)*d*1.5-7,150+Math.sin(a)*d*.5-20,14,14,PAL[i%7],3)}
      s+=`<g transform="rotate(-20 100 120)"><rect x="80" y="96" width="40" height="30" rx="4" fill="#b0702c" stroke="url(#qg)" stroke-width="2"/><path d="M80 106h40" stroke="#6b3c16" stroke-width="3"/></g>`+orb(64,110,9,'#ff5a6e')+orb(140,100,7,'#ffd447');return s},
    draft:()=>card(64,140,'#ff5a6e',-14,mon(0,-4,7,'#7a2a3a'))+card(100,128,'#3ad0ff',0,hero(0,-4,.42))+card(136,140,'#5ee07a',14,`<path d="M-6 6l6-16 6 16z" fill="#2a6a3a"/>`)+glow(100,90,40,.5)+tx(100,74,22,'VS','#ffe066')+mon(70,206,12,'#b06bff')+hero(132,202,.8),
    plane:()=>{let s=`<path d="M0 200q50-20 100 0t100 0v50H0z" fill="#2a4a7a" opacity=".7"/><path d="M20 120q30 10 60 0" stroke="#fff" stroke-opacity=".4" stroke-width="2" fill="none" stroke-dasharray="4 6"/>`;
      s+=`<g transform="translate(110 110) rotate(-14)"><path d="M-40 0L40-14L-10 6z" fill="#fff"/><path d="M-10 6L40-14L-4 16z" fill="#cfe0f5"/><path d="M-10 6L-4 16L-16 10z" fill="#9ab0d0"/></g>`;
      [[50,80],[160,150],[70,170]].forEach(p=>s+=`<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="none" stroke="url(#qg)" stroke-width="3"/>`+glow(p[0],p[1],10,.5));
      return s+`<ellipse cx="40" cy="60" rx="24" ry="8" fill="#fff" opacity=".25"/><ellipse cx="160" cy="210" rx="30" ry="9" fill="#fff" opacity=".2"/>`},
    paint:()=>{let s='';for(let r=0;r<6;r++)for(let c=0;c<6;c++){const blue=r>2||(r===2&&c<4);s+=`<rect x="${34+c*22}" y="${64+r*22}" width="21" height="21" rx="3" fill="${blue?'#3ad0ff':'#ff5a6e'}" opacity="${blue?.85:.75}"/>`}
      s+=`<path d="M34 130h132" stroke="#fff" stroke-width="2" stroke-dasharray="3 3"/>`;[[60,170],[100,150],[140,175]].forEach(p=>s+=hero(p[0],p[1],.6));
      return plate(28,58,144,142,8).replace('#241a30','#24304a')+s+card(60,220,'#3ad0ff',-8)+card(100,218,'#ffd447',0)+card(140,220,'#5ee07a',8)},
    gears:()=>gear(70,110,40,12)+gear(124,150,30,10,'url(#qg)')+gear(150,96,20,8)+gear(66,182,22,8,'url(#qg)')+glow(124,150,30,.4)+`<path d="M20 214h160" stroke="url(#qg2)" stroke-width="10"/>`+orb(124,150,6,'#ff5a6e'),
    bot:()=>{let s=glow(100,130,85,.5);const iso=(x,y,c,h=0)=>`<path d="M${x} ${y-12-h}L${x+24} ${y-h}L${x} ${y+12-h}L${x-24} ${y-h}Z" fill="${c}" stroke="#2a1608" stroke-width="1.5"/><path d="M${x-24} ${y-h}L${x} ${y+12-h}V${y+22}L${x-24} ${y+10}Z" fill="#5a3a1e"/><path d="M${x+24} ${y-h}L${x} ${y+12-h}V${y+22}L${x+24} ${y+10}Z" fill="#3e2612"/>`;
      s+=iso(52,170,'#9a7a54')+iso(76,182,'#8a6a48')+iso(100,170,'#2f86b8',12)+iso(124,158,'#9a7a54',12)+iso(148,146,'#ffd23a',24)+iso(100,194,'#9a7a54');
      s+=`<g transform="translate(100 150)"><ellipse cy="4" rx="12" ry="5" fill="#0006"/><rect x="-10" y="-26" width="20" height="24" rx="7" fill="url(#qg)" stroke="#6a3a08" stroke-width="2"/><rect x="-7" y="-37" width="14" height="12" rx="5" fill="#ffe9a8" stroke="#6a3a08" stroke-width="2"/><circle cx="-3" cy="-31" r="2" fill="#2a1a0a"/><circle cx="3" cy="-31" r="2" fill="#2a1a0a"/><path d="M-12 -16h-8M-20 -21v10" stroke="#c98a2a" stroke-width="3.5" stroke-linecap="round"/></g>`;
      return s+sp(148,118,8,'#fff6b0')+[['⬆',50],['↷',78],['✦',106],['①',134]].map(([t,x])=>`<rect x="${x-12}" y="206" width="24" height="22" rx="5" fill="#34507e" stroke="#0a1322" stroke-width="1.5"/>`+tx(x,217,13,t)).join('')},
    rail:()=>{let s=glow(100,130,85,.45);for(let y=0;y<4;y++)for(let x=0;x<4;x++)s+=`<rect x="${36+x*32}" y="${70+y*32}" width="30" height="30" rx="4" fill="${(x+y)%2?'#4a3622':'#523c26'}"/>`;
      const d='M52 86V150Q52 166 68 166H148';s+=`<path d="${d}" fill="none" stroke="#1e1006" stroke-width="14"/><path d="${d}" fill="none" stroke="#8a6a44" stroke-width="10" stroke-dasharray="3 5"/><path d="${d}" fill="none" stroke="#e8d2a8" stroke-width="2.5"/>`;
      s+=`<rect x="38" y="72" width="28" height="28" rx="6" fill="#2a1a0a" stroke="#ff5a5a" stroke-width="3"/><circle cx="148" cy="166" r="13" fill="#1a0e04" stroke="#ff9a2a" stroke-width="3.5"/>`;
      s+=`<g transform="translate(96 166)"><rect x="-17" y="-11" width="34" height="22" rx="6" fill="#ff9a2a" stroke="#1a0e04" stroke-width="2.5"/><rect x="6" y="-6" width="8" height="12" rx="2" fill="#1a0e04"/><circle cx="14" cy="0" r="3" fill="#fff6c8"/></g>`;
      return s+`<circle cx="70" cy="140" r="9" fill="#ffffff22"/><circle cx="80" cy="130" r="6" fill="#ffffff18"/>`+tx(100,214,13,'紅＋黃＝橘','#ffd27a')},
    fab:()=>{let s=plate(24,70,152,140,10);const sh=(x,y,r,c)=>`<path d="M${x} ${y}V${y-r}A${r} ${r} 0 0 1 ${x+r} ${y}ZM${x} ${y}H${x+r}A${r} ${r} 0 0 1 ${x} ${y+r}Z" fill="${c}" stroke="#1a1a24" stroke-width="1.5"/><path d="M${x} ${y}V${y+r}H${x-r*.86}V${y}Z" fill="#a8b0bc" stroke="#1a1a24" stroke-width="1.5"/>`;
      s+=`<path d="M34 120H150V180" fill="none" stroke="#3a3a48" stroke-width="22"/><path d="M36 120H148V178" fill="none" stroke="#ffd27a88" stroke-width="2" stroke-dasharray="5 7"/>`;
      s+=`<rect x="80" y="106" width="28" height="28" rx="6" fill="#c04a4a"/>`+tx(94,120,13,'切')+`<rect x="134" y="146" width="30" height="28" rx="6" fill="#4a7ac0"/>`+tx(149,160,13,'轉');
      s+=sh(52,120,9,'#a8b0bc')+sh(122,120,8,'#ff5a5a')+`<rect x="124" y="184" width="46" height="24" rx="6" fill="#3a2e14" stroke="#ffd27a" stroke-width="2.5"/>`+tx(147,196,10,'收貨站','#ffd27a');
      return s+gear(40,196,16,9)+sp(170,82,5)},
    pin:()=>{let s=glow(100,140,80,.4);const w=(x1,y1,x2,y2)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#6a5a8a" stroke-width="6" stroke-linecap="round"/>`;
      s+=w(40,62,40,150)+w(100,62,100,150)+w(160,62,160,150)+w(40,170,80,200)+w(160,170,120,200)+w(80,200,80,232)+w(120,200,120,232)+w(80,232,120,232);
      for(let k=0;k<12;k++)s+=orb(50+(k%5)*10+(Math.floor(k/5)%2)*5,132-Math.floor(k/5)*9,5,'#ff5a8a');
      for(let k=0;k<10;k++)s+=orb(110+(k%5)*10,132-Math.floor(k/5)*9,5,'#a8b0bc');
      s+=`<rect x="38" y="140" width="64" height="7" rx="3.5" fill="#ffd27a" stroke="#6a3a08" stroke-width="1.5"/><circle cx="34" cy="143.5" r="6" fill="none" stroke="#ffd27a" stroke-width="3"/><rect x="98" y="140" width="64" height="7" rx="3.5" fill="#ffd27a" stroke="#6a3a08" stroke-width="1.5"/><circle cx="166" cy="143.5" r="6" fill="none" stroke="#ffd27a" stroke-width="3"/>`;
      return s+orb(130,88,9,'#2a2a34')+`<path d="M135 80l5-7" stroke="#8a7a5a" stroke-width="2.5"/>`+sp(141,71,4,'#ffd23a')+orb(92,222,5,'#ff5a8a')+orb(104,222,5,'#ff5a8a')},
    ring:()=>{let s=glow(100,135,85,.45);const C=['#ff4d4d','#3fa9ff','#f2f2f2'];[[100,108],[100,168]].forEach(([x,y])=>{s+=`<circle cx="${x}" cy="${y}" r="44" fill="none" stroke="#3a2a10" stroke-width="14"/><circle cx="${x}" cy="${y}" r="44" fill="none" stroke="url(#qg)" stroke-width="10"/>`});
      for(let k=0;k<12;k++){const a=Math.PI/2+k*Math.PI/6;s+=orb(100+Math.cos(a+Math.PI)*44,108+Math.sin(a+Math.PI)*44,6.5,k<3||k>9?C[2]:C[0]);s+=orb(100+Math.cos(a)*44,168+Math.sin(a)*44,6.5,k<3||k>9?C[2]:C[1])}
      return s+gear(100,108,14,8)+gear(100,168,14,8)+`<path d="M154 120a40 40 0 0 1 0 40" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M150 158l5 4 3-6" fill="none" stroke="#fff" stroke-width="3"/>`},
    fly:()=>{let s=glow(100,135,85,.45);const cube=(x,y,c,ar)=>`<path d="M${x} ${y-14}L${x+16} ${y-6}L${x} ${y+2}L${x-16} ${y-6}Z" fill="${shade(c,.25)}" stroke="#1a2a44" stroke-width="1.5"/><path d="M${x-16} ${y-6}L${x} ${y+2}V${y+20}L${x-16} ${y+12}Z" fill="${c}" stroke="#1a2a44" stroke-width="1.5"/><path d="M${x+16} ${y-6}L${x} ${y+2}V${y+20}L${x+16} ${y+12}Z" fill="${shade(c,-.25)}" stroke="#1a2a44" stroke-width="1.5"/>${ar}`;
      const P=['#ffb3c1','#9bf6ff','#caffbf','#ffd6a5','#bdb2ff'];[[84,172],[116,172],[100,180],[68,164],[132,164],[100,148],[84,156],[116,156],[100,132]].forEach(([x,y],i)=>s+=cube(x,y,P[i%5],`<path d="M${x-8} ${y-6}h12l-3-3M${x+4} ${y-6}l-3 3" stroke="#1a2a44" stroke-width="1.6" fill="none"/>`));
      return s+cube(150,96,'#fdffb6','')+`<path d="M128 112L140 102" stroke="#fff" stroke-width="3" stroke-dasharray="3 4"/>`+sp(164,82,6)},
    roll:()=>{let s=plate(30,66,140,140,10);for(let y=0;y<3;y++)for(let x=0;x<3;x++){if(x===2&&y===0)continue;s+=`<rect x="${42+x*42}" y="${78+y*42}" width="38" height="38" rx="6" fill="#d49a5a" stroke="#2a1608" stroke-width="2"/>`}
      const d='M61 97H103V139H145V181';s+=`<path d="${d}" fill="none" stroke="#5a3010" stroke-width="14" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#2a1608" stroke-width="9" stroke-linejoin="round"/>`;
      return s+`<circle cx="61" cy="97" r="9" fill="#e8f0ff" stroke="#2a3a5a" stroke-width="2"/><circle cx="145" cy="181" r="9" fill="#0a0604" stroke="#ffd27a" stroke-width="3"/>`+sp(103,139,7,'#ffd23a')+`<path d="M150 98l-14 0" stroke="#fff" stroke-width="3" marker-end=""/><path d="M140 92l-6 6 6 6" fill="none" stroke="#fff" stroke-width="3"/>`},
    metro:()=>{let s=`<path d="M10 150Q100 128 190 156V172Q100 146 10 168Z" fill="#24507a"/>`+glow(100,120,80,.35);
      s+=`<path d="M40 90L100 120L160 80" stroke="#ff5a5a" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M100 120V200L150 214" stroke="#ffd23a" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M40 196L100 200" stroke="#4c8dff" stroke-width="7"/>`;
      const st=(x,y,k)=>k===0?`<circle cx="${x}" cy="${y}" r="9" fill="#fff" stroke="#0a0e14" stroke-width="3.5"/>`:k===1?`<path d="M${x} ${y-10}L${x+9} ${y+7}H${x-9}Z" fill="#fff" stroke="#0a0e14" stroke-width="3.5" stroke-linejoin="round"/>`:`<rect x="${x-8}" y="${y-8}" width="16" height="16" fill="#fff" stroke="#0a0e14" stroke-width="3.5"/>`;
      s+=st(40,90,0)+st(100,120,1)+st(160,80,2)+st(100,200,0)+st(150,214,1)+st(40,196,2);
      return s+`<rect x="58" y="96" width="24" height="12" rx="3" fill="#ff5a5a" stroke="#0a0e14" stroke-width="1.5" transform="rotate(27 70 102)"/>`+[0,1,2].map(i=>`<circle cx="${118+i*7}" cy="112" r="2.6" fill="#cfd8e8"/>`).join('')},
    archery:()=>{let s=`<g transform="translate(140 112)"><circle r="30" fill="#fff"/><circle r="24" fill="#ff5a6e"/><circle r="17" fill="#fff"/><circle r="10" fill="#ff5a6e"/><circle r="4" fill="#ffd447"/></g>`+glow(140,112,40,.4);
      s+=`<path d="M40 190Q20 140 40 90" fill="none" stroke="url(#qg2)" stroke-width="5"/><path d="M40 90L40 190" stroke="#fff" stroke-width="1"/><path d="M40 140L134 114" stroke="#e6f6ff" stroke-width="3"/><path d="M128 110l10 4-8 6z" fill="url(#qg)"/><path d="M40 140l-8-6m8 6l-8 6" stroke="#ff5a6e" stroke-width="3"/>`;return s+orb(150,70,9,'#ff5a6e')+`<path d="M150 61q2-6 7-6" stroke="#5ee07a" stroke-width="3" fill="none"/>`},
    kings:()=>`<path d="M10 220L100 150L190 220z" fill="#3a2a4a"/>`+glow(100,100,50,.4)+mon(100,100,36,'#8a2be2')+`<path d="M76 70l8-18 8 12 8-16 8 16 8-12 8 18z" fill="url(#qg)" stroke="#5a3408"/>`+hero(60,190,.9)+`<path d="M78 170l12-30" stroke="#ffe066" stroke-width="2" stroke-dasharray="3 3"/>`,
    slide:()=>{let s=`<path d="M100 40C40 90 170 120 80 170S120 230 100 260" stroke="#0a4a7a" stroke-width="54" fill="none"/><path d="M100 40C40 90 170 120 80 170S120 230 100 260" stroke="#3ad0ff" stroke-width="40" fill="none"/><path d="M100 40C40 90 170 120 80 170S120 230 100 260" stroke="#fff" stroke-width="3" stroke-opacity=".5" fill="none" stroke-dasharray="8 12"/>`;
      return s+person(102,92,'#ff5a6e',1.2)+person(110,140,'#ffd447',1.1)+person(86,180,'#5ee07a',1.3)+sp(150,60,6)},
    survivor:()=>{let s=glow(100,140,60,.4)+`<circle cx="100" cy="140" r="54" fill="none" stroke="#ffe066" stroke-width="2" stroke-dasharray="4 6"/>`;const R=rnd('sv');
      for(let i=0;i<9;i++){const a=i/9*6.28,d=68+R()*18;s+=mon(100+Math.cos(a)*d,140+Math.sin(a)*d*.8,8+R()*4,['#6a8a3a','#8a3a6a','#3a6a8a'][i%3])}
      return s+hero(100,140,1.1)+orb(140,120,4,'#7dffcf')+orb(60,150,4,'#7dffcf')},
    blast:()=>{let s='';const R=rnd('bl');for(let r=0;r<4;r++)for(let c=0;c<5;c++)if(R()>.25){const x=34+c*28,y=60+r*22,n=Math.floor(1+R()*30);s+=tile(x,y,26,20,PAL[(r+c)%7],4)+tx(x+13,y+10,10,n)}
      s+=`<path d="M100 220L70 150L130 110" fill="none" stroke="#fff" stroke-opacity=".5" stroke-dasharray="3 4"/>`;for(let i=0;i<5;i++)s+=orb(100-i*6,214-i*14,4,'#fff');return s+glow(130,110,24)},
    bag:()=>`<g transform="translate(100 140)"><path d="M-56-30q0-30 56-30t56 30v70q0 14-14 14h-84q-14 0-14-14z" fill="#8a5420" stroke="url(#qg)" stroke-width="3"/><path d="M-24-60q0-22 24-22t24 22" fill="none" stroke="#5a3408" stroke-width="6"/></g>`+[0,1,2].map(c=>[0,1].map(r=>`<rect x="${62+c*26}" y="${110+r*26}" width="24" height="24" rx="3" fill="#3a2208aa"/>`).join('')).join('')+`<path d="M70 114l14 18M74 132l6-8" stroke="#e6f6ff" stroke-width="4" stroke-linecap="round"/>`+orb(101,123,8,'#ff5a6e')+orb(126,149,8,'#3ad0ff')+`<path d="M96 140h14v16h-14z" fill="#b0b8c8"/>`+glow(126,149,16),
    bounce:()=>{let s='';const R=rnd('bo');for(let r=0;r<8;r++)for(let c=0;c<9;c++)if(R()>.28)s+=tile(13+c*19.5,34+r*12,16,9,PAL[(r+(c>>1))%8],2);
      s+=`<path d="M100 232L62 150L118 96" fill="none" stroke="#fff" stroke-opacity=".55" stroke-dasharray="3 4"/>`;
      s+=`<circle cx="146" cy="176" r="24" fill="#1f6fd0"/><ellipse cx="138" cy="170" rx="10" ry="7" fill="#3faa4a"/><ellipse cx="154" cy="186" rx="7" ry="9" fill="#3faa4a"/><circle cx="146" cy="176" r="24" fill="url(#qh)"/>`+orb(62,196,11,'#f08a24')+orb(96,214,6,'#d7f04a')+orb(118,96,4,'#ffffff')+orb(38,150,2.5,'#b9d4ff');return s+glow(118,96,22)},
    conveyor:()=>{let s=`<rect x="20" y="170" width="160" height="26" rx="13" fill="#2a2a34" stroke="url(#qg2)" stroke-width="3"/>`;for(let i=0;i<8;i++)s+=`<circle cx="${32+i*20}" cy="183" r="6" fill="url(#qg2)"/>`;
      [[46,150,'#ff5a6e',-6],[90,150,'#3ad0ff',4],[134,150,'#ffd447',-3]].forEach(([x,y,c,r])=>s+=card(x,y,c,r));
      return s+[0,1,2].map(i=>tile(40+i*44,70,36,36,PAL[i*2],6)).join('')+glow(100,88,40,.3)},
    hexdef:()=>{let s='';for(let r=0;r<4;r++)for(let c=0;c<5;c++){const x=40+c*30+(r%2)*15,y=80+r*26;s+=`<polygon points="${hexPts(x,y,17)}" fill="#3a5a3a" stroke="#6a8a5a"/>`}
      s+=`<path d="M10 92H190" stroke="#c9a24a" stroke-width="8" stroke-opacity=".5"/>`;[[70,106],[130,106],[100,132]].forEach((p,i)=>s+=`<rect x="${p[0]-8}" y="${p[1]-20}" width="16" height="22" rx="2" fill="${PAL[i]}" stroke="url(#qg)" stroke-width="2"/><polygon points="${hexPts(p[0],p[1]-22,10)}" fill="url(#qg)"/>`);
      return s+mon(40,190,10,'#8a3a6a')+mon(80,200,9,'#8a3a6a')+mon(150,196,11,'#8a3a6a')+glow(100,132,30,.4)},
    ballx:()=>`<path d="M20 212h160" stroke="url(#qg2)" stroke-width="8"/>`+mon(140,180,22,'#6a8a3a')+glow(70,120,30,.5)+orb(70,120,22,'#ffd447')+`<path d="M86 104l26-26" stroke="#e6f6ff" stroke-width="5" stroke-linecap="round"/><path d="M84 110l8-8" stroke="url(#qg)" stroke-width="6"/><path d="M60 150q10 20 30 40" stroke="#fff" stroke-opacity=".4" stroke-dasharray="3 4" fill="none"/>`+`<g transform="translate(46 196)"><rect x="-16" y="-12" width="32" height="22" rx="3" fill="#b0702c" stroke="url(#qg)" stroke-width="2"/><path d="M-16-4h32" stroke="#5a3408" stroke-width="3"/></g>`,
    lord:()=>{let s=`<rect x="40" y="70" width="52" height="24" rx="6" fill="#5ee07a" opacity=".8"/>`+tx(66,82,14,'×2')+`<rect x="108" y="70" width="52" height="24" rx="6" fill="#ff5a6e" opacity=".8"/>`+tx(134,82,14,'-8');
      const R=rnd('lord');for(let i=0;i<16;i++)s+=hero(60+R()*80,120+R()*80,.45,'#4f7bff');return s+`<path d="M148 216v-44l10-8 10 8v44z" fill="#4a3a6a"/><path d="M158 164v-12l10 4-10 4" fill="#ffd447"/>`},
    mmk:()=>{let s=`<path d="M10 120h180v14H10z" fill="#6b5a7a"/>`+[0,1,2,3,4,5,6,7].map(i=>`<rect x="${12+i*24}" y="110" width="14" height="12" fill="#6b5a7a"/>`).join('');
      for(let r=0;r<2;r++)for(let c=0;c<4;c++)s+=`<rect x="${30+c*36}" y="${146+r*34}" width="32" height="30" rx="5" fill="#ffffff12" stroke="#ffffff22"/>`;
      s+=mon(46,170,10,'#ff7ad9')+mon(82,170,10,'#ff7ad9')+glow(64,166,24)+mon(118,204,11,'#3ad0ff')+mon(154,170,12,'#ffd447');
      return s+mon(70,70,14,'#8a3a3a')+mon(130,60,18,'#5a2a6a')+`<path d="M64 166l10-6" stroke="#fff" stroke-width="2"/>`}
    ,brawl:()=>{let s=`<rect x="0" y="150" width="200" height="90" fill="#3a2a4a"/><rect x="0" y="150" width="200" height="4" fill="#ff3a5a"/><rect x="0" y="160" width="200" height="3" fill="#fff"/><rect x="0" y="168" width="200" height="3" fill="#3a6aff"/>`+glow(100,40,90,.35);
      s+=`<image href="${brPortrait('gramps')}" x="14" y="66" width="72" height="90" style="image-rendering:pixelated"/><g transform="translate(186 66) scale(-1 1)"><image href="${brPortrait('wolf')}" x="0" y="0" width="72" height="90" style="image-rendering:pixelated"/></g>`;
      return s+tx(100,112,26,'VS','#ffd447')+tx(100,40,16,'怪咖擂台','#ffe9a8')}
    ,jinnang:()=>{let s=`<path d="M0 120l30-30 24 18 34-44 30 36 26-22 56 46v40H0z" fill="#1b2a24" opacity=".9"/><circle cx="160" cy="46" r="16" fill="#fff6dc" opacity=".85"/>`+glow(160,46,40,.4);
      s+=`<path d="M60 150q40-40 80 0z" fill="#ffd166" stroke="#8a5a14" stroke-width="2"/><rect x="58" y="148" width="84" height="22" rx="4" fill="#8a5a2a"/><circle cx="74" cy="174" r="9" fill="#5a3a1a"/><circle cx="126" cy="174" r="9" fill="#5a3a1a"/><circle cx="100" cy="138" r="8" fill="#ffe2c4"/><rect x="95" y="126" width="10" height="4" fill="#ffd166"/>`;
      s+=hero(48,108,1.1,'#e8eef8')+hero(152,108,1.1,'#3fae5a')+hero(100,86,1,'#b388ff');for(let i=0;i<5;i++)s+=mon(30+i*36,212-(i%2)*10,9,'#8a3a3a');
      return s+`<path d="M60 100l40-40" stroke="#ffd166" stroke-width="2" stroke-dasharray="3 3"/>`+tx(100,44,16,'錦囊','#ffd166')}
  });
  /* 沒有專屬主視覺：用黃銅徽章框住原本圖示 */
  const medal=g=>{const W=WINGS[g.wing];return glow(100,128,82,.55)+`<circle cx="100" cy="132" r="64" fill="#0007"/><circle cx="100" cy="128" r="64" fill="url(#qg)"/>${Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2;return rivet(100+Math.cos(a)*58,128+Math.sin(a)*58,1.6)}).join('')}<circle cx="100" cy="128" r="52" fill="${W.c2}"/><circle cx="100" cy="128" r="52" fill="${g.color}" opacity=".35"/><circle cx="100" cy="128" r="52" fill="url(#qs)"/><svg x="62" y="90" width="76" height="76" viewBox="0 0 76 76">${g.icon}</svg><ellipse cx="84" cy="100" rx="26" ry="12" fill="#fff" opacity=".18" transform="rotate(-25 84 100)"/>`};
  /* 鎏金畫框 */
  const frame=W=>{const c=(x,y,sx,sy)=>`<path transform="translate(${x} ${y}) scale(${sx} ${sy})" d="M0 22V8Q0 0 8 0H22Q14 4 12 12Q4 14 0 22Z" fill="url(#qg)" stroke="#5a3408" stroke-width=".8"/>`;
    return`<rect x="4" y="4" width="192" height="242" rx="18" fill="none" stroke="url(#qg)" stroke-width="4"/><rect x="10" y="10" width="180" height="230" rx="13" fill="none" stroke="#ffe9a0" stroke-opacity=".35" stroke-width="1"/>`+c(4,4,1,1)+c(196,4,-1,1)+c(4,246,1,-1)+c(196,246,-1,-1)+`<path d="M86 4h28l-6 8h-16z" fill="url(#qg)"/><circle cx="100" cy="8" r="4" fill="${W.gl}" stroke="#5a3408"/>`};
  const cache={};
  function poster(g){
    if(cache[g.id])return cache[g.id];
    registerWing(g);const W=WINGS[g.wing],R=rnd(g.id);
    let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250">${DEFS}<radialGradient id="qb" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="${W.c1}"/><stop offset=".6" stop-color="${W.c2}"/><stop offset="1" stop-color="#07061a"/></radialGradient>`;
    s+=`<rect width="200" height="250" fill="url(#qb)"/><ellipse cx="${f(40+R()*120)}" cy="${f(60+R()*80)}" rx="90" ry="50" fill="${g.color}" opacity=".22" transform="rotate(${f(R()*60-30)} 100 125)"/><ellipse cx="${f(R()*200)}" cy="${f(150+R()*80)}" rx="70" ry="40" fill="${W.gl}" opacity=".14"/>`;
    for(let i=0;i<26;i++){const x=R()*200,y=R()*250,r=R();s+=r>.85?sp(x,y,2+r*2,'#fff'):`<circle cx="${f(x)}" cy="${f(y)}" r="${f(.5+r)}" fill="#fff" opacity="${f(.3+r*.6)}"/>`}
    s+=BG[g.wing](R,W);
    s+=SC[g.id]?SC[g.id](g):g.poster?g.poster({glow,orb,sp,tile,tx,plate,gear,person,car,mon,hero,card,rivet}):medal(g);
    s+=frame(W)+'</svg>';
    return cache[g.id]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)}
  return{poster,gear,gearP,rivet,DEFS,sp,orb,tube}
})();
window.LUX=LUX;
/* 首頁：卡片與輪播換成插畫海報 */
const home2=home;
home=function(){home2();
  const swap=(root,sel)=>root.querySelectorAll(sel).forEach(el=>{const id=el.closest('[data-id]')?.dataset.id,g=GAMES.find(x=>x.id===id);if(!g)return;const sv=el.querySelector('svg.gi');if(sv)sv.outerHTML=`<img class="po" alt="" decoding="async" src="${LUX.poster(g)}">`});
  swap($('cards'),'.gc .pt');swap($('car'),'.hx .big');
};

/* 遊戲內：每個分館一張靜態背景插畫（星雲、角落齒輪、分館道具），外加兩顆只用 transform 轉動的齒輪 */
(()=>{
  const {gear,rivet,DEFS,sp,orb}=LUX,f=n=>+n.toFixed(1);
  const rnd=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}};
  const flask=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6-30h12v14l14 26a6 6 0 01-5 9h-30a6 6 0 01-5-9l14-26z" fill="#ffffff18" stroke="#e8f6ff" stroke-opacity=".6" stroke-width="1.5"/><path d="M-15 4h30l4 7a5 5 0 01-4.5 7h-29a5 5 0 01-4.5-7z" fill="${c}" opacity=".85"/><rect x="-8" y="-34" width="16" height="5" rx="2" fill="url(#qg)"/><circle cx="-5" cy="-2" r="2" fill="${c}"/></g>`;
  const shelf=(x,y,w)=>`<rect x="${x}" y="${y}" width="${w}" height="9" rx="2" fill="url(#qwd)"/><path d="M${x+8} ${y+9}l6 14h4l-4-14M${x+w-8} ${y+9}l-6 14h-4l4-14" fill="#4a2a0c"/>`;
  const pipeV=(x,y1,y2)=>`<rect x="${x-7}" y="${y1}" width="14" height="${y2-y1}" fill="url(#qg2)" opacity=".85"/><rect x="${x-4}" y="${y1}" width="3" height="${y2-y1}" fill="#fff" opacity=".25"/>`+[y1+30,y2-30].map(y=>`<rect x="${x-10}" y="${y-5}" width="20" height="10" rx="2" fill="url(#qg)"/>`+rivet(x-6,y,1.5)+rivet(x+6,y,1.5)).join('');
  const gauge=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r+4}" fill="url(#qg)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#f4ecd8"/>${Array.from({length:9},(_,i)=>{const a=Math.PI*(.8+i*.175);return`<path d="M${f(x+Math.cos(a)*r*.75)} ${f(y+Math.sin(a)*r*.75)}L${f(x+Math.cos(a)*r*.92)} ${f(y+Math.sin(a)*r*.92)}" stroke="#3a2208" stroke-width="1.2"/>`}).join('')}<path d="M${x} ${y}L${f(x+r*.6)} ${f(y-r*.4)}" stroke="#c0283a" stroke-width="2"/><circle cx="${x}" cy="${y}" r="2.5" fill="#3a2208"/>`;
  const PROP={
    observatory:()=>`<g opacity=".7"><circle cx="330" cy="150" r="90" fill="none" stroke="url(#qg)" stroke-width="3"/><ellipse cx="330" cy="150" rx="90" ry="30" fill="none" stroke="url(#qg)" stroke-width="2.5" transform="rotate(-25 330 150)"/><ellipse cx="330" cy="150" rx="30" ry="90" fill="none" stroke="#c9a24a" stroke-width="2" transform="rotate(-25 330 150)"/>${orb(330,150,12,'#9cc8ff')}</g><g transform="translate(40 760) rotate(-35)" opacity=".85"><rect x="-10" y="-70" width="20" height="90" rx="6" fill="url(#qg2)"/><rect x="-14" y="-78" width="28" height="14" rx="4" fill="url(#qg)"/><rect x="-6" y="20" width="12" height="40" fill="#4a2a0c"/></g><path d="M20 120a26 26 0 1026 32 20 20 0 11-26-32z" fill="#fff2c4" opacity=".8"/>`,
    alchemy:()=>shelf(0,700,120)+flask(30,690,1,'#7dffcf')+flask(78,692,.8,'#ff7ad9')+`<rect x="96" y="664" width="10" height="36" fill="#b06bff" rx="2"/><rect x="108" y="670" width="8" height="30" fill="#3ad0ff" rx="2"/>`+shelf(270,190,120)+flask(300,180,.9,'#ffd447')+flask(350,182,1.1,'#3ad0ff')+`<g opacity=".5">`+Array.from({length:10},(_,i)=>`<circle cx="${30+i*37}" cy="${640-((i*53)%300)}" r="${2+i%4}" fill="none" stroke="#bfffe8"/>`).join('')+`</g>`,
    clockwork:()=>pipeV(12,140,780)+pipeV(378,90,720)+gauge(36,120,20)+gauge(352,770,18)+`<path d="M12 780H90" stroke="url(#qg2)" stroke-width="14"/><path d="M378 90H320" stroke="url(#qg2)" stroke-width="14"/>`,
    sandbox:()=>`<path d="M0 760l50-60 40 34 50-70 56 64 40-40 80 74 74-50v132H0z" fill="#00000066"/><path d="M270 790v-70l12-10 12 10v-16l15-13 15 13v16l12-10 12 10v70z" fill="#2a0e26"/><path d="M309 698v-24l20 7-20 7" fill="#ffa8e0"/><path d="M20 120v-50l10-8 10 8v50z" fill="#2a0e26" opacity=".8"/>`
  };
  const cache={};
  LUX.scene=w=>{if(cache[w])return cache[w];const W=WINGS[w],R=rnd(w);
    let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice">${DEFS}`;
    s+=`<radialGradient id="n1"><stop offset="0" stop-color="${W.c1}" stop-opacity=".55"/><stop offset="1" stop-color="${W.c1}" stop-opacity="0"/></radialGradient><radialGradient id="n2"><stop offset="0" stop-color="${W.gl}" stop-opacity=".3"/><stop offset="1" stop-color="${W.gl}" stop-opacity="0"/></radialGradient><radialGradient id="n3"><stop offset="0" stop-color="#ff6fb5" stop-opacity=".22"/><stop offset="1" stop-color="#ff6fb5" stop-opacity="0"/></radialGradient>`;
    s+=`<ellipse cx="80" cy="220" rx="260" ry="140" fill="url(#n1)" transform="rotate(-20 80 220)"/><ellipse cx="320" cy="560" rx="240" ry="120" fill="url(#n2)" transform="rotate(30 320 560)"/><ellipse cx="200" cy="420" rx="300" ry="90" fill="url(#n3)" transform="rotate(-35 200 420)"/>`;
    for(let i=0;i<70;i++){const x=R()*390,y=R()*844,r=R();s+=r>.93?sp(x,y,2+r*3,'#fff'):`<circle cx="${f(x)}" cy="${f(y)}" r="${f(.4+r*1.1)}" fill="#fff" opacity="${f(.25+r*.6)}"/>`}
    const P=[[40,300],[90,270],[120,320],[80,360]];s+=`<path d="M${P.map(p=>p.join(' ')).join('L')}Z" fill="none" stroke="${W.gl}" stroke-opacity=".35" stroke-width=".8"/>`+P.map(p=>sp(p[0],p[1],2.5,'#e6f2ff')).join('');
    s+=PROP[w]();
    s+=gear(-10,-10,70,14,'#4a3010',.75)+gear(400,854,80,16,'#4a3010',.7)+gear(70,40,26,9,'url(#qg2)',.8)+gear(330,810,30,10,'url(#qg2)',.8);
    return cache[w]='url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s+'</svg>')+'")'};
  const G=n=>'url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${DEFS}${gear(50,50,48,n)}</svg>`)+'")';
  $('amb').insertAdjacentHTML('beforeend','<b class="wlx"></b><i class="lg1"></i><i class="lg2"></i>');
  const st=document.createElement('style');st.id='v19b';
  st.textContent=`#amb .wlx{position:absolute;inset:0;display:block;background-size:cover;background-position:center}
#amb .lg1,#amb .lg2{position:absolute;display:block;background:${G(12)} center/contain no-repeat;opacity:.85;will-change:transform;animation:wspin 40s linear infinite}
#amb .lg1{width:110px;height:110px;right:-34px;top:46px}
#amb .lg2{width:80px;height:80px;left:-24px;bottom:70px;animation-direction:reverse;animation-duration:30s}
#amb .wd{opacity:.45}
@media (prefers-reduced-motion:reduce){#amb .lg1,#amb .lg2{animation:none}}`;
  document.head.appendChild(st);
  const play3=play;
  play=function(g,n){play3(g,n);const el=$('amb').querySelector('.wlx');if(el._w!==g.wing){el._w=g.wing;el.style.backgroundImage=LUX.scene(g.wing)}};
  /* 選關卡也用同一張插畫當背景 */
  const levels3=levels;
  levels=function(g){levels3(g);$('levels').style.background=LUX.scene(g.wing).replace(/\)$/,')')+' center top/100% auto no-repeat,linear-gradient(#0d0b26,#07061a)'};
})();

/* 益智遊戲盤面：每個分館一張刻花底板（木櫃／黃銅鋼板／星圖），靜態圖、不影響效能 */
(()=>{
  const {gear,gearP,rivet,DEFS,sp}=LUX,f=n=>+n.toFixed(1);
  const ring=(x,y,r,c,o,w=1.5,da='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="${w}" ${da?`stroke-dasharray="${da}"`:''}/>`;
  const br=(x,y,sx,sy)=>`<path transform="translate(${x} ${y}) scale(${sx} ${sy})" d="M0 0h46v10H10v36H0z" fill="url(#qg2)"/><path transform="translate(${x} ${y}) scale(${sx} ${sy})" d="M3 3h40M3 3v40" stroke="#ffe9a0" stroke-opacity=".5"/>`+rivet(x+sx*6,y+sy*6,2)+rivet(x+sx*36,y+sy*5,1.6)+rivet(x+sx*5,y+sy*36,1.6);
  const corners=()=>br(0,0,1,1)+br(360,0,-1,1)+br(0,560,1,-1)+br(360,560,-1,-1);
  const ART={
    alchemy:()=>{let s=`<rect width="360" height="560" fill="#2a1a10"/>`;for(let i=0;i<6;i++)s+=`<rect x="${i*60}" y="0" width="60" height="560" fill="${i%2?'#3a2414':'#33200f'}"/><path d="M${i*60+30} 0V560" stroke="#000" stroke-opacity=".15" stroke-width="18"/><path d="M${i*60} 0V560" stroke="#00000066" stroke-width="2"/>`;
      s+=`<path d="M0 24H360" stroke="url(#qg2)" stroke-width="12"/><path d="M0 536H360" stroke="url(#qg2)" stroke-width="12"/>`+[60,180,300].map(x=>rivet(x,24,3)+rivet(x,536,3)).join('');
      s+=`<g transform="translate(180 280)" opacity=".22">${ring(0,0,150,'#7dffcf',1,2)}${ring(0,0,120,'#7dffcf',1,1,'4 6')}<path d="M0-150L130 75H-130Z M0 150L-130-75H130Z" fill="none" stroke="#7dffcf" stroke-width="1.5"/>${ring(0,0,50,'#ffd98a',1,2)}</g>`;
      return s+`<rect width="360" height="560" fill="url(#qvig)"/>`+corners()},
    clockwork:()=>{let s=`<rect width="360" height="560" fill="url(#qst)"/><rect width="360" height="560" fill="#1c1a22" opacity=".55"/>`;
      for(let y=0;y<560;y+=140)s+=`<path d="M0 ${y}H360" stroke="#000" stroke-opacity=".5" stroke-width="2"/><path d="M0 ${y+2}H360" stroke="#fff" stroke-opacity=".08"/>`+Array.from({length:9},(_,i)=>rivet(20+i*40,y+10,1.8)).join('');
      s+=`<g opacity=".16"><path d="${gearP(90,150,110,16)}" fill="none" stroke="#ffd27a" stroke-width="3"/>${ring(90,150,50,'#ffd27a',1,3)}<path d="${gearP(270,400,130,18)}" fill="none" stroke="#ffd27a" stroke-width="3"/>${ring(270,400,60,'#ffd27a',1,3)}<path d="${gearP(300,120,50,10)}" fill="none" stroke="#ffd27a" stroke-width="2"/></g>`;
      return s+`<rect width="360" height="560" fill="url(#qvig)"/>`+corners()},
    observatory:()=>{let s=`<rect width="360" height="560" fill="#0d1238"/><g transform="translate(180 280)">${ring(0,0,170,'#ffd98a',.22,2)}${ring(0,0,160,'#ffd98a',.12,8,'1 6')}${ring(0,0,110,'#9cc8ff',.15,1.2)}${ring(0,0,60,'#ffd98a',.15,1)}`;
      for(let i=0;i<12;i++){const a=i/12*Math.PI*2;s+=`<path d="M${f(Math.cos(a)*110)} ${f(Math.sin(a)*110)}L${f(Math.cos(a)*170)} ${f(Math.sin(a)*170)}" stroke="#ffd98a" stroke-opacity=".14"/>`}
      s+=`<ellipse rx="170" ry="60" fill="none" stroke="#9cc8ff" stroke-opacity=".12" transform="rotate(-20)"/></g>`;
      let h=7;const R=()=>{h=(h*9301+49297)%233280;return h/233280};
      for(let i=0;i<90;i++){const x=R()*360,y=R()*560,r=R();s+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(.4+r)}" fill="#fff" opacity="${f(.15+r*.5)}"/>`}
      s+=`<path d="M30 60L70 40L110 70L90 110M280 470L320 450L340 500L300 520Z" fill="none" stroke="#9cc8ff" stroke-opacity=".3"/>`;
      return s+`<rect width="360" height="560" fill="url(#qvig)"/>`+corners()}
  };
  const VIG='<radialGradient id="qvig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>';
  const mk=w=>'url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 560" preserveAspectRatio="xMidYMid slice">${DEFS}${VIG}${ART[w]()}</svg>`)+'")';
  const st=document.createElement('style');st.id='v19c';
  st.textContent=Object.keys(ART).map(w=>`#play[data-w=${w}] #stage:not(:has(.cv))::before{background:${mk(w)} center/cover no-repeat!important;opacity:1!important}`).join('\n')+
   `\n#play[data-w] #stage:not(:has(.cv)){background-color:#120c1c}`+
   `\n#play[data-w=sandbox] #stage:not(:has(.cv))::before{background:${mk('clockwork')} center/cover no-repeat!important;opacity:1!important}`;
  document.head.appendChild(st);
})();

