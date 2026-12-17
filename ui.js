// Title screen, character select, menus, saved fighter slots
// the select screen is the match camera on the chosen stage, with the picks standing in the arena
const PV=[new Fighter(1,0),new Fighter(-1,1)];
// ---------- broadcast director: character select is shot like a live tournament ----------
const FXD=125,lerp=(a,b,u)=>a+(b-a)*u,sm=u=>u*u*(3-2*u),fpx=k=>k?FXD:-FXD;
// a shot is a camera move over u=0..1. x target, a yaw, p pitch, z zoom, h height of the point held in frame.
// s is a random direction, k is the fighter in focus, Z holds the zoom that fits one body or both.
const SHOTS={
 establish:(u,k,s,Z)=>{const e=sm(u);return{x:0,a:lerp(-.55,-.12,e)*s,p:lerp(1.25,.62,e),z:Math.min(lerp(.75,1.05,e)*Z.f,Z.w),h:70}},
 orbit:(u,k,s,Z)=>({x:0,a:lerp(-.9,.9,u)*s,p:.5+.1*Math.sin(u*Math.PI),z:Math.min(1.3*Z.f,Z.w*1.1),h:90}),
 heroLow:(u,k,s,Z)=>{const e=sm(u);return{x:fpx(k),a:(k?1:-1)*lerp(.7,.3,e),p:lerp(.2,.34,e),z:lerp(1.5,1.9,e)*Z.f,h:105}},
 push:(u,k,s,Z)=>{const e=sm(u);return{x:fpx(k),a:(k?1:-1)*lerp(.28,.1,e),p:.3,z:lerp(2.1,2.6,e)*Z.f,h:128}},
 angled:(u,k,s,Z)=>({x:fpx(k)*lerp(.7,.2,sm(u)),a:(k?1:-1)*lerp(.95,.75,u),p:.34,z:Math.min(1.4*Z.f,Z.w*1.25),h:95}),
 dolly:(u,k,s,Z)=>({x:lerp(-FXD,FXD,sm(u))*s,a:.14*s,p:.42,z:Math.min(1.6*Z.f,Z.w*1.4),h:100}),
 sky:(u,k,s,Z)=>({x:0,a:lerp(-.7,.7,u)*s,p:lerp(1.4,1.05,u),z:Math.min(.95*Z.f,Z.w),h:40}),
 reveal:(u,k,s,Z)=>{const e=sm(u);return{x:lerp(fpx(k),0,e),a:lerp(k?.45:-.45,0,e),p:lerp(.28,.66,e),z:lerp(2.4*Z.f,Math.min(Z.f,Z.w),e),h:lerp(125,80,e)}}};
const SHOT_INFO={establish:['CRANE',3600],orbit:['STEADICAM',4800],heroLow:['LOW ANGLE',2600],push:['CLOSE-UP',2000],angled:['SIDELINE',3200],dolly:['TRACKING',3400],sky:['SKYCAM',3400],reveal:['PULL-BACK',3000]};
const TV={n:0,t:0,dur:0,name:'',k:0,s:1,lock:0,hist:[],cam:1,fl:0,kick:0,at:0,cap:'',capT:0,sh:0,pn:0};
const tvReset=()=>Object.assign(TV,{n:0,t:0,dur:0,name:'',lock:0,hist:[],fl:0,kick:0,at:0,cap:'',capT:0,sh:0,pn:0});
function tvShot(name,k,quiet){Object.assign(TV,{name,k,s:Math.random()<.5?-1:1,t:0,dur:SHOT_INFO[name][1]*(.9+Math.random()*.2),cam:Object.keys(SHOTS).indexOf(name)+1,at:performance.now()});TV.n++;if(!quiet){TV.fl=1;TV.kick=1}}
// next shot: never one of the last three, and stay on the 1P fighter until an opponent is chosen
function tvNext(){const pool=Object.keys(SHOTS).filter(n=>!TV.hist.includes(n)),first=!TV.n,name=first?'establish':pickC(pool);TV.hist.push(name);if(TV.hist.length>3)TV.hist.shift();tvShot(name,side?(Math.random()<.7?1:0):0,first)}
// cut on demand: a fresh pick gets a close-up, a confirm gets a forced low-angle hero shot that locks out other cuts for a moment
function tvCut(name,k,o={}){const t=performance.now();if(!o.force&&(TV.lock>0||t-TV.at<240))return;
 if(!o.force&&TV.name==name&&TV.k==k&&TV.t<TV.dur-300){TV.kick=Math.max(TV.kick,.5);return}
 tvShot(name,k);if(o.cap){TV.cap=o.cap;TV.capT=1800}if(o.lock)TV.lock=o.lock}
