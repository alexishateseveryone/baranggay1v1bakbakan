// Canvas, sound, match rules, AI, HUD, main loop, input, startup
const toast=t=>{const el=$('toast');el.textContent=t;el.style.opacity=1;clearTimeout(toast.t);toast.t=setTimeout(()=>el.style.opacity=0,1400)};
const SK='gb-fighter-float';
// ---------- stage, effects ----------
const st=$('st'),g=st.getContext('2d'),GY=405,HOR=170,D0=520;let W=800,H=480,mode='title',train=0,paused=0,fx=[],shake=0,freeze=0,flash=0,punch=0,trails,TINT='',R_={},AC,mute=0;
const PITCH=.92,DIST=900;
function fit(){const dp=devicePixelRatio||1,a0=(window.innerWidth||800)/(window.innerHeight||480),a=mode=='edit'&&a0<1.05?a0/.46:a0;
 if(a>=4/3){H=480;W=Math.round(480*a)}else{W=640;H=Math.round(640/a)}const d=HQ?Math.min(1.5,dp):Math.min(dp,560/H);st.width=Math.round(W*d);st.height=Math.round(H*d)}
// where the fighter stands in the Fighter Lab: left side on wide screens, centred above the panel on tall ones
const labPos=()=>innerWidth<innerHeight*1.05?{x:W/2,gy:H*.88}:{x:W*.27,gy:GY};
fit();addEventListener('resize',()=>{fit();if(mode=='select')setTimeout(()=>hover(cursor),80)});
function beep(hz,len,type='square'){if(mute||mode=='title')return;try{AC=AC||new AudioContext();const o=AC.createOscillator(),v=AC.createGain(),t=AC.currentTime;o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(40,t+len);v.gain.setValueAtTime(.12,t);v.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(v).connect(AC.destination);o.start(t);o.stop(t+len)}catch(e){}}
// ---------- match ----------
const P1=new Fighter(1,0),BOT=new Fighter(-1,1);let cam={a:0,mx:0,mz:0,z:.75},lastD=0,runTap=0,lastK='',runTap2=0,lastD2=0,lastK2='',PVP=0;
// local 2P: 1P on the left of the keyboard, 2P on the right. Values are button numbers (J K L U O H I P order)
const K1={j:0,k:1,l:2,u:3,o:4,h:5,i:6,p:7},K2={1:0,2:1,3:2,4:3,5:4,6:5,7:6,8:7};
const PVPHELP='<p><b>1P</b>: WASD move (double-tap to run), Space jumps, Left Shift blocks (Shift+S low). J K L attack, U launch up, O slam down, H heavy, I signature (half power), P throw.<br><b>2P</b>: Arrow keys move, Enter jumps, Right Shift blocks. 1 2 3 attack, 4 launch up, 5 slam down, 6 heavy, 7 signature, 8 throw.<br>Walk toward or away while pressing the first two buttons for command moves. Throws beat blocking. Under 30 health you get RAGE damage.</p>';
function round(){ULT=null;SFX=null;fx=[];clearGround();cam={a:0,mx:0,mz:0,z:.8};P1.reset(-150,1);BOT.reset(150,-1);P1.opp=BOT;BOT.opp=P1;Object.assign(R_,{ph:'intro',t:1500,time:60000});if(mode=='play'&&!train)say(['startmatch','round2','round3'][Math.min(R_.n,3)-1],1)}
function match(){BOT.iv=PVP?[0,0]:null;R_={n:1,w:[0,0]};$('end').classList.add('hide');moveList();round()}
function setMode(m){mode=m;paused=0;for(const [id,on] of [['pause',0],['vs',0],['end',0],['title',m=='title'],['sel',m=='select'],['cc',m=='edit'||m=='play'||m=='select'||m=='title']])$(id).classList.toggle('hide',!on);document.body.classList.toggle('play',m=='play');document.body.classList.toggle('demo',m=='title');document.body.classList.toggle('lab',m=='edit');if(window.stopSay)stopSay();if(m=='title')PVP=0;document.body.classList.toggle('pvp',!!PVP);document.body.classList.toggle('picking',m=='select');ULT=null;SFX=null;fit();
 for(const k in keys)keys[k]=0;if(m=='play')match();else{fx=[];clearGround();P1.reset(0,1);P1.style=myStyle;P1.set=out;P1.alt=0;moveList()}if(m=='title')demoStart();if(m=='edit')drawGym();scrollTo(0,0)}
