// Fighter Lab: empty-gym backdrop, tabs (Head, Torso, Hand, Feet, Fighting style), fighting-style icon cards
const ICON={brawler:'\u{1F44A}',boxer:'\u{1F94A}',karate:'\u{1F94B}',muay:'\u{1F9B5}',capoeira:'\u{1F938}',drunken:'\u{1F37A}',cocky:'\u{1F60E}',taekwondo:'\u{1F9B6}',kungfu:'\u{1F409}',arnis:'\u{1FAB5}',wrestler:'\u{1F4AA}',sumo:'\u{1F359}',ninja:'\u{1F977}',kickbox:'\u{1F9BF}',wingchun:'\u26A1',lucha:'\u{1F3AD}',qigong:'\u{1F30A}',solar:'\u2600\uFE0F',storm:'\u{1F329}\uFE0F',ember:'\u{1F525}',void:'\u{1F311}',samurai:'\u{1F5E1}\uFE0F',jiujitsu:'\u{1F93C}',jujutsu:'\u{1F47F}',streetball:'\u{1F3C0}'};
for(const k in ST){const b=mkb('styles',`<i>${ICON[k]||'\u{1F94A}'}</i><span>${ST[k].n}</span>`,()=>{setStyle(k);dirty=1});b.dataset.s=k;b.setAttribute('aria-label',ST[k].n)}
const bars=n=>'<span class="bars">'+[1,2,3,4,5].map(i=>`<u class="${i<=n?'on':''}"></u>`).join('')+'</span>';
function styleInfo(){const s=ST[myStyle];if(!s)return;$('sdet').innerHTML=`<h3>${ICON[myStyle]||''} ${s.n}</h3><div class="stats"><div>Power ${bars(s.pow)}</div><div>Speed ${bars(s.spd)}</div></div><p>Signature: <b>${s.sp}</b></p><p class="dim">Combos: ${SIG[myStyle].map(c=>c[0]).join(', ')}</p>`}
// tabs: the four drawing parts plus the fighting style
for(const b of [...$('parts').children]){const k=b.dataset.k;b.textContent='';const cv=document.createElement('canvas');cv.width=cv.height=48;cv.className='th';const sp=document.createElement('span');sp.textContent=P[k].n;b.append(cv,sp)}
{const b=document.createElement('button');b.dataset.k='style';b.innerHTML='<i class="th"></i><span>Fighting style</span>';b.onclick=()=>showTab('style');$('parts').append(b)}
function showTab(k){const st=k=='style';[...$('parts').children].forEach(b=>b.classList.toggle('on',b.dataset.k==k));$('tabLook').classList.toggle('hide',st);$('tabStyle').classList.toggle('hide',!st)}
{const p=pick;pick=function(k){p(k);showTab(k)}}showTab('head');
let labT=0;
function labTick(now){if(now-labT<250)return;labT=now;
 for(const b of $('parts').children){const k=b.dataset.k;if(k=='style'){b.querySelector('i').textContent=ICON[myStyle]||'';continue}const cv=b.querySelector('canvas'),a=art[k],q=cv.getContext('2d');q.clearRect(0,0,48,48);const s=Math.min(44/a.width,44/a.height);q.drawImage(a,(48-a.width*s)/2,(48-a.height*s)/2,a.width*s,a.height*s)}
 const n=($('nm').value||'Your fighter').toUpperCase(),t=ST[myStyle].n;if($('plName').textContent!=n)$('plName').textContent=n;if($('plStyle').textContent!=t)$('plStyle').textContent=t}