function tvHud(now,real,Ht,Hb){
 const v=g.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,Math.max(W,H)*.72);v.addColorStop(0,'#0000');v.addColorStop(1,'rgba(10,0,10,.55)');g.fillStyle=v;g.fillRect(0,0,W,H);
 if(TV.fl>0){g.fillStyle='rgba(255,255,255,'+TV.fl*.35+')';g.fillRect(0,0,W,H);TV.fl-=real/140}
 slant(12,10,76,24,5,'#d4202b');g.fillStyle=(now/500&1)?'#fff':'#ffb0b8';g.beginPath();g.arc(28,22,4.5,0,7);g.fill();txt('LIVE',40,29,10,'#fff','left');
 txt('BAKBAKAN OPEN',14,50,7,'#ffd400','left');
 txt('CAM '+TV.cam+' · '+SHOT_INFO[TV.name][0],W-14,29,9,'#fff','right');
 if(TV.capT>0){TV.capT-=real;g.globalAlpha=Math.max(0,Math.min(1,TV.capT/250,(1800-TV.capT)/150));slant(W/2-190,Hb-52,380,34,14,'#14080a');g.fillStyle='#d4202b';g.fillRect(W/2-176,Hb-20,352,4);fitTxt(TV.cap,W/2,Hb-26,15,340,'#ffd400','center');g.globalAlpha=1}}
function drawSelect(now,real){
 const who=document.querySelector('.side .who').getBoundingClientRect(),hd=$('selhead').getBoundingClientRect(),ih=innerHeight||480;
 // the free picture area sits between the header and the name plates
 // side by side plates leave the middle clear, so the picture can run down to the page tabs (or to the VS mark)
 const mark=document.querySelector('#sel .mark'),cards=$('pages').classList.contains('hide')?$('roster'):$('pages'),
  floor=(innerWidth||800)<ih?who.top:getComputedStyle(mark).visibility=='hidden'?cards.getBoundingClientRect().top:mark.getBoundingClientRect().top;
 const Hb=Math.max(H*.3,(floor-4)/ih*H),Ht=Math.min(Hb-H*.2,hd.bottom/ih*H+6),Z={f:Math.max(.4,(Hb-Ht)/200),w:W/430};
 TV.t+=real;TV.lock-=real;if(TV.t>=TV.dur)tvNext();
 TV.kick=Math.max(0,TV.kick-real/260);TV.sh*=Math.pow(.992,real);TV.pn*=Math.pow(.985,real);
 const u=Math.min(1,TV.t/TV.dur),sh=SHOTS[TV.name](u,TV.k,TV.s,Z),t=now/1000,zm=Math.min(sh.z*.62,Z.f*.82)*(1+TV.kick*.08+TV.pn),
  hold=Math.min(sh.h,88); // wide framing: whole bodies stay in view, even on the close-up shots
 // slow handheld sway on top of the move, and hits knock the camera
 cam={a:sh.a+Math.sin(t*.8)*.006,p:sh.p,mx:sh.x+Math.sin(t*1.3)*3,mz:Math.cos(t*1.1)*3,z:zm,oy:(Ht+Hb)/2+hold*zm-H/2+Math.sin(t*2.1)*2+(Math.random()-.5)*TV.sh*.5};
 g.setTransform(st.width/W,0,0,st.height/H,0,0);g.filter='none';g.clearRect(0,0,W,H);if(!draw3d(now))arena();
 const xs=[proj(-FXD,0).x,proj(FXD,0).x],face=xs[1]>=xs[0]?1:-1,list=[],unk=[];
 for(const i of [0,1]){const f=PV[i],e=ONL.on&&i==1?ONL.opp:i>side?null:LIST[pickI[i]],x=fpx(i);
  if(!e||e.random){f.key=null;unk.push(i);continue}
  if(f.key!==e){f.key=e;f.reset(0,i?-1:1);Object.assign(f,{style:e.style,set:e.set,alt:i&&LIST[pickI[0]].set===e.set?1:0,trail:{h1:[],h2:[],f1:[],f2:[]}});f.p={x,z:0};puff(f,6)}
  const dir=i?-face:face;f.p={x,z:0};f.scr={...proj(x,0),dir};f.step(real,null);f.p={x,z:0};f.scr={...proj(x,0),dir};list.push(f)}
 stepGround(real);drawCracks();scene(list);drawFx(real);
 for(const i of unk){const q=proj(fpx(i),0);g.fillStyle='#0007';g.beginPath();g.ellipse(q.x,q.gy+3*q.sc,48*q.sc,8*q.sc,0,0,7);g.fill();txt('?',q.x,q.gy-50*q.sc,Math.round(70*q.sc),'#ffcf66')}
 tvHud(now,real,Ht,Hb);
 TV.sh=Math.max(TV.sh,shake);TV.pn=Math.max(TV.pn,punch*.7);shake=0;freeze=0;flash=0;punch=0}