function pause(v){if(mode!='play')return;paused=v;$('pause').classList.toggle('hide',!v);for(const k in keys)keys[k]=0}
function ai(b,p,dt){if(PVP)return;b.t2=(b.t2||0)-dt;if(train){b.mv=b.ss=b.blk=0;return}if(b.stun>0||b.auto.length)return;const d=Math.hypot(p.p.x-b.p.x,p.p.z-b.p.z),R=n=>Math.random()*n|0;
 if(b.atk){if(b.atk.done&&b.atk.q==null&&!b.atk.fin&&Math.random()<dt/220)attack(b,R(6));return}
 if(p.atk&&d<160&&!b.blk&&Math.random()<dt/420){b.blk=1;b.low=(FLAG[p.atk.n]||'')[0]=='l';b.mv=b.ss=0;b.t2=380;return}
 if(b.t2>0)return;b.blk=b.low=0;b.ss=0;b.t2=220+Math.random()*320;const r=Math.random();
 if(d>120){b.mv=1;b.run=d>240;if(r<.1)jump(b);else if(r<.18)b.ss=r<.14?1:-1}
 else{b.mv=0;if(p.blk&&d<100&&r<.3)attack(b,7);else if(r<.18)playString(b,SIG[b.style][R(3)][1]);else if(r<.3)attack(b,R(2),Math.random()<.6?1:-1);else if(r<.58)attack(b,b.meter>=50&&R(4)==0?6:[0,0,1,2,3,4,5][R(7)]);else if(r<.72){b.blk=1;b.t2=450}else if(r<.8)b.mv=-1;else if(r<.88)jump(b)}}
function bar(x,y,w,h,v,col,right){g.fillStyle=col;const l=w*Math.max(0,v)/100;g.fillRect(right?x+w-l:x,y,l,h)}
const FONT='Anton, Impact, sans-serif',FS=1.4;
function txt(t,x,y,size,col='#fff',al='center'){g.font=size*FS+'px '+FONT;g.textAlign=al;g.lineWidth=Math.max(3,size/4);g.strokeStyle='#000';g.lineJoin='miter';g.miterLimit=2;g.strokeText(t,x,y);g.fillStyle=col;g.fillText(t,x,y)}
// text that shrinks to fit a width
function fitTxt(t,x,y,size,max,col,al){g.font=size*FS+'px '+FONT;const w=g.measureText(t).width;txt(t,x,y,w>max?size*max/w:size,col,al)}
function slant(x,y,w,h,k,fill){g.fillStyle=fill;g.beginPath();g.moveTo(x+k,y);g.lineTo(x+w+k,y);g.lineTo(x+w-k,y+h);g.lineTo(x-k,y+h);g.closePath();g.fill()}
function hud(dt){const bw=W/2-92,blink=performance.now()/160&1;
 [P1,BOT].forEach((f,r)=>{const s=r?-1:1,k=-5*s,x=r?W/2+40:W/2-40-bw,low=f.hp<30&&f.hp>0;
  slant(x-4,13,bw+8,26,k,low&&blink?'#ff2d46':'#fff');slant(x-1,16,bw+2,20,k,'#000');slant(x,17,bw,18,k,'#3a1020');
  const draw=(v,col,y,h)=>{const l=bw*Math.max(0,v)/100;if(l>0)slant(r?x:x+bw-l,y,l,h,k*h/18,col)};
  draw(f.lag,'#ff2d46',17,18);draw(f.hp,low?'#ff8a00':'#ffd400',17,18);draw(f.hp,'#ffffff66',17,5);
  const tx=r?W-12:12,al=r?'right':'left';
  g.fillStyle='#000';g.fillRect(r?W-52:12,44,40,40);g.save();g.beginPath();g.rect(r?W-52:12,44,40,40);g.clip();g.drawImage(tint('head',f.alt?'hue-rotate(150deg)':'',f.set),r?W-56:8,40,48,48);g.restore();g.lineWidth=2;g.strokeStyle=r?'#ff2d46':'#27a8ff';g.strokeRect(r?W-52:12,44,40,40);
  fitTxt(f.name.toUpperCase(),r?W-60:60,58,12,bw-70,'#fff',al);txt(ST[f.style].n.toUpperCase(),r?W-60:60,74,8,'#9fd8ff',al);
  for(let w=0;w<2;w++){const cx=W/2+(r?1:-1)*(58+w*18);g.fillStyle='#000';g.fillRect(cx-7,43,14,14);g.fillStyle=R_.w[r]>w?'#ffd400':'#4a4a6a';g.fillRect(cx-4,46,8,8)}
  // power gauge
  const mw=Math.min(200,W/2-70),mx=r?W-12-mw:12,ready=f.meter>=50;g.fillStyle='#000';g.fillRect(mx-3,H-31,mw+6,18);
  for(let i=0;i<10;i++){const n=r?9-i:i;g.fillStyle=f.meter>=(n+1)*10?(ready?(blink?'#fff':'#27d8ff'):'#a45cff'):'#26263f';g.fillRect(mx+i*mw/10+1,H-28,mw/10-2,12)}
  txt(ready?'SIGNATURE (I)':'POWER',tx,H-38,9,ready?'#8ff0ff':'#fff',al);
  if(low&&blink)txt('RAGE!',tx,102,11,'#ff2d46',al);
  if(f.cn>1){txt(f.cn+' HITS',tx,168,22,'#ffd400',al);txt(f.cdmg+' DMG',tx,188,10,'#fff',al)}
  if(f.bt>0){f.bt-=dt;fitTxt(f.banner,tx,134,14,W/2-60,'#ff7a8a',al)}});
 g.fillStyle='#000';g.fillRect(W/2-28,8,56,38);g.lineWidth=3;g.strokeStyle='#fff';g.strokeRect(W/2-28,8,56,38);
 const sec=Math.ceil(R_.time/1000);txt(train?'∞':sec,W/2,36,train?22:18,!train&&sec<=10?'#ff2d46':'#ffd400');txt(train?'TRAINING':'ROUND '+R_.n,W/2,70,8);txt('WIND '+'>'.repeat(1+(WIND.g*3.99|0)),W/2,86,7,'#9fd8ff');
 if(train&&H>360){txt('COMBOS',12,214,9,'#8ff0ff','left');SIG[P1.style].forEach((c,i)=>txt([...c[1]].join(' ')+'  '+c[0].toUpperCase(),12,232+i*17,8,'#fff','left'));txt('P THROW  I ULT',12,285,8,'#9a9ac8','left')}
 for(const f of [P1,BOT])if(f.state&&f.hp>0)txt(f.state=='air'?'JUGGLE':f.state=='slam'?'SLAM':f.state=='crit'||f.state=='skid'?'CRITICAL':'DOWN',f.scr.x,f.scr.gy-((f.state=='down'||f.state=='skid'?80:200)+f.y)*f.scr.sc,9,f.state=='air'?'#8ff0ff':'#ff7a8a');
 txt('1P',P1.scr.x,P1.scr.gy+18,9,'#27a8ff');if(PVP)txt('2P',BOT.scr.x,BOT.scr.gy+18,9,'#ff2d46')}