// ---------- the empty gym, painted once to fill the screen ----------
function drawGym(){const c=$('labbg'),dp=Math.min(devicePixelRatio||1,1.5),w=innerWidth,h=innerHeight;c.width=Math.round(w*dp);c.height=Math.round(h*dp);const q=c.getContext('2d');q.setTransform(dp,0,0,dp,0,0);
 const tall=w<h*1.05,L=labPos(),fy=L.gy/H*h*(tall?.46:1),lx=L.x/W*w,hz=fy-h*(tall?.16:.3),bw=w/16;let g1;
 // wall
 g1=q.createLinearGradient(0,0,0,hz);g1.addColorStop(0,'#2e2522');g1.addColorStop(.2,'#8a7a66');g1.addColorStop(1,'#bba98b');q.fillStyle=g1;q.fillRect(0,0,w,hz);
 q.strokeStyle='#0000001a';q.lineWidth=2;for(let x=0;x<w;x+=bw){q.beginPath();q.moveTo(x,h*.05);q.lineTo(x,hz);q.stroke()}
 // roof beam and trusses
 q.fillStyle='#1a1311';q.fillRect(0,0,w,h*.055);q.strokeStyle='#2a1f1a';q.lineWidth=h*.012;for(let x=-bw;x<w+bw;x+=bw*2){q.beginPath();q.moveTo(x,h*.055);q.lineTo(x+bw,h*.13);q.lineTo(x+bw*2,h*.055);q.stroke()}
 // high windows
 const wy=h*.15,wh=h*.11,n=7,ww=w/n*.62;for(let i=0;i<n;i++){const x=(i+.5)*w/n-ww/2;g1=q.createLinearGradient(0,wy,0,wy+wh);g1.addColorStop(0,'#fffbe8');g1.addColorStop(1,'#bfe3f5');q.fillStyle=g1;q.fillRect(x,wy,ww,wh);q.strokeStyle='#2b2320';q.lineWidth=4;q.strokeRect(x,wy,ww,wh);q.beginPath();q.moveTo(x+ww/2,wy);q.lineTo(x+ww/2,wy+wh);q.moveTo(x,wy+wh/2);q.lineTo(x+ww,wy+wh/2);q.stroke()}
 // painted name and a hoop on the wall
 q.font=h*.075+'px Anton, Impact, sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillStyle='rgba(255,241,214,.2)';q.fillText('BARANGAY GYM',lx,hz-h*.17);
 q.fillStyle='#e8e4da';q.fillRect(w*.035,h*.3,w*.075,h*.1);q.strokeStyle='#c4161c';q.lineWidth=3;q.strokeRect(w*.052,h*.35,w*.04,h*.04);q.strokeStyle='#ff6a00';q.lineWidth=5;q.beginPath();q.ellipse(w*.072,h*.43,w*.025,h*.01,0,0,7);q.stroke();q.strokeStyle='#ffffffaa';q.lineWidth=1.5;for(let i=-2;i<=2;i++){q.beginPath();q.moveTo(w*.072+i*w*.01,h*.435);q.lineTo(w*.072+i*w*.006,h*.47);q.stroke()}
 // padded wall band
 q.fillStyle='#8a2828';q.fillRect(0,hz-h*.11,w,h*.11);q.strokeStyle='#ffffff1c';q.lineWidth=2;for(let x=0;x<w;x+=bw/2){q.beginPath();q.moveTo(x,hz-h*.11);q.lineTo(x,hz);q.stroke()}q.fillStyle='#e0c070';q.fillRect(0,hz-h*.11,w,3);
 // floor
 g1=q.createLinearGradient(0,hz,0,h);g1.addColorStop(0,'#a06a35');g1.addColorStop(.45,'#c58c4a');g1.addColorStop(1,'#80521f');q.fillStyle=g1;q.fillRect(0,hz,w,h-hz);
 q.strokeStyle='#00000024';q.lineWidth=1.5;for(let i=-30;i<=30;i++){q.beginPath();q.moveTo(lx+i*w*.012,hz);q.lineTo(lx+i*w*.12,h);q.stroke()}
 q.strokeStyle='rgba(255,255,255,.5)';q.lineWidth=Math.max(3,h*.008);q.beginPath();q.ellipse(lx,fy+h*.03,w*.2,h*.075,0,0,7);q.stroke();q.beginPath();q.moveTo(0,hz+h*.05);q.lineTo(w,hz+h*.05);q.moveTo(lx-w*.3,hz+h*.05);q.lineTo(lx-w*.55,h);q.moveTo(lx+w*.3,hz+h*.05);q.lineTo(lx+w*.55,h);q.stroke();
 q.fillStyle='#0005';q.fillRect(0,hz,w,4);
 // window light falling across the floor
 for(let i=0;i<n;i+=2){const x=(i+.5)*w/n-ww/2;q.fillStyle='rgba(255,236,190,.09)';q.beginPath();q.moveTo(x,wy+wh);q.lineTo(x+ww,wy+wh);q.lineTo(x+ww+w*.2,h);q.lineTo(x+w*.2-ww*.4,h);q.fill()}
 for(let i=0;i<3;i++){q.save();q.translate(w*(.12+.3*i),fy+h*(.04+.05*(i%2)));q.scale(1,.28);const rg=q.createRadialGradient(0,0,0,0,0,w*.16);rg.addColorStop(0,'rgba(255,240,200,.28)');rg.addColorStop(1,'rgba(255,240,200,0)');q.fillStyle=rg;q.beginPath();q.arc(0,0,w*.16,0,7);q.fill();q.restore()}
 // one forgotten basketball
 const bx=w*.09,by=fy+h*.09,br=Math.max(8,h*.026);q.fillStyle='#d9631c';q.beginPath();q.arc(bx,by,br,0,7);q.fill();q.strokeStyle='#4a1a08';q.lineWidth=1.5;q.beginPath();q.arc(bx,by,br,0,7);q.moveTo(bx-br,by);q.lineTo(bx+br,by);q.moveTo(bx,by-br);q.lineTo(bx,by+br);q.stroke();q.fillStyle='#0004';q.beginPath();q.ellipse(bx+br*.2,by+br*.95,br*1.1,br*.28,0,0,7);q.fill();
 // warm pool behind the fighter, then a vignette
 g1=q.createRadialGradient(lx,fy-h*.3,0,lx,fy-h*.3,h*.6);g1.addColorStop(0,'rgba(255,214,150,.3)');g1.addColorStop(1,'rgba(255,214,150,0)');q.fillStyle=g1;q.fillRect(0,0,w,h);
 g1=q.createRadialGradient(lx,h*.5,h*.3,lx,h*.5,Math.max(w,h)*.8);g1.addColorStop(0,'rgba(10,3,4,0)');g1.addColorStop(1,'rgba(10,3,4,.72)');q.fillStyle=g1;q.fillRect(0,0,w,h)}
let gymT=0;addEventListener('resize',()=>{clearTimeout(gymT);gymT=setTimeout(()=>{if(mode=='edit')drawGym()},80)});