// ---------- campaign: ten fixed opponents, each one smarter than the last ----------
const CAMP={on:0,lvl:0,me:null};
// numbers are positions in CAST: Totoy, Kid Kamao, DJ Jepoy, Tatay Berting, Luz, Mika, Nok, Tank Rodel, Lakan, Master Wu (boss)
const LADDER=[0,1,6,5,4,7,3,10,9,8];
let LIST=[],pickI=[0,1],side=0,cursor=0,selN=0,watchSel=0,watchPair=null; // watchSel: the select screen is picking for Watch
// cards are 6 across by 3 down; extra fighters go on further pages
const COLS=6,PER=COLS*3;
function showPage(p){[...$('roster').children].forEach((b,i)=>b.classList.toggle('hide',(i/PER|0)!=p));
 [...$('pages').children].forEach((b,i)=>{b.classList.toggle('on',i==p);b.setAttribute('aria-selected',i==p)})}
function buildPages(){const n=Math.ceil(LIST.length/PER),box=$('pages');box.innerHTML='';
 for(let p=0;p<n;p++){const b=mkb('pages','Page '+(p+1),()=>hover(Math.min(LIST.length-1,p*PER+cursor%PER)));b.setAttribute('role','tab')}
 box.classList.toggle('hide',n<2)}
async function openSelect(t,pickedMine=0,watch){train=t;
 // the title buttons say which mode this is; "Character select" inside a match keeps the current one
 if(watch!=null)watchSel=watch;else if(mode!='play')watchSel=0;
 const n=++selN;full_();document.activeElement.blur();closeHall();outAll();
 const mine={name:$('nm').value||'You',style:myStyle,set:out,img:face(out,myStyle)};
 const saved=await Promise.all(heroes.map((h,i)=>h&&(!pickedMine||i!=slot)?heroEntry(h).then(e=>(e.hero=h,e)):null).filter(Boolean));if(n!=selN)return;
 const co=castList().map(castOpen);if(!co.some(Boolean))co[0]=1;
 LIST=[...(pickedMine?[mine]:[]),...castList().map((e,i)=>co[i]?e:{random:1,locked:1,name:'???'}),{random:1,name:'Random'},...saved];
 setMode('select');const box=$('roster');box.innerHTML='';
 LIST.forEach((e,i)=>{const b=document.createElement('button');b.setAttribute('role','option');b.setAttribute('aria-label',e.name);
  if(e.random){const q=document.createElement('span');q.className='q';q.textContent='?';b.append(q)}else{const im=new Image();im.src=e.img;im.alt='';b.append(im)}
  const s=document.createElement('small');s.textContent=e.name;if(e.locked)b.classList.add('paid');b.append(s);
  b.onpointerenter=ev=>{if(ev.pointerType=='mouse')hover(i)};b.onclick=()=>{if(cursor!=i)hover(i);else confirmPick()};box.append(b)});
 buildPages();
 PV[0].key=PV[1].key=null;PV[1].locked=0;clearGround();fx=[];side=pickedMine?1:0;const f0=LIST.findIndex(e=>!e.random);pickI=[f0,Math.min(LIST.length-1,f0+1+(Math.random()*CAST.length|0))];hover(pickI[side]);tvReset()}
function hover(i){const moved=i!==cursor;cursor=pickI[side]=i;showSel();showPage(i/PER|0);beep(660,.04);if(moved&&mode=='select')tvCut('push',side)}
const step=d=>hover(((cursor+d)%LIST.length+LIST.length)%LIST.length);
// up and down move one row in the grid (left and right are handled with the other game keys)
addEventListener('keydown',e=>{if(mode!='select'||!$('hall').classList.contains('hide'))return;
 const d={arrowup:-1,w:-1,arrowdown:1,s:1}[e.key.toLowerCase()];if(!d)return;e.preventDefault();e.stopImmediatePropagation();step(d*COLS)},true);