function announce(big,small){const y=H*.44,size=Math.min(54,(W-60)/Math.max(5,big.length));g.fillStyle='#000c';g.fillRect(0,y-52,W,small?118:100);g.fillStyle='#ff2d46';g.fillRect(0,y-56,W,4);g.fillRect(0,y+(small?66:48),W,4);
 txt(big,W/2+4,y+size/2+2,size,'#ff2d46');txt(big,W/2,y+size/2-2,size,'#ffd400');if(small)fitTxt(small,W/2,y+52,11,W-40,'#fff','center')}
function logic(dt){
 if(R_.ph=='intro'){R_.t-=dt;if(R_.t<=0)R_.ph='fight';P1.iv=[0,0];P1.blk=0;if(PVP){BOT.iv=[0,0];BOT.blk=0}}
 else if(R_.ph=='fight'){const k=keys,ix=PVP?(k.d?1:0)-(k.a?1:0):(k.d||k.arrowright?1:0)-(k.a||k.arrowleft?1:0),iz=PVP?(k.s?1:0)-(k.w?1:0):(k.s||k.arrowdown?1:0)-(k.w||k.arrowup?1:0),l=Math.hypot(ix,iz)||1;
  P1.iv=[ix/l,iz/l];P1.run=runTap&&(ix||iz);P1.blk=!!k.shift&&!P1.y&&!P1.atk;P1.low=P1.blk&&iz>0;
  if(PVP){const qx=(k.arrowright?1:0)-(k.arrowleft?1:0),qz=(k.arrowdown?1:0)-(k.arrowup?1:0),q=Math.hypot(qx,qz)||1;BOT.iv=[qx/q,qz/q];BOT.run=runTap2&&(qx||qz);BOT.blk=!!k.shiftr&&!BOT.y&&!BOT.atk;BOT.low=BOT.blk&&qz>0}
  ai(BOT,P1,dt)
  if(train){for(const f of [P1,BOT]){if(f.stun<=0&&!f.opp.atk)f.hp=100;f.meter=100}}else R_.time-=dt;
  if(!train&&(P1.hp<=0||BOT.hp<=0||R_.time<=0)){const win=P1.hp>=BOT.hp?0:1;R_.w[win]++;R_.msg=R_.time<=0?'TIME UP':'K.O.';R_.ph='ko';R_.t=2200;R_.win=win;if(R_.msg=='K.O.'){say('downcomment',1);crowd(1)}}}
 else{P1.iv=[0,0];if(PVP){BOT.iv=[0,0];BOT.blk=0}P1.blk=BOT.mv=BOT.ss=0;R_.t-=dt;if(R_.ph=='ko'&&R_.t<=0){if(R_.w[R_.win]>1){R_.ph='end';$('end').classList.remove('hide')}else{R_.n++;round()}}}
 P1.step(dt,BOT);BOT.step(dt,P1);for(const f of [P1,BOT]){const floored=f.state=='down'||f.state=='skid';if(floored&&!f.wasDown)crowd();f.wasDown=floored}}

// ---------- title screen: a live CPU-vs-CPU fight behind the menu ----------
let demoT=0,demoCd=0,demoUlt=0,demoBox=0,demoBoxT=0,demoLast=0;
function demoStart(){PVP=0;train=0;const a=CAST[Math.random()*CAST.length|0];let b;do b=CAST[Math.random()*CAST.length|0];while(b===a);
 const sa=castSet(a),sb=castSet(b);Object.assign(P1,{style:a[1],set:sa,name:a[0],alt:0});Object.assign(BOT,{style:b[1],set:sb,name:b[0],alt:0});
 round();Object.assign(R_,{ph:'fight',t:0,time:45000,n:1,w:[0,0]});P1.iv=BOT.iv=null;P1.p.x=-170;BOT.p.x=170;demoCd=5000;demoUlt=0;demoT=0;demoLast=performance.now()}
function demoLogic(dt){P1.iv=BOT.iv=null;
 if(R_.ph=='fight'){ai(P1,BOT,dt);ai(BOT,P1,dt);R_.time-=dt;
  if(ULT&&!demoUlt){ULT.f.meter=0;demoCd=16000}demoUlt=!!ULT;if(demoCd>0){demoCd-=dt;for(const f of [P1,BOT])f.meter=Math.min(f.meter,49)}
  if(P1.hp<=0||BOT.hp<=0||R_.time<=0){R_.ph='ko';R_.t=2600}}
 else{P1.mv=BOT.mv=P1.ss=BOT.ss=0;P1.blk=BOT.blk=0;R_.t-=dt;if(R_.t<=0&&!ULT)demoStart()}
 P1.step(dt,BOT);BOT.step(dt,P1)}
// keep the fight in the free part of the screen: right of the menu on wide screens, above it on tall ones
function demoCam(now){if(now-demoBoxT>300){demoBoxT=now;const m=$('tmenu').getBoundingClientRect(),tall=innerWidth<innerHeight*1.05;demoBox=tall?[0,-(innerHeight-m.top)/innerHeight*H/2]:[m.right/innerWidth*W/2,0]}
 cam.ox=demoBox[0];cam.oy=demoBox[1]}
function demoHud(now){const blink=now/500&1;g.setTransform(st.width/W,0,0,st.height/H,0,0);
 if(R_.ph=='ko'){const w=P1.hp>BOT.hp?P1:BOT;txt('K.O.',W/2+(cam.ox||0),H*.34,40,'#ffd400')}
 txt('● LIVE  '+P1.name.toUpperCase()+' VS '+BOT.name.toUpperCase(),W-12,H-12,8,blink?'#fff':'#ffb0b8','right')}