function showSel(){document.querySelector('#sel .side .tag').textContent=watchSel?'CPU 1':ONL.on?'YOU':'1P';$('tag2').textContent=watchSel?'CPU 2':ONL.on?'OPP':PVP?'2P':'CPU';$('selhead').textContent=watchSel?(side?'Select the second CPU fighter':'Select the first CPU fighter'):side?(train?'Select a training dummy':PVP?'2P: select your fighter':'Select your opponent'):(PVP&&!ONL.on?'1P: select your fighter':'Select your fighter');
 [...$('roster').children].forEach((b,i)=>{b.classList.toggle('p1',i==pickI[0]);b.classList.toggle('p2',side==1&&i==pickI[1]);b.classList.toggle('cur',i==cursor);b.setAttribute('aria-selected',i==cursor)});
 for(const s of [0,1]){const e=s>side?null:LIST[pickI[s]];$('n'+(s+1)).textContent=e?e.name:'???';
  $('i'+(s+1)).textContent=!e?'':e.random?(e.locked?'Not owned yet':'Surprise fighter'):ST[e.style].n+' · PWR '+ST[e.style].pow+' · SPD '+ST[e.style].spd+' · '+ST[e.style].sp}
 if(ONL.on)ONL.showOpp()}
const resolveRandom=e=>e.random?pickC(LIST.filter(x=>!x.random)):e;
function confirmPick(){if(mode!='select'||PV[1].locked||pickLocked(LIST[pickI[side]]))return;
 if(side&&LIST[pickI[side]].random)LIST[pickI[side]]=pickC(castList());if(LIST[pickI[side]].random){const real=LIST.map((e,i)=>e.random?-1:i).filter(i=>i>=0);pickI[side]=pickC(real);cursor=pickI[side]}
 if(pickLocked(LIST[pickI[side]]))return;beep(side?440:880,.2);const f=PV[side];if(f.key){f.atk=null;f.auto=[];playString(f,SIG[f.style][0][1]);tvCut('heroLow',side,{force:1,cap:SIG[f.style][0][0].toUpperCase()+'!',lock:1700})}if(ONL.on){PV[1].locked=1;ONL.pick(LIST[pickI[0]]);return}if(!side&&CAMP.on){CAMP.lvl=storyStart();CAMP.me=LIST[pickI[0]];PV[1].locked=1;setTimeout(()=>{PV[1].locked=0;if(mode=='select')versus()},650);return}
 if(!side){side=1;hover(pickI[1]);return}PV[1].locked=1;setTimeout(()=>{PV[1].locked=0;if(mode=='select')versus()},650)}
function backPick(){if(side){side=0;hover(pickI[0])}else setMode('title')}
let vsTimer=0;
function fieldPair(a,b){Object.assign(P1,{style:a.style,set:a.set,name:a.name,alt:0});Object.assign(BOT,{style:b.style,set:b.set,name:b.name,alt:a.set===b.set?1:0})}
// Watch keeps your picks from match to match; a Random side rolls a new fighter each time
const nextWatch=()=>fieldPair(...watchPair.map(resolveRandom));
function versus(A,B){const a=A||(CAMP.on?CAMP.me:resolveRandom(LIST[pickI[0]])),b=B||(CAMP.on?storyFoe(CAMP.lvl):resolveRandom(LIST[pickI[1]]));
 fieldPair(a,b);watchPair=watchSel?[LIST[pickI[0]],LIST[pickI[1]]]:null;
 [a,b].forEach((e,s)=>{const q=$('vc'+(s+1)).getContext('2d');q.clearRect(0,0,360,360);doll(q,e.style,e.set,180,345,1.55,s?-1:1,0,s&&BOT.alt?'hue-rotate(150deg)':'');$('vn'+(s+1)).textContent=e.name+(s&&CAMP.on?' · '+storyLabel():'')});
 mode='vs';$('vs').classList.remove('hide');beep(130,.5,'sawtooth');clearTimeout(vsTimer);vsTimer=setTimeout(startFight,1800)}