let prev=performance.now();
function loop(now){if(now-prev<13){requestAnimationFrame(loop);return}const real=Math.min(33,now-prev);prev=now;if(!paused&&freeze<=0)FXT+=real;const dt=paused?0:real*(R_.ph=='ko'?.4:1);
 if(mode=='select')drawSelect(now,real);
 if((mode=='edit'||mode=='play'||mode=='title')&&!(mode=='title'&&document.body.classList.contains('remote'))){const demo=mode=='title',play=mode=='play'||demo;if(mode=='edit')labTick(now);
  if(freeze>0)freeze-=real;else if(dt){if(ULT){ultStep(dt);if(demo&&ULT){ULT.f.meter=0;demoCd=16000}if(!play&&ULT)ULT.f.p={x:0,z:0}}else if(demo)demoLogic(dt);else if(play)logic(dt);else{P1.step(dt,null);P1.p={x:0,z:0};P1.fv={x:1,z:0};if(P1.pv=='jump'&&!P1.y)jump(P1)}if(play)camUpdate(dt);if(demo)demoCam(now)}
  g.setTransform(st.width/W,0,0,st.height/H,0,0);g.filter='none';const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#0a0a1e');gr.addColorStop(1,'#4a1440');if(mode=='edit')g.clearRect(0,0,W,H);else{g.fillStyle=gr;g.fillRect(0,0,W,H)}
  g.save();const sk=shake>0?(Math.random()-.5)*shake:0;shake=Math.max(0,shake-real*.08);punch*=Math.pow(.99,real);g.translate(W/2+sk,H/2+sk*.6);g.scale(1+punch,1+punch);g.translate(-W/2,-H/2);
  let list;
  if(play){if(!draw3d(now))arena();for(const f of [P1,BOT]){const o=f.opp;f.scr={...proj(f.p.x,f.p.z),dir:o.p.x<f.p.x?-1:1}}list=[P1,BOT]}
  else{const L=labPos();P1.scr={x:L.x,gy:L.gy,sc:1.9,dir:1,d:0};list=[P1]}
  stepGround(paused?0:real*(R_.ph=='ko'&&play?.4:1));drawCracks();
  if(ULT)ultOverlay();
  scene(clones().concat(list));
  drawSpecial(paused?0:real);drawFx(paused?0:real);g.restore();speedLines(paused?0:real);
  if(play){atmosphere(now);windFx(now,paused?0:real)}
  if(flash>0){g.fillStyle=`rgba(255,255,255,${flash*.6})`;g.fillRect(0,0,W,H);flash-=real/140}
  if(demo)demoHud(now);
  if(mode=='play'){hud(paused?0:real);if(R_.ph=='intro')announce(R_.t>600?'ROUND '+R_.n:'FIGHT!');if(R_.ph=='ko')announce(R_.msg);
   if(R_.ph=='end')announce(PVP?(R_.win?'2P WINS':'1P WINS'):(R_.win?'YOU LOSE':'YOU WIN'),'ENTER: REMATCH   C: CHARACTER SELECT')}
  ultBanner()}
 requestAnimationFrame(loop)}
relabel();setStyle('brawler');
const keys={};
// 1 when the held direction points at the opponent, -1 when it points away
function heldDir(f=P1,c){const k=keys,r=c?k[c[0]]:k.d||k.arrowright,l=c?k[c[1]]:k.a||k.arrowleft,d=c?k[c[2]]:k.s||k.arrowdown,u=c?k[c[3]]:k.w||k.arrowup,ix=(r?1:0)-(l?1:0),iz=(d?1:0)-(u?1:0),n=Math.hypot(ix,iz);if(!n)return 0;const v=(ix*f.fv.x+iz*f.fv.z)/n;return v>.5?1:v<-.5?-1:0}
function selKey(k){const d={a:-1,arrowleft:-1,w:-1,arrowup:-1,d:1,arrowright:1,s:1,arrowdown:1}[k];
 if(d)step(d);else if(k=='enter'||k=='j'||k==' ')confirmPick();else if(k=='escape'||k=='k'||k=='backspace')backPick()}
function press(k){if(!$('hall').classList.contains('hide'))return;keys[k]=1;if(mode=='select'){selKey(k);return}if(mode=='vs'){if(k=='enter'||k=='j')startFight();return}
 if(mode!='play'){if(mode=='edit'&&k in KEY)attack(P1,KEY[k]);return}
 if(k=='escape'){pause(!paused);return}if(paused)return;if(R_.ph=='end'){if(k=='enter')match();if(k=='c')openSelect(train);return}
 if(R_.ph!='fight')return;
 if(PVP){const t=performance.now();if(k=='q'||k==' ')jump(P1);if(k=='enter')jump(BOT);
  if(/^[wasd]$/.test(k)){runTap=(k==lastK&&t-lastD<260)||(runTap&&t-lastD<150);lastD=t;lastK=k}
  if(k.startsWith('arrow')){runTap2=(k==lastK2&&t-lastD2<260)||(runTap2&&t-lastD2<150);lastD2=t;lastK2=k}
  if(K1.hasOwnProperty(k))attack(P1,K1[k],heldDir(P1,['d','a','s','w']));if(K2.hasOwnProperty(k))attack(BOT,K2[k],heldDir(BOT,['arrowright','arrowleft','arrowdown','arrowup']));return}
 if(k==' ')jump(P1);if(/^([wasd]|arrow.*)$/.test(k)){const t=performance.now();runTap=(k==lastK&&t-lastD<260)||(runTap&&t-lastD<150);lastD=t;lastK=k}if(k in KEY)attack(P1,KEY[k],heldDir())}
// keys by position, so Shift held for blocking doesn't turn , . / ; ' [ into other characters; the two Shifts are separate in 2P
const SYM={Comma:',',Period:'.',Slash:'/',Semicolon:';',Quote:"'",BracketLeft:'[',...Object.fromEntries([1,2,3,4,5,6,7,8].flatMap(n=>[['Digit'+n,''+n],['Numpad'+n,''+n]]))},nk=e=>e.key=='Shift'?(PVP&&e.code=='ShiftRight'?'shiftr':'shift'):SYM[e.code]||e.key.toLowerCase();
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT')return;const k=nk(e);if((mode=='play'||mode=='select'||mode=='vs')&&(k==' '||k=='enter'||k.startsWith('arrow')||(PVP&&mode=='play'&&(K1.hasOwnProperty(k)||K2.hasOwnProperty(k)))))e.preventDefault();if(!e.repeat||mode=='select')press(k)});
addEventListener('keyup',e=>keys[nk(e)]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
for(const [box,list] of [['padm',[[' ','Jump'],['w','▲'],['shift','Block'],['a','◀'],['s','▼'],['d','▶']]],['pada',[['j','J'],['k','K'],['l','L'],['u','U ↑'],['o','O ↓'],['i','ULT'],['h','H'],['p','THR']]]])for(const [k,t] of list){const b=mkb(box,t,null);b.onpointerdown=e=>{e.preventDefault();press(k)};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>keys[k]=0}
const full_=()=>{try{const p=document.documentElement.requestFullscreen();p&&p.catch(()=>{})}catch(e){}};
$('fs').onclick=full_;
$('goPlay').onclick=()=>{PVP=0;openSelect(0)};$('goCustom').onclick=()=>openHall();$('goTrain').onclick=()=>{PVP=0;openSelect(1)};$('go').onclick=()=>{PVP=0;openSelect(0,1)};$('back').onclick=$('quit').onclick=$('endMenu').onclick=()=>setMode('title');
$('selOk').onclick=confirmPick;$('selBack').onclick=backPick;$('pSel').onclick=$('endSel').onclick=()=>openSelect(train);$('rematch').onclick=()=>{match();document.activeElement.blur()};
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('roster').addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();e.currentTarget.scrollLeft+=e.deltaY}},{passive:false});
$('pbtn').onclick=()=>{pause(1);$('pbtn').blur()};$('resume').onclick=()=>{pause(0);document.activeElement.blur()};$('again').onclick=()=>{pause(0);match();document.activeElement.blur()};
$('gfx').onclick=$('gfx2').onclick=()=>{HQ=HQ?0:1;$('gfx').textContent=$('gfx2').textContent='Graphics: '+(HQ?'high':'low');fit();build()};
$('snd').onclick=()=>{mute=!mute;$('snd').textContent='Sound: '+(mute?'off':'on')};
async function initHeroes(){DB=await openDB();await readAll();
 // bring over the single fighter saved by the earlier version
 let old=null;try{old=JSON.parse(lsGet(SK))}catch(e){}
 if(old&&old.parts&&!lsGet('gb-moved')){const i=firstEmpty();if(i>=0){heroes[i]=old;await loadHero(i);await saveTo(i);lsSet('gb-moved',1)}}
 const want=+lsGet('gb-slot')||0,i=heroes[want]||firstEmpty()<0?want:heroes.findIndex(Boolean);await loadHero(i>=0&&i<SLOTS?i:0)}
setStage('lote');setMode('title');requestAnimationFrame(loop);window.__boot&&__boot('stage');initHeroes().then(()=>window.__boot&&__boot('heroes'));