function startFight(){clearTimeout(vsTimer);if(mode!='vs')return;WATCH=watchSel;setMode('play')}
$('vs').onclick=startFight;
// ---------- menus & input ----------
const mkb=(parent,html,fn)=>{const b=document.createElement('button');b.innerHTML=html;b.onclick=fn;$(parent).append(b);return b};
function relabel(){styleInfo()}
function setStyle(k){myStyle=P1.style=k;P1.pv=null;P1.auto=[];P1.atk=null;P1.state='';moveList();[...$('styles').children].forEach(b=>b.classList.toggle('on',b.dataset.s==k));styleInfo()}
const pips=n=>'■'.repeat(n)+'□'.repeat(5-n);
function moveList(){$('atks').innerHTML='';$('combos').innerHTML='';const S=ST[P1.style],label=m=>{const fl=FLAG[m]||'';return(m=='special'?S.sp:NAME[m])+(fl.includes('u')?' ↑':fl.includes('d')?' ↓':'')},spell=q=>[...q].join(' ').replace(/I/g,'Y');
 for(const k in KEY){const i=KEY[k];mkb('atks',label(mv(P1,i))+' ('+k.toUpperCase()+')',()=>attack(P1,i))}
 CMD[P1.style].forEach((m,n)=>mkb('atks',label(m)+' ('+(n<2?'FWD ':'BACK ')+'JK'[n%2]+')',()=>attack(P1,n%2,n<2?1:-1)));
 for(const [n,q] of SIG[P1.style])mkb('combos',n+' ('+spell(q)+')',()=>playString(P1,q));
 const rows=a=>'<table>'+a.map(([l,r])=>`<tr><td>${l}</td><td>${r}</td></tr>`).join('')+'</table>';
 const pv=PVP&&!ONL.on&&mode=='play';$('list').innerHTML=`${pv?PVPHELP:`<p>${S.n}. WASD moves, double-tap to run, Space jumps. Shift blocks high, Shift+S blocks low. P throws and beats blocking. Hit an attacking opponent for a COUNTER. Under 30 health you get RAGE damage. Your signature move (Y) needs a full power gauge and uses all of it. I dashes: toward to dash in, away or nothing to back-step, W or S to side-step. You are untouchable for a moment, and any attack you press during or right after a dash lunges forward so a combo can follow. To block one, press Shift as it starts (holding it early does not count). ↑ launches, ↓ slams.</p>`}<h3>SIGNATURE COMBOS</h3>`+rows(SIG[P1.style].map(([n,q])=>[n,spell(q)]))+'<h3>COMMAND MOVES</h3>'+rows(CMD[P1.style].map((m,n)=>[label(m),(n<2?'Toward':'Away')+' + '+'JK'[n%2]]))+(pv?'<h3>1P BUTTONS ('+S.n+')</h3>'+rows(Object.keys(K1).map(k=>[label(mv(P1,K1[k])),k.toUpperCase()]))+'<h3>2P BUTTONS ('+ST[BOT.style].n+')</h3>'+rows(Object.keys(K2).map(k=>[K2[k]==6?ST[BOT.style].sp:NAME[mv(BOT,K2[k])],k.toUpperCase()])):'<h3>BUTTONS</h3>'+rows(Object.keys(KEY).map(k=>[label(mv(P1,KEY[k])),k.toUpperCase()])))+'<h3>CHAINS</h3>'+rows(Object.entries(COMBOS).map(([q,n])=>[n,spell(q)]))}
for(const [k,t] of [[null,'Idle'],['walk','Walk'],['run','Run'],['jump','Jump'],['guard','Block'],['low','Low block']])mkb('moves',t,()=>{P1.blk=k=='guard'||k=='low';P1.low=k=='low';P1.pv=P1.blk?null:k});
for(const c of ['#1b1035','#ffffff','#ff3e8a','#ffd23f','#2a7fff','#35c96b','#ffb36b','#7a4a2a']){const b=mkb('sws','',()=>{$('col').value=c});b.className='sw';b.style.background=c;b.setAttribute('aria-label','Color '+c)}
// ---------- hero slots ----------
const SLOTS=50,heroes=Array(SLOTS).fill(null);let slot=0,sel=0,armed='',loadN=0,DB=null;
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsSet=(k,v)=>{try{localStorage.setItem(k,v);return 1}catch(e){return 0}};
// heroes live in IndexedDB (room for all 50); localStorage is the fallback
function openDB(){return new Promise(done=>{try{const q=indexedDB.open('goofy-brawler',1);q.onupgradeneeded=()=>q.result.createObjectStore('heroes');q.onsuccess=()=>done(q.result);q.onerror=q.onblocked=()=>done(null)}catch(e){done(null)}})}
function readAll(){return new Promise(done=>{if(!DB){for(let i=0;i<SLOTS;i++)try{heroes[i]=JSON.parse(lsGet('gb-hero-'+i))}catch(e){}return done()}
 const q=DB.transaction('heroes').objectStore('heroes').openCursor();q.onsuccess=()=>{const c=q.result;if(c){if(c.key<SLOTS)heroes[c.key]=c.value;c.continue()}else done()};q.onerror=()=>done()})}
function write(i,d){return new Promise(done=>{if(!DB){if(d)return done(lsSet('gb-hero-'+i,JSON.stringify(d)));try{localStorage.removeItem('gb-hero-'+i)}catch(e){}return done(1)}
 try{const t=DB.transaction('heroes','readwrite'),s=t.objectStore('heroes');d?s.put(d,i):s.delete(i);t.oncomplete=()=>done(1);t.onerror=t.onabort=()=>done(0)}catch(e){done(0)}})}
function portrait(){const c=document.createElement('canvas');c.width=c.height=150;doll(c.getContext('2d'),myStyle,out,68,142,.68,1,0);return c.toDataURL()}
const firstEmpty=()=>heroes.findIndex((h,i)=>!h&&slotOpen(i));
function setSlot(i){slot=i;lsSet('gb-slot',i);$('slotno').textContent='Slot '+(i+1)+(heroes[i]?'':' (empty)')}
// has the fighter on the table changed since it was loaded or saved? Compares the real art, name, style and outline
let clean=null;
const signature=()=>JSON.stringify([$('nm').value,myStyle,OL?1:0,...Object.keys(P).map(k=>art[k].toDataURL())]);
const unsaved=()=>clean==null?!!dirty:signature()!==clean;
async function saveTo(i){outAll();const d={name:$('nm').value,style:myStyle,outline:OL?1:0,parts:{},thumb:portrait()};for(const k in P)d.parts[k]=art[k].toDataURL();
 if(!await write(i,d)){toast('Saving failed: browser storage is full or blocked');return false}heroes[i]=d;dirty=0;clean=signature();setSlot(i);toast('Saved to slot '+(i+1));return true}
// put a saved hero (or a fresh one when d is empty) on the drawing table
async function loadHero(i){const d=heroes[i],n=++loadN;
 const imgs=await Promise.all(Object.keys(P).map(k=>new Promise(done=>{const src=d&&d.parts&&d.parts[k];if(!src)return done([k,null]);const im=new Image();im.onload=()=>done([k,im]);im.onerror=()=>done([k,null]);im.src=src})));
 if(n!=loadN)return;
 for(const [k,im] of imgs){const c=art[k],q=c.getContext('2d');if(im){q.clearRect(0,0,c.width,c.height);fitPart(q,im,c)}else defArt(k,c)}
 OL=1;$('nm').value=d?d.name||'':'';setStyle(d&&ST[d.style]?d.style:'brawler');undo=[];redo=[];dirty=0;outAll();setSlot(i);clean=signature()}
// the 50-slot screen: big preview of the chosen slot, cards along the bottom ten at a time
const HPER=10,heroCache=new WeakMap();let shownN=0;
const slotName=h=>h?h.name||'Unnamed':'empty';
function renderHall(){const box=$('slots');box.innerHTML='';$('count').textContent=heroes.filter(Boolean).length+' of '+SLOTS+' slots used';
 heroes.forEach((h,i)=>{const b=document.createElement('button');b.className='slot'+(h?'':' empty');
  const no=document.createElement('i');no.textContent=i+1;b.append(no);
  if(h){const im=new Image();im.src=h.thumb;im.alt='';const nm=document.createElement('b');nm.textContent=slotName(h);b.append(im,nm)}
  else{const plus=document.createElement('span');plus.textContent='+';const s=document.createElement('small');s.textContent='Empty';b.append(plus,s)}
  b.setAttribute('aria-label','Slot '+(i+1)+': '+slotName(h));
  b.onclick=()=>pickSlot(i);box.append(b)});
 const tabs=$('htabs');tabs.innerHTML='';
 for(let p=0;p<SLOTS/HPER;p++){const b=mkb('htabs',(p*HPER+1)+'&ndash;'+(p+1)*HPER,()=>pickSlot(p*HPER+sel%HPER));b.setAttribute('role','tab')}
 pickSlot(sel)}
function pickSlot(i){sel=i;armed='';const p=i/HPER|0;
 [...$('slots').children].forEach((c,j)=>{c.classList.toggle('sel',j==i);c.classList.toggle('hide',(j/HPER|0)!=p);c.setAttribute('aria-pressed',j==i)});
 [...$('htabs').children].forEach((b,j)=>{b.classList.toggle('on',j==p);b.setAttribute('aria-selected',j==p)});actions();showHero()}
async function showHero(){const h=heroes[sel],n=++shownN,c=$('hcan'),q=c.getContext('2d'),info=$('hstats');
 q.clearRect(0,0,c.width,c.height);$('hempty').classList.toggle('hide',!!h);info.innerHTML='';
 if(!h){info.textContent='Nobody here yet. Create a fighter for this slot.';return}
 const S=ST[h.style]||ST.brawler;
 info.innerHTML=`<p class="hstyle">${S.n}</p><p>PWR <span class="pips">${pips(S.pow)}</span></p><p>SPD <span class="pips">${pips(S.spd)}</span></p><p class="hsig">Signature: ${S.sp}</p>`;
 if(!heroCache.has(h))heroCache.set(h,heroEntry(h));
 const e=await heroCache.get(h);if(n!=shownN)return;
 q.clearRect(0,0,c.width,c.height);doll(q,e.style,e.set,180,345,1.55,1,0)}
function actions(){const h=heroes[sel];$('picked').textContent=h?slotName(h):'Slot '+(sel+1);
 for(const id of ['hEdit','hDel'])$(id).classList.toggle('hide',!h);
 $('hEdit').textContent='Edit';$('hNew').textContent='+ Create fighter';$('hDel').textContent='Delete'}
// unsaved drawing or a delete needs a second tap
function sure(id,msg){if(armed==id){armed='';return true}actions();armed=id;$(id).textContent=msg;return false}
async function take(id){if(sel!=slot){if(unsaved()&&!sure(id,'Discard unsaved changes?'))return false;await loadHero(sel)}armed='';return true}
const openHall=()=>{sel=slot;armed='';$('hall').classList.remove('hide');renderHall()},closeHall=()=>$('hall').classList.add('hide');
window.openHall=openHall;$('hClose').onclick=closeHall;
$('hEdit').onclick=async()=>{if(!await take('hEdit'))return;closeHall();if(mode!='edit')setMode('edit')};
// Create uses the slot on screen if it is empty, otherwise the first free one
$('hNew').onclick=async()=>{const i=heroes[sel]||!slotOpen(sel)?firstEmpty():sel;if(i<0){toast('No free slot. Buy one or delete a fighter.');return}
 if(unsaved()&&!sure('hNew','Discard unsaved changes?'))return;await loadHero(i);closeHall();if(mode!='edit')setMode('edit')};
$('hDel').onclick=async()=>{if(!sure('hDel','Tap again to delete'))return;const i=sel;if(!await write(i,null)){toast('Could not delete');return}heroes[i]=null;if(i==slot){dirty=0;setSlot(i)}renderHall()};
$('sv').onclick=()=>saveTo(slot);
$('nm').addEventListener('input',()=>dirty=1);
addEventListener('keydown',e=>{if(e.key=='Escape'){closeHall();$('leave').classList.add('hide')}});
// ---------- lab Back: returns to the saved fighters, and warns first if something is not saved ----------
const toFighters=()=>{$('leave').classList.add('hide');setMode('title');openHall()};
// capture phase, so this runs in place of any other click handler on the button
$('back').addEventListener('click',e=>{e.stopImmediatePropagation();if(unsaved())$('leave').classList.remove('hide');else toFighters()},true);
$('lvStay').onclick=()=>$('leave').classList.add('hide');
$('lvSave').onclick=async()=>{if(await saveTo(slot))toFighters();else $('leave').classList.add('hide')};
$('lvDrop').onclick=async()=>{await loadHero(slot);toFighters()};
// ---------- lab tabs: text callouts pinned around the fighter preview ----------
// in tab order: head, torso, hand, feet, fighting style. ax/ay is the spot on the fighter, side and ly place the label
const CALL=[{ax:.55,ay:.17,side:1,ly:0},{ax:.34,ay:.64,side:-1,ly:.52},{ax:.86,ay:.45,side:1,ly:.34},{ax:.66,ay:.91,side:1,ly:.9},{ax:.72,ay:.62,side:1,ly:.63}];
const probe=document.createElement('canvas');
// body_ is the fighter right now (the dots), rest_ is where the labels are parked
let body_=null,rest_=null,restKey='',settle=0;
// where the fighter is on screen: the solid pixels of the preview canvas, ignoring small separate props
function findFighter(){const r=st.getBoundingClientRect();if(!r.width||!st.width||!st.height)return null;
 const w=probe.width=200,hh=probe.height=Math.max(1,Math.round(200*st.height/st.width)),q=probe.getContext('2d',{willReadFrequently:true});
 q.drawImage(st,0,0,w,hh);const a=q.getImageData(0,0,w,hh).data,seen=new Uint8Array(w*hh),parts=[];
 for(let s=0;s<w*hh;s++){if(seen[s]||a[s*4+3]<230)continue;const b={l:w,t:hh,r:0,b:0,n:0},todo=[s];seen[s]=1;
  while(todo.length){const i=todo.pop(),x=i%w,y=i/w|0;b.n++;b.l=Math.min(b.l,x);b.r=Math.max(b.r,x+1);b.t=Math.min(b.t,y);b.b=Math.max(b.b,y+1);
   for(const j of [x>0?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<w*hh&&!seen[j]&&a[j*4+3]>=230){seen[j]=1;todo.push(j)}}
  parts.push(b)}
 parts.sort((p,n)=>n.n-p.n);const m=parts[0];if(!m||m.n<60)return null;const o={...m};
 for(const p of parts.slice(1))if(p.n>8&&p.l<o.r+4&&p.r>o.l-4&&p.t<o.b+4&&p.b>o.t-4){o.l=Math.min(o.l,p.l);o.r=Math.max(o.r,p.r);o.t=Math.min(o.t,p.t);o.b=Math.max(o.b,p.b)}
 if(o.r-o.l>w*.75)return null; // something other than the fighter fills the canvas: use the default spots
 const kx=r.width/w,ky=r.height/hh;return{x:r.left+o.l*kx,y:r.top+o.t*ky,w:(o.r-o.l)*kx,h:(o.b-o.t)*ky}}
function placeTabs(){const tabs=[...$('parts').children],svg=$('leads');if(!tabs.length)return;
 const tall=innerWidth<=innerHeight,f=rest_||{x:innerWidth*(tall?.3:.18),y:innerHeight*(tall?.08:.25),w:innerWidth*(tall?.4:.19),h:innerHeight*(tall?.3:.6)};
 const right=tall?innerWidth-8:$('labp').getBoundingClientRect().left-12,bottom=$('labdock').getBoundingClientRect().top-10,gap=Math.min(56,innerWidth*.035);
 let lines='';tabs.forEach((b,i)=>{const c=CALL[i];if(!c)return;const w=b.offsetWidth,h=b.offsetHeight,p=body_||f,ax=p.x+p.w*c.ax,ay=p.y+p.h*c.ay;
  const x=Math.max(8,Math.min(right-w,c.side>0?f.x+f.w+gap:f.x-gap-w)),y=Math.max(8,Math.min(bottom-h,f.y+f.h*c.ly-h/2));
  b.style.left=x+'px';b.style.top=y+'px';
  const on=b.classList.contains('on')?' class="on"':'';
  lines+=`<g${on}><line x1="${c.side>0?x:x+w}" y1="${y+h/2}" x2="${ax}" y2="${ay}"/><circle cx="${ax}" cy="${ay}" r="5"/></g>`});
 if(svg.dataset.l!==lines){svg.dataset.l=lines;svg.innerHTML=lines}}
function labFrame(now){if(document.body.classList.contains('lab')){
  if(clean==null&&art&&!dirty)clean=signature();
  // read the fighter every frame and ease toward it, so the dots ride along with every move
  const n=findFighter();
  if(n){if(!body_)body_=n;else for(const k in n)body_[k]=lerp(body_[k],n[k],.35);
   // labels re-park only for a real change (window size, or the fighter moving or resizing a lot), never for idle motion
   const key=innerWidth+'x'+innerHeight;
   if(!rest_||key!=restKey||['x','y','w','h'].some(k=>Math.abs(n[k]-rest_[k])>rest_.h*.25)){rest_={...n};restKey=key;settle=now+700}
   else if(now<settle)rest_={...body_}}
  placeTabs()}else body_=rest_=null;
 requestAnimationFrame(labFrame)}
requestAnimationFrame(labFrame);
// icon-only style buttons: hovering shows the name
$('styles').addEventListener('pointerover',e=>{const b=e.target.closest('button');if(b)b.title=b.querySelector('span')?.textContent||''});
// switching tabs slides the new tools in from the right
$('parts').addEventListener('click',()=>{const e=$('labp').querySelector('.labscroll');e.classList.remove('swap');void e.offsetWidth;e.classList.add('swap');e.scrollTop=0;placeTabs()});