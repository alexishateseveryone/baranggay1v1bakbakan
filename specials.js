// Every special lives in this file: the engine that plays them, special 1 of each style, then specials 2 and 3.
// Load after effects.js. A fighter's choice is f.ult (0, 1 or 2).

// ================= the engine and special 1 =================
// ---------- signature moves: each style has its own choreography ----------
// beat: d time, p pose, g gap to opponent, s depth offset, y own height, oy opponent height,
// h hit weight (3 = finisher), j limb, big limb size, charge limb, blur afterimages, hide vanish
let ULT=null,LINES=0;const STOP=850;
const B=(d,p,o)=>({d,p,...o});
const wind=m=>SEQ[m][0][1],strikeOf=m=>[...SEQ[m]].reverse().find(a=>a[2]);
const HIT=(m,h,o={},a=80,b=50)=>[B(a,wind(m)),B(b,strikeOf(m)[1],{h,j:strikeOf(m)[2].replace('!',''),...o})];
const COCK={by:24,tr:-34,ts:.84,hx:-16,bx:-24,h1x:54,h1y:-112,h2x:-86,h2y:-96,h2r:30,f1x:-56,f2x:48},
 BLAST={by:10,bx:48,tr:32,ts:1.12,hx:24,h1x:-58,h1y:-96,h2x:148,h2y:-112,f1x:-62,f2x:66},
 DUCKL={by:42,tr:36,hx:18,hr:14,h1x:30,h1y:-100,h2x:44,h2y:-96,f1x:-48,f2x:40},
 DUCKR={by:28,tr:-18,hx:-22,hr:-16,h1x:-2,h1y:-118,h2x:24,h2y:-114,f1x:-34,f2x:50},
 HOOK1={by:22,bx:22,tr:28,hx:14,h1x:124,h1y:-118,h1r:20,h2x:16,h2y:-122,f1x:-34,f2x:46},
 HOOK2={by:22,bx:16,tr:-6,h1x:18,h1y:-122,h2x:122,h2y:-120,h2r:-20,f1x:-46,f2x:36},
 PALMS={by:22,bx:34,tr:20,hx:12,h1x:118,h1y:-86,h1r:-90,h2x:128,h2y:-132,h2r:-90,f1x:-60,f2x:56},
 GATHER={by:30,tr:-14,bx:-16,h1x:-62,h1y:-92,h2x:-40,h2y:-84,f1x:-56,f2x:50},
 LIFT={by:-6,tr:-6,h1x:-4,h1y:-196,h2x:40,h2y:-200,f1x:-40,f2x:36},
 SPIN=(fl,y)=>({fl,by:-8,tr:-22,h1x:-66,h1y:-122,h2x:30,h2y:-130,f1x:-18,f1y:-y,f2x:104,f2y:-92,f2r:-12}),
 FLY={by:-10,tr:62,hx:18,h1x:96,h1y:-110,h2x:110,h2y:-90,f1x:-80,f1y:-60,f2x:-60,f2y:-30};
const SIGNATURE={
 // Dempsey roll: figure-eight weave, hooks that speed up, one huge finishing punch
 boxer:()=>{const L=[B(220,DUCKL,{g:160,s:0})];for(let i=0;i<4;i++)L.push(B(170-i*14,i%2?DUCKR:DUCKL,{g:140-i*18,s:i%2?55:-55,blur:1}));
  for(let i=0;i<8;i++){const d=Math.max(55,125-i*11),side=i%2;L.push(B(d,side?DUCKR:DUCKL,{g:82,s:side?42:-42,blur:1}),B(50,side?HOOK2:HOOK1,{g:72,s:side?-14:14,h:1,j:side?'h2':'h1',blur:1}))}
  L.push(B(140,DUCKL,{g:90,s:0}),B(520,COCK,{g:112,charge:'h2'}),B(65,BLAST,{g:74,h:3,j:'h2',big:2.6}));return L},
 brawler:()=>[...HIT('tackle',2,{g:70,blur:1},200,110),...HIT('headbutt',2,{g:62},150,60),...HIT('bodyblow',2),B(180,COCK,{g:100}),B(110,Sm[0][1],{charge:'h2'}),B(110,{fl:-1,...COCK}),B(110,Sm[0][1],{charge:'h2'}),B(220,COCK,{g:96,charge:'h2'}),B(70,Sm[1][1],{g:66,h:3,j:'h2',big:2.8,down:1,crack:1})],
 karate:()=>[B(500,{by:22,h1x:-6,h1y:-86,h2x:30,h2y:-90,f1x:-50,f2x:46},{g:240}),B(130,wind('chop'),{g:200}),B(90,strikeOf('chop')[1],{g:80,h:1,j:'h2',blur:1}),...HIT('sidekick',2,{g:96},140,60),B(650,COCK,{g:96,charge:'h2'}),B(55,BLAST,{g:66,h:3,j:'h2',big:2.2})],
 muay:()=>{const L=[B(200,Kn[0][1],{g:60,blur:1})];for(let i=0;i<3;i++)L.push(B(150,Kn[0][1],{g:62,oy:0}),B(60,Kn[1][1],{g:52,h:2,j:'f2',oy:22}));L.push(B(200,{by:30,ts:.74,tr:16,...base},{g:70,oy:0}),B(300,{tr:-14,h1x:-30,h1y:-150,h2x:10,h2y:-214,f1x:-20,f1y:-50,f2x:40,f2y:-80},{y:230,g:90,charge:'h2'}),B(110,{tr:40,hx:18,h1x:-40,h1y:-90,h2x:70,h2y:-86,f1x:-40,f1y:-40,f2y:-20},{y:60,g:40,h:3,j:'h2',big:2.2,down:1,crack:1}),B(160,Ed[1][1],{y:0}));return L},
 capoeira:()=>{const L=[B(240,{by:30,tr:20,h1x:-40,h1y:-40,h2x:40,h2y:-110,f1x:-50,f2x:40},{g:140,s:-60,blur:1}),B(240,DUCKR,{g:130,s:60,blur:1})];[[96,50],[40,80],[-96,0],[-40,-80],[96,-30]].forEach(([g0,s0])=>L.push(B(150,SPIN(-1,20),{g:g0,s:s0,y:20,blur:1}),B(60,SPIN(1,24),{h:1,j:'f2',blur:1})));
  L.push(B(260,{by:44,tr:30,h1x:-30,h1y:-8,h2x:30,h2y:-12,f1x:-50,f2x:20},{g:110,s:0,y:0,charge:'f2'}),B(190,Fl[0][1],{charge:'f2'}),B(80,Fl[1][1],{g:70,y:40,h:3,j:'f2',big:2.4,vy:1100}),B(200,SPIN(-1,20),{y:90}));return L},
 drunken:()=>[B(300,{tr:-34,hr:-30,h1x:-60,h1y:-60,h2x:40,h2y:-170,...base},{g:150,s:-40}),B(260,{tr:30,hr:30,h1x:30,h1y:-50,h2x:60,h2y:-40,...base},{g:110,s:40,blur:1}),...HIT('headbutt',2,{g:60,s:0},130,60),B(320,MOVE.ko(),{g:90}),...HIT('uppercut',2,{g:58,oy:60},180,60),...HIT('backfist',2,{g:60,oy:10},160,60),B(600,{by:20,tr:-44,hx:-26,hr:-40,h1x:-80,h1y:-90,h2x:-60,h2y:-80,...base},{g:150,oy:0,charge:'h'}),B(130,{bx:30,tr:70,hx:60,hr:40,h1x:-70,h1y:-90,h2x:-50,h2y:-90,f1x:-70,f1y:-40,f2x:-40,f2y:-20},{g:52,y:30,h:3,j:'h',big:2,blur:1})],
 cocky:()=>[B(420,{fl:-1,tr:-12,h1x:-20,h1y:-170,h2x:50,h2y:-180,...base},{g:150}),B(300,{fl:1,tr:10,h1x:-60,h1y:-90,h2x:70,h2y:-150,h2r:-90,f1x:-50,f2x:20,f2y:-50}),...HIT('slash',1,{g:76,blur:1}),...HIT('backfist',1),...HIT('uppercut',2,{oy:170},150,70),B(220,{ts:.8,by:30,...base}),B(240,{tr:-20,h1x:-40,h1y:-120,h2x:-4,h2y:-210,f1y:-50,f2y:-60},{y:230,g:60,oy:170,charge:'h2'}),B(90,{tr:34,h1x:-40,h1y:-130,h2x:90,h2y:-70,h2r:60,f1y:-30,f2y:-20},{y:140,h:3,j:'h2',big:2.5,down:1,crack:1}),B(380,{tr:-14,hr:-18,h1x:-40,h1y:-70,h2x:56,h2y:-160,...base},{y:0,g:90})],
 taekwondo:()=>[B(180,{tr:-8,by:-6,h1x:-20,h1y:-90,h2x:40,h2y:-100,f1y:-14,f2y:-10},{g:150}),...HIT('sidekick',2,{g:100,blur:1},160,60),...HIT('roundhouse',2,{g:90}),...HIT('axe',2,{g:88},120,60),B(260,{by:36,ts:.76,tr:20,...base},{g:120,charge:'f2'}),B(130,SPIN(-1,30),{y:80,g:100,charge:'f2',blur:1}),B(110,SPIN(1,40),{y:130,g:92,blur:1}),B(110,SPIN(-1,50),{y:150,g:88,blur:1}),B(80,SPIN(1,50),{y:96,g:84,h:3,j:'f2',big:2.6,blur:1}),B(240,SPIN(1,10),{y:0})],
 kungfu:()=>[B(360,{by:26,h1x:-60,h1y:-170,h2x:80,h2y:-110,h2r:-80,f1x:-60,f2x:52},{g:140,s:-40}),B(300,{fl:-1,by:26,h1x:-50,h1y:-100,h2x:60,h2y:-180,f1x:-56,f2x:56},{s:40,blur:1}),...HIT('chop',1,{g:78,s:0,blur:1}),...HIT('palm',2),...HIT('sidekick',2,{g:94}),B(700,GATHER,{g:150,charge:'h2'}),B(80,PALMS,{g:76,h:3,j:'h2',big:2.7,wave:1,blur:1})],
 arnis:()=>{const L=[B(240,{by:16,h1x:20,h1y:-190,h1r:-90,h2x:50,h2y:-190,h2r:-90,...base},{g:130})];const X=[[Sl[2][1],'h2'],[Bf[1][1],'h1'],[Ab[1][1],'h2'],[Cr[1][1],'h1']];for(let i=0;i<10;i++){const [p,j]=X[i%4];L.push(B(Math.max(45,100-i*7),i%2?Sl[0][1]:Ab[0][1],{g:84,s:i%2?22:-22}),B(45,p,{g:74,h:1,j,blur:1}))}
  L.push(B(200,GATHER,{g:130,s:0}),B(480,Sm[0][1],{g:120,charge:'h2'}),B(70,Sm[1][1],{g:70,h:3,j:'h2',big:2,down:1,crack:1,blur:1}));return L},
 wrestler:()=>[B(220,Th[0][1],{g:56,blur:1}),B(120,Th[1][1],{g:46,h:2,j:'h2'}),B(360,{by:30,ts:.8,tr:16,h1x:70,h1y:-90,h2x:84,h2y:-86,...base},{g:36}),B(260,LIFT,{g:18,oy:150}),B(400,{...LIFT,tr:-16},{charge:'h2'}),B(320,LIFT,{y:220,oy:370,blur:1}),B(120,{by:36,tr:44,hx:18,h1x:80,h1y:-60,h2x:96,h2y:-54,...base},{y:0,oy:10,g:44,h:3,j:'h2',down:1,crack:2,blur:1})],
 sumo:()=>[B(260,{by:20,tr:-14,f1x:-50,f2x:56,f2y:-150,h1x:-60,h1y:-90,h2x:60,h2y:-90},{g:170}),B(100,Sp[1][1],{crack:1,h:1,j:'f2'}),B(260,{by:20,tr:14,f2x:50,f1x:-56,f1y:-150,h1x:-60,h1y:-90,h2x:60,h2y:-90}),B(100,{by:34,h1x:-40,h1y:-70,h2x:50,h2y:-70,f1x:-58,f2x:56},{crack:1,h:1,j:'f1'}),B(200,{by:30,tr:34,h1x:-20,h1y:-60,h2x:50,h2y:-60,...base}),...HIT('tackle',2,{g:66,blur:1},150,120),B(130,Pm[1][1],{g:76,h:1,j:'h2'}),B(560,GATHER,{g:110,charge:'h2'}),B(80,PALMS,{g:70,h:3,j:'h2',big:3,blur:1})],
 ninja:()=>{const L=[B(300,{by:34,tr:26,h1x:20,h1y:-110,h2x:36,h2y:-110,h2r:-90,f1x:-50,f2x:40},{g:150}),B(140,Sl[0][1],{hide:1})];[[80,-30,0],[-80,30,0],[70,40,0],[-70,-40,0],[30,0,130],[-80,0,40]].forEach(([g0,s0,y],i)=>L.push(B(90,Sl[0][1],{g:g0,s:s0,y,hide:1}),B(60,i%2?Cl[1][1]:Sl[2][1],{h:1,j:'h2',blur:1})));
  L.push(B(160,Sl[0][1],{hide:1,g:40,s:0,y:260,oy:0}),B(420,Sm[0][1],{charge:'h2'}),B(80,Sm[1][1],{y:20,g:56,h:3,j:'h2',big:2.2,down:1,crack:1,blur:1}));return L},
 kickbox:()=>[...HIT('jab',1,{g:100}),...HIT('cross',1,{g:90}),...HIT('sweep',2,{g:96},130,60),...HIT('bodyblow',2,{g:74}),...HIT('sweep',2,{g:96},130,60),...HIT('knee',2,{g:56},150,60),B(180,{by:10,h1x:20,h1y:-136,h2x:48,h2y:-132,...base},{g:140}),B(480,{by:26,tr:14,fl:-1,h1x:10,h1y:-120,h2x:40,h2y:-120,f1x:-40,f2x:-30,f2y:-20},{charge:'f2'}),B(70,{fl:1,by:-12,tr:-38,hx:-16,h1x:-80,h1y:-110,h2x:-30,h2y:-90,f1x:-20,f2x:118,f2y:-170,f2r:-50},{g:80,h:3,j:'f2',big:2.5,blur:1})],
 wingchun:()=>{const L=[B(260,{by:14,h1x:40,h1y:-112,h2x:70,h2y:-120,h2r:-60,f1x:-28,f2x:22},{g:130})];for(let i=0;i<14;i++){const j=i%2?'h1':'h2';L.push(B(Math.max(34,70-i*4),j=='h2'?HOOK2:HOOK1,{g:92-i*1.5,h:1,j,blur:i>6?1:0}))}
  L.push(B(750,{by:20,tr:-2,h1x:-10,h1y:-100,h2x:88,h2y:-114,h2r:-30,f1x:-32,f2x:28},{g:96,charge:'h2'}),B(45,{by:18,bx:24,tr:14,hx:10,h1x:-40,h1y:-100,h2x:122,h2y:-114,f1x:-38,f2x:44},{g:68,h:3,j:'h2',big:2.2,wave:1}));return L},
 lucha:()=>[B(280,{fl:-1,tr:24,h1x:-30,h1y:-110,h2x:50,h2y:-110,...base},{g:260,blur:1}),B(220,Cl[0][1],{g:200}),B(150,Cl[1][1],{g:70,h:2,j:'h2',blur:1}),B(260,MOVE.run({c:0}),{g:-150,blur:1}),...HIT('dropkick',2,{g:90,y:30},200,110),B(220,{by:30,ts:.76,...base},{y:0,g:190}),B(320,{tr:-10,h1x:-70,h1y:-200,h2x:70,h2y:-200,f1x:-30,f1y:-20,f2x:30,f2y:-20},{y:280,g:130,charge:'h2'}),B(220,FLY,{y:34,g:26,h:3,j:'h2',big:1.8,down:1,crack:2,blur:1})]};
// name, theme color, finisher effect
const SPECIAL={brawler:['Jeepney Crash','#ffcf3a'],boxer:['Dempsey Roll','#ff3b30'],karate:['Great Wave Chop','#39c6ff'],muay:['Burning Elbow','#ff7a18'],capoeira:['Samba Cyclone','#3ddc84'],drunken:['Fireworks Headbutt','#ff5fd2'],cocky:['Final Encore','#d58bff'],taekwondo:['Thunder 540','#7fe3ff'],kungfu:['Golden Dragon Palm','#ffd23f'],arnis:['Sinawali Cross','#ffb347'],wrestler:['Volcano Bomb','#ff4a1c'],sumo:['Heaven Palm','#ffe9b0'],ninja:['Blood Moon Cut','#ff2d55'],kickbox:['Comet Kick','#ffa62b'],wingchun:['Glass Breaker Inch','#bff4ff'],lucha:['Fiesta Plancha','#ffd400']};
function beginUlt(f){const o=f.opp,beats=SIGNATURE[f.style]();beats.push(B(760,beats[beats.length-1].p,{}));SFX=null;PROJ=null;
 let sum=0;for(const b of beats)if(b.h&&b.h<3)sum+=b.h;
 f.y=f.vy=f.sq=f.vx=0;f.state='';f.auto=[];
 ULT={f,t:0,i:0,bt:0,beats,sum,dir:f.scr.dir,hist:[],stance:full(ST[f.style].idle(0)),from:full(ST[f.style].idle(0)),v:{g:200,s:0,y:0,oy:0}};
 if(o){const dir=o.p.x<f.p.x?-1:1,r=Math.hypot(o.p.x,o.p.z);if(r>220){o.p.x*=220/r;o.p.z*=220/r}
  Object.assign(ULT,{dir,v:{g:Math.max(70,Math.min(280,Math.abs(o.p.x-f.p.x))),s:f.p.z-o.p.z,y:0,oy:o.y}});f.fv={x:dir,z:0};o.fv={x:-dir,z:0};
  Object.assign(o,{atk:null,auto:[],state:'',cc:null,dizzy:0,stun:0,vx:0,vy:0,sq:0,mv:0,ss:0,run:0,cn:0,cdmg:0});f.cn=f.cdmg=0;ULT.cpu=!train&&!PVP&&(o.bot||WATCH||mode=='title');if(ULT.cpu)o.blk=Math.random()<.2?1:0}
 ULT.v0={...ULT.v};beep(300,.7,'sawtooth');say('specialcomment',1)}
function endUlt(){const f=ULT.f;ULT=null;f.atk=null;f.big=null;f.alpha=0;f.state='';f.air=0;if(f.y>0){f.y=Math.max(1,f.y);f.vy=-100}}
function ultStrike(b){const U=ULT,f=U.f,o=f.opp,fin=b.h==3,S=f.scr,P0=resolve(full(b.p)),jx=P0[b.j+'x'],jy=P0[b.j+'y']-U.v.y;
 let x=S.x+S.dir*jx*S.sc,y=S.gy+jy*S.sc;if(o){x=o.scr.x-S.dir*14*o.scr.sc;y=o.scr.gy-(80+o.y)*o.scr.sc}
 if(o&&o.blk&&!U.landed){burst(x,y,'#5ef2ff',1,'BLOCK',S.dir>0?0:Math.PI,o.scr.gy,o.scr.sc);o.hp=Math.max(1,o.hp-4);o.vx=-320;freeze=120;shake=14;sfx('block')||beep(700,.2);PROJ=null;endUlt();return}
 U.landed=1;
 if(o){const mult=.85+ST[f.style].pow*.05,d=fin?22*mult:14*mult*b.h/U.sum;f.cn++;f.cdmg=Math.round((U.total=(U.total||0)+d));o.hp=Math.max(fin?0:1,o.hp-d);o.hurt=fin?220:90}
 if(!fin){burst(x,y,'#ffd23f',0,'',(S.dir>0?0:Math.PI)+(Math.random()-.5)*1.4,o?o.scr.gy:S.gy,o?o.scr.sc:S.sc);shake=b.h>1?14:7;freeze=b.h>1?70:22;sfx(b.h>1?'heavyhit':'hit')||beep(b.h>1?150:230+(f.cn%6)*30,.09);return}
 U.done=1;const sc=o?o.scr:S,own=!!FX2[f.style]?.[f.ult|0];SFX={own,style:f.style,t:0,x,y,gy:o?o.scr.gy:S.gy,u:Math.max(.7,Math.min(1.5,sc.sc)),d:S.dir};if(!own&&!REAL.includes(f.style)){burst(x,y,SPECIAL[f.style][1],1,ST[f.style].sp.toUpperCase()+'!');burst(x,y,'#ffd23f',1,'');fx.push({t:'ring',x,y,r:330,col:'#fff',l:1,life:520});}
 if(b.wave&&!own)for(let i=1;i<4;i++)fx.push({t:'ring',x:x+S.dir*i*60,y,r:70+i*45,col:'#ffe29a',l:1,life:380+i*90});
 shake=46;freeze=430;flash=1;punch=.22;LINES=520;sfx('crit');sfx('special')||(beep(60,.8,'sawtooth'),setTimeout(()=>beep(110,.4,'square'),90));
 if(o){o.heavy=1;o.stun=700;o.state=b.down?'slam':'air';o.vy=b.down?(o.y>30?-1700:420):(b.vy||680);o.y=Math.max(2,o.y);o.air=0;o.vx=b.down?-120:-720}}
function ultStep(dt){const U=ULT,f=U.f,o=f.opp,s=dt/1000;U.t+=dt;f.c+=s;if(PROJ&&PROJ.U===U)PROJ.t+=dt;
 aura(f,U.t<STOP?3:Math.random()<.5?1:0);
 if(U.t<STOP){spring(f,resolve(U.stance),s);if(o){if(!U.cpu&&(o==P1||(PVP&&o==BOT))){const held=ONL.on?!!(o===ONL.me()?keys.shift:ONL.rk.shift):!!(o==P1?keys.shift:keys.shiftr);if(!held)U.ready=1;else if(U.ready)U.guard=1;o.blk=U.guard?1:0}spring(o,resolve(o.pose()),s)}
  if(o){f.p.x+=(o.p.x-U.dir*U.v.g-f.p.x)*Math.min(1,dt/120);f.p.z+=(o.p.z-f.p.z)*Math.min(1,dt/120);U.v.s=U.v0.s=f.p.z-o.p.z}return}
 const b=U.beats[U.i];U.bt+=dt;const u=Math.min(1,U.bt/b.d),e=ease(u),pose=full(b.p),now={};KEYS.forEach(k=>now[k]=U.from[k]+(pose[k]-U.from[k])*e);if(b.pc)now.by+=Math.sin(U.bt/38)*u*3;if(b.pc||b.proj)projBeat(U,b,u);
 for(const k of ['g','s','y','oy'])U.v[k]=U.v0[k]+((b[k]??U.v0[k])-U.v0[k])*e;
 U.blur=b.blur;f.y=U.v.y;f.alpha=b.hide?.07:0;f.big=b.big?{j:b.j,k:b.big}:null;
 if(b.d>200&&!b.charge&&U.i==U.beats.length-1)f.big=null;
 if(o){f.p={x:o.p.x-U.dir*U.v.g,z:o.p.z+U.v.s};
  if(!U.done){o.y=U.v.oy;o.state=o.y>8?'air':'';o.vy=o.y>8?650:0;o.stun=U.landed&&!o.blk?120:0;o.hurt-=dt;o.c+=s;spring(o,resolve(o.pose()),s)}
  else{if(o==P1||(PVP&&o==BOT)){o.iv=[0,0];o.blk=0}o.mv=o.ss=0;o.step(dt,f)}}
 spring(f,resolve(now),s);
 if(b.charge){const S=f.scr,P0=resolve(now),x=S.x+S.dir*P0[b.charge+'x']*S.sc,y=S.gy+(P0[b.charge+'y']-f.y)*S.sc;f.big={j:b.charge,k:1+u*.9};for(let i=0;i<3;i++){const a=Math.random()*7,r=50+Math.random()*70;fx.push({t:'s',x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,vx:-Math.cos(a)*r*4,vy:-Math.sin(a)*r*4,col:pickC([SPECIAL[f.style][1],SPECIAL[f.style][1],'#fff']),l:1,life:230})}}
 U.hist.push({X:{...f.X},p:{x:f.p.x+OFF.x,z:f.p.z+OFF.z},y:f.y});if(U.hist.length>20)U.hist.shift();
 if(u<1)return;
 if(b.crack&&mode=='play'){smashGround((o||f).p.x,(o||f).p.z,b.crack>1?1.15:.75);shake=Math.max(shake,22)}
 if(b.h){ultStrike(b);if(ULT!==U)return}
 U.from=now;U.v0={...U.v};U.bt=0;if(++U.i>=U.beats.length)endUlt()}
// short afterimages on the fast beats only
function clones(){const U=ULT;if(!U||!U.blur)return[];const f=U.f,o=f.opp;
 return[3,2,1].map(i=>{const h=U.hist[Math.max(0,U.hist.length-1-i*3)];if(!h)return null;const q=Object.create(f);Object.assign(q,{p:h.p,X:h.X,y:h.y,state:'',big:null,ghost:.5-i*.12,trail:{h1:[],h2:[],f1:[],f2:[]},scr:o?{...proj(h.p.x,h.p.z),dir:f.scr.dir}:{x:W/2-i*30,gy:GY,sc:1.9,dir:1,d:0}});return q}).filter(Boolean)}
// ---------- special 1: Qigong, Solar Fist, Storm Fist, Ember Kenpo, Void Step ----------
{
// ============================================================
// 3. signature choreography (the energy finishers)
// ============================================================
const QSTANCE={by:26,tr:-6,h1x:-20,h1y:-96,h2x:40,h2y:-100,f1x:-52,f2x:48},
 JUMPBACK={by:-14,tr:-24,hx:-8,hr:-12,h1x:-44,h1y:-120,h2x:34,h2y:-126,f1x:-24,f1y:-54,f2x:44,f2y:-42},
 QCHARGE={by:34,tr:-18,bx:-22,hx:-8,h1x:-66,h1y:-100,h1r:-60,h2x:-44,h2y:-96,h2r:-60,f1x:-60,f2x:54},
 QPUSH={by:20,bx:46,tr:24,ts:1.1,hx:18,h1x:96,h1y:-128,h1r:-90,h2x:112,h2y:-132,h2r:-90,f1x:-66,f2x:62},
 SUNUP={by:-6,tr:-10,ts:1.08,h1x:-6,h1y:-200,h1r:-90,h2x:34,h2y:-206,h2r:-90,f1x:-44,f2x:40},
 SUNTHRUST={by:22,bx:36,tr:30,ts:.9,hx:18,h1x:-60,h1y:-120,h1r:-40,h2x:108,h2y:-140,h2r:-40,f1x:-64,f2x:60},
 SKYCALL={by:4,tr:-14,hx:-6,h1x:26,h1y:-112,h2x:12,h2y:-236,h2r:-90,f1x:-40,f2x:34},
 SKYDROP={by:24,bx:30,tr:36,hx:16,h1x:20,h1y:-110,h2x:118,h2y:-132,h2r:-70,f1x:-50,f2x:52},
 VOIDOPEN={by:14,tr:-6,h1x:70,h1y:-134,h1r:-90,h2x:84,h2y:-150,h2r:-90,f1x:-52,f2x:46},
 VOIDPUSH={by:20,bx:30,tr:22,hx:14,h1x:90,h1y:-128,h1r:-90,h2x:108,h2y:-130,h2r:-90,f1x:-60,f2x:56};
// every energy finisher follows the same choreography: hit, leap back to range, gather energy in the hands (pc), release it (proj) and it flies across the stage to land (h:3)
Object.assign(SIGNATURE,{
 // palm strikes, back-flip to range, cup both hands at the hip while a blue sphere grows, then push out a beam
 qigong:()=>[B(380,QSTANCE,{g:200}),...HIT('palm',1,{g:90,blur:1},110,50),...HIT('chop',1,{g:88}),...HIT('dpalm',2,{g:84}),
  B(150,JUMPBACK,{y:90,g:150,blur:1}),B(210,JUMPBACK,{y:80,g:300,blur:1}),B(170,QCHARGE,{y:0,g:300}),
  B(1000,QCHARGE,{g:300,pc:1}),B(340,QPUSH,{g:300,proj:1,h:3,j:'h2'})],
 // raises a sun overhead and throws it like a spear
 solar:()=>[B(380,SUNUP,{g:200}),...HIT('jab',1,{g:90,blur:1}),...HIT('cross',1),...HIT('roundhouse',2,{g:92}),
  B(150,JUMPBACK,{y:90,g:150,blur:1}),B(210,JUMPBACK,{y:80,g:300,blur:1}),B(150,{by:8,tr:-6,...base},{y:0,g:300}),
  B(900,SUNUP,{g:300,pc:1}),B(240,SUNTHRUST,{g:300,proj:1,h:3,j:'h2'})],
 // vanishes to long range, calls static into a raised hand, and a bolt crosses the stage
 storm:()=>[B(300,{by:24,tr:-10,h1x:30,h1y:-120,h2x:46,h2y:-120,...base},{g:150}),...HIT('jab',1,{g:80,blur:1}),...HIT('chop',1),...HIT('sidekick',2,{g:94}),...HIT('hurricane',2,{g:90},140,60),
  B(90,{by:14,tr:-6,...base},{hide:1,g:300}),B(900,SKYCALL,{g:300,pc:1}),B(260,SKYDROP,{g:300,proj:1,h:3,j:'h2',down:1,crack:2})],
 // gathers fire in the back hand, then throws a flying fireball
 ember:()=>[B(300,COCK,{g:170}),...HIT('cross',1,{g:90,blur:1}),...HIT('axe',2,{g:88},120,60),...HIT('elbow',2,{g:70}),
  B(150,JUMPBACK,{y:70,g:200,blur:1}),B(200,JUMPBACK,{y:60,g:240,blur:1}),B(160,COCK,{y:0,g:240}),
  B(700,COCK,{g:240,pc:1}),B(320,BLAST,{g:240,proj:1,h:3,j:'h2'})],
 // blinks around the target, opens both hands, and throws a dark sphere that collapses on the target
 void:()=>{const L=[B(320,{by:28,tr:10,h1x:-40,h1y:-130,h2x:30,h2y:-70,...base},{g:170}),B(130,Sl[0][1],{hide:1,g:70,s:-60})];
  [[80,-30],[-80,30],[60,50],[-70,-40]].forEach(([g0,s0],i)=>L.push(B(90,Sl[0][1],{g:g0,s:s0,hide:1}),B(60,i%2?Pm[1][1]:Sl[2][1],{h:1,j:'h2',blur:1})));
  L.push(B(120,Sl[0][1],{hide:1,g:300,s:0}),B(800,VOIDOPEN,{g:300,pc:1}),B(560,VOIDPUSH,{g:300,proj:1,hold:460}),B(460,VOIDPUSH,{g:300,h:3,j:'h2',down:1,crack:2}));return L}});

// theme colour, used for the aura, impact burst and floor light
Object.assign(SPECIAL,{qigong:['Azure Wave Cannon','#39a8ff'],solar:['Sunspear Beam','#ffd23f'],storm:['Skybreaker Bolt','#b9a8ff'],ember:['Phoenix Cannon','#ff6a1e'],void:['Eclipse Collapse','#a45cff']});

}
// ---------- special 1: Samurai, Jiu-Jitsu, Jujutsu, Streetball ----------
{
// finishers: h is hit weight (3 = final blow), g is distance to the target
const P=(m,i)=>ANIM[m][i][1],low={by:36,tr:30,ts:.82,h1x:40,h1y:-70,h2x:60,h2y:-64,f1x:-52,f2x:44},
 over={by:-6,tr:-30,h1x:-10,h1y:-190,h2x:20,h2y:-205,f1x:-36,f2x:30},hang={by:-20,tr:-26,h1x:-60,h1y:-130,h2x:-30,h2y:-226,f1x:-40,f1y:-50,f2x:30,f2y:-30},
 sheath={by:18,tr:6,hr:12,h1x:-20,h1y:-90,h2x:0,h2y:-88,h2r:168,f1x:-34,f2x:30};
Object.assign(SIGNATURE,{
 // breathe, draw, five passing cuts from every side, turn away and sheathe, then the last cut lands
 samurai:()=>{const L=[B(420,P('iai',0),{g:180}),B(380,P('iai',1),{g:180,charge:'h2'}),...HIT('iai',2,{g:76,blur:1},40,60)];
  [[90,-40,0],[-90,40,0],[70,55,0],[-70,-55,0],[20,0,120]].forEach(([g,s,y],i)=>L.push(B(70,P('iai',1),{g,s,y,hide:1}),B(60,i%2?P('kiriage',2):P('iai',2),{h:1,j:'h2',blur:1})));
  L.push(B(120,P('iai',1),{g:110,s:0,y:0,hide:1}),B(520,sheath,{g:110,pc:1}),B(90,P('iai',3),{g:60,h:3,j:'h2',big:1.4,crack:1}));return L},
 // shoot in, reap the leg, knee, hoist overhead, leap and drive the target into the floor
 jiujitsu:()=>[B(320,low,{g:200}),...HIT('tackle',2,{g:64,blur:1},160,100),...HIT('reap',1,{g:70},130,60),...HIT('knee',1,{g:60}),...HIT('knee',1,{g:60}),...HIT('seoi',2,{g:54},220,90),
  B(240,P('seoi',1),{g:52}),B(200,low,{g:52}),B(260,over,{y:110,g:40,blur:1}),B(380,over,{y:250,g:36}),B(110,P('seoi',3),{y:0,g:56,h:3,j:'h2',big:1.6,down:1,crack:2})],
 jujutsu:()=>[B(340,P('sparkfist',0),{g:190}),...HIT('jab',1,{g:80,blur:1}),...HIT('cross',1),...HIT('knee',1,{g:66}),...HIT('backfist',1),...HIT('echofist',2,{g:88},110,45),...HIT('uppercut',2,{g:70}),...HIT('roundhouse',2,{g:96},120,60),
  B(200,{by:-14,tr:-24,hx:-8,h1x:-44,h1y:-120,h2x:34,h2y:-126,f1x:-24,f1y:-54,f2x:44,f2y:-42},{y:60,g:230,blur:1}),B(260,P('sparkfist',0),{y:0,g:230}),B(700,P('sparkfist',1),{g:230,pc:1,charge:'h2'}),B(70,P('sparkfist',2),{g:72,h:3,j:'h2',big:3,crack:2,blur:1}),B(300,P('sparkfist',3),{g:80})],
 // ankle breakers, behind-the-back, chest pass, spin, then a flying dunk
 streetball:()=>[B(300,P('crossover',0),{g:180}),B(130,P('crossover',1),{g:120,s:-60,blur:1}),...HIT('crossover',1,{g:90,s:55,blur:1}),B(130,P('crossover',1),{g:110,s:60,blur:1}),...HIT('crossover',1,{g:90,s:-55,blur:1}),...HIT('chestpass',2,{g:120,s:0}),...HIT('hurricane',2,{g:88},140,60),
  B(260,P('dunk',0),{g:180}),B(220,P('dunk',1),{y:170,g:150,blur:1}),B(420,hang,{y:280,g:90,charge:'h2'}),B(100,P('dunk',3),{y:50,g:60,h:3,j:'h2',big:2.4,down:1,crack:2})]});
Object.assign(SPECIAL,{samurai:['Thousand Petal Iai','#ff9ab8'],jiujitsu:['Seven Point Slam','#4fd1a5'],jujutsu:['Black Spark','#ff2440'],streetball:['Above the Rim','#ff8a1f']});
}
for(const k in SPECIAL)ST[k].sp=SPECIAL[k][0];

// ================= specials 2 and 3 =================
(()=>{
// ---------- choreography kit (beats use B, HIT, wind, strikeOf from the engine above) ----------
const A=(m,i)=>ANIM[m][i][1];
const limb=m=>strikeOf(m)[2].replace('!','');
const MV=(m,h,o={},k=1)=>ANIM[m].map(([d,p,j])=>B(d*k,p,{...o,...(j&&h?{h,j:j.replace('!',''),blur:1}:{})}));
const P_=(d,p,g,o={})=>B(d,p,{g,...o});
const END=(p,j,o={},d=70)=>B(d,p,{h:3,j,big:2.6,blur:1,s:0,...o});
const JUMP={by:-14,tr:-20,h1x:-44,h1y:-120,h2x:34,h2y:-126,f1x:-24,f1y:-54,f2x:44,f2y:-42},
 LOW={by:40,ts:.78,tr:30,h1x:30,h1y:-70,h2x:56,h2y:-64,f1x:-52,f2x:44},
 BOW={by:14,tr:34,hr:18,h1x:30,h1y:-110,h2x:44,h2y:-112,f1x:-20,f2x:18},
 CROSS={by:12,tr:-8,hr:-12,h1x:52,h1y:-128,h1r:-60,h2x:10,h2y:-132,h2r:-120,f1x:-44,f2x:40},
 WIDE={by:26,tr:-4,h1x:-72,h1y:-130,h2x:84,h2y:-134,f1x:-60,f2x:56},
 SKY={by:-20,tr:-18,ts:1.22,hr:-24,h1x:56,h1y:-236,h1r:-90,h2x:-10,h2y:-90,f1x:-20,f1y:-18,f2x:28,f2y:-52},
 SLOUCH={by:30,tr:14,hr:18,h1x:8,h1y:-60,h2x:26,h2y:-54,f1x:-30,f2x:26};
// ---- rhythm tools: the difference between a combo and a spam loop is where it stops ----
const HOLD=(d,p,g,o={})=>B(d,p,{g,s:0,...o});                       // stillness: the breath before a hit
const HT=(m,h=1,o={},a=80,b=50)=>HIT(m,h,{blur:1,s:0,...o},a,b);    // one strike, closing the distance as it lands
const BLINK=(g0,s0=0,y0=0,o={})=>B(70,CROSS,{g:g0,s:s0,y:y0,hide:1,...o});   // vanish, reappear somewhere else
const CUT=(m,g0,s0=0,y0=0,h=1,o={})=>[B(70,wind(m),{g:g0,s:s0,y:y0,hide:1,...o}),B(52,strikeOf(m)[1],{h,j:limb(m),blur:1,...o})];  // blink in and strike
const SPN=(n,g0,y0=0,gap=96)=>Array.from({length:n},(_,i)=>[B(118-i*10,SPIN(i%2?1:-1,22),{g:gap-i*8,y:y0,s:i%2?32:-32,blur:1}),B(54,SPIN(i%2?-1:1,30),{g:gap-i*8-10,y:y0,h:1,j:'f2',blur:1})]).flat();
const LAUNCH=(m='uppercut',h=2,o={})=>[...HT(m,h,{g:56,oy:170,...o},120,60),B(150,JUMP,{y:150,g:78,oy:170})];
const CHASE=(list,y=150)=>list.split(' ').flatMap(m=>HT(m,1,{g:66,y,oy:y+22},80,50));
const GRAB=(y=240)=>[...HT('tackle',2,{g:52},160,90),B(240,LOW,{g:34}),B(260,LIFT,{g:18,oy:150}),B(300,LIFT,{g:18,y,oy:y+150,blur:1})];
const GATH=(p,d=900,o={})=>B(d,p,{g:300,pc:1,...o});
const BM=(c,r,o={})=>[B(160,JUMP,{y:90,g:170,s:0,blur:1}),B(200,JUMP,{y:70,g:300,blur:1}),B(140,c,{y:0,g:300}),GATH(c),B(340,r,{g:300,proj:1,h:3,j:'h2',...o})];
const down={down:1,crack:2},up={vy:1150},far={wave:1,vy:520};

// ---------- registry: [style, slot, name, colour, light colour, choreography, finisher kind(s), accent] ----------
const LIST=[
// ===== brawler: street fights are dirty and ugly
['brawler',1,'Tambay Uprising','#ff8a1f','#ffe2b0',()=>[HOLD(620,SLOUCH,230),HOLD(160,COCK,140,{blur:1}),...HT('headbutt',2,{g:60},90,60),HOLD(300,{...base,by:22,tr:10},58),...HT('clothesline',1,{g:70},120,60),...HT('knee',2,{g:52,oy:80},110,60),...LAUNCH('uppercut',2),B(240,LIFT,{g:24,y:200,oy:330,blur:1}),HOLD(340,LIFT,24,{y:310,oy:420,charge:'h2'}),END(Ed[1][1],'h2',{y:0,oy:8,g:48,...down},110)],[['quake',{rub:1.4}]],'shards'],
['brawler',2,'Tricycle Tornado','#35d6a0','#e0fff2',()=>[HOLD(520,WIDE,170,{charge:'h2'}),B(110,SPIN(-1,8),{g:110,s:-40,blur:1}),B(60,Cl[1][1],{g:76,h:1,j:'h2',blur:1}),HOLD(220,SLOUCH,90,{s:30}),B(100,SPIN(-1,8),{g:96,s:30,blur:1}),B(60,Cl[1][1],{g:72,h:1,j:'h2',blur:1}),B(90,SPIN(-1,8),{g:92,s:-30,blur:1}),B(55,Cl[1][1],{g:68,h:2,j:'h2',blur:1,oy:90}),B(90,SPIN(1,8),{g:80,y:50,oy:130,blur:1}),B(110,SPIN(-1,20),{g:70,y:120,oy:230,s:0,blur:1}),B(260,COCK,{g:90,y:140,oy:240,charge:'h2'}),END(BLAST,'h2',{g:70,y:0,oy:30,vy:760})],[['cyclone',{h:1.3,r:170}]],'confetti'],
// ===== boxer
['boxer',1,'Ultimate Body Blow','#ff5a1f','#ffd9a8',()=>[P_(340,DUCKL,190,{s:-30}),P_(180,DUCKR,130,{s:30,blur:1}),...HT('jab',1,{g:98}),...HT('jab',1,{g:88},60,45),HOLD(260,DUCKL,66,{s:-26}),...MV('bodyblow',2,{g:60,s:0},.85),P_(240,DUCKR,56,{s:22}),B(55,HOOK1,{g:54,h:2,j:'h1',blur:1,big:1.5}),P_(110,DUCKL,56,{s:-22}),B(55,HOOK2,{g:52,h:2,j:'h2',blur:1,big:1.5}),P_(300,JUMP,120,{oy:0}),HOLD(760,A('bodyblow',0),104,{charge:'h1'}),END(A('bodyblow',1),'h1',{g:50,big:3.4,...far,crack:1},60)],[['blast',{len:.9,fat:1.2}]],null],
['boxer',2,'Skypierce Uppercut','#4cc3ff','#eafaff',()=>[P_(300,DUCKL,180,{s:-52}),P_(130,DUCKR,130,{s:52,blur:1}),P_(130,DUCKL,100,{s:-44,blur:1}),...HT('cross',1,{g:80}),HOLD(180,DUCKR,76,{s:24}),...HT('bodyblow',2,{g:62},100,60),B(120,A('uppercut',0),{g:60}),B(70,A('uppercut',1),{g:56,h:2,j:'h1',oy:140,blur:1}),HOLD(230,A('uppercut',2),56,{oy:200}),HOLD(700,A('uppercut',0),60,{y:0,oy:130,charge:'h1'}),END(SKY,'h1',{y:130,oy:190,g:52,big:3.2,...up},80),P_(300,SKY,60,{y:170})],[['skybeam',{w:.8,twin:1}]],'feathers'],
// ===== karate
['karate',1,'Hundred Hand Kata','#ffffff','#bfe4ff',()=>[HOLD(560,CROSS,200,{charge:'h2'}),...HT('chop',1,{g:92},120,60),...HT('palm',1,{g:84},70,45),...HT('chop',1,{g:80},60,40),...HT('palm',2,{g:76,oy:60},60,45),BLINK(120,-50),...HT('sidekick',2,{g:94,s:0},90,60),HOLD(420,A('dpalm',0),84,{charge:'h2'}),...HT('palm',1,{g:70},50,36),...HT('chop',1,{g:70},46,34),...HT('palm',1,{g:70},42,32),...HT('chop',1,{g:70},40,30),HOLD(500,A('dpalm',0),90,{charge:'h2'}),END(strikeOf('dpalm')[1],'h2',{g:70,...far},70)],[['phantom',{n:30,span:.9}]],null],
['karate',2,'Mountain Splitter','#ffb020','#fff0c0',()=>[HOLD(760,BOW,200,{charge:'h2'}),...HT('kick',1,{g:92},110,60),...HT('roundhouse',2,{g:88},120,60),HOLD(300,LOW,70),...LAUNCH('uppercut',2),B(220,JUMP,{y:260,g:80,oy:190,charge:'h2'}),HOLD(380,JUMP,80,{y:380,oy:190,charge:'h2'}),B(80,A('axe',1),{y:380,g:80,h:1,j:'h2'}),HOLD(240,A('axe',0),80,{y:420,oy:120,charge:'h2'}),END(strikeOf('axe')[1],'h2',{g:80,y:30,oy:10,...down},120)],[['cuts',{n:1,ang:[1.57],len:3.6,w:22,hold:.7,seam:1}],['quake',{rub:1.8,ring:2}]],null],
// ===== muay thai
['muay',1,'Eight Limb Storm','#ff3d2e','#ffc9a0',()=>[HOLD(500,BOW,170,{charge:'h2'}),...HT('jab',1,{g:80},70,45),...HT('elbow',2,{g:62},90,55),...HT('knee',2,{g:56,oy:20},90,55),...HT('kick',1,{g:84},100,55),HOLD(130,CROSS,60),...HT('elbow',1,{g:58,s:0},60,40),...HT('knee',1,{g:54},56,38),...HT('elbow',2,{g:56},60,40),...HT('knee',2,{g:52,oy:50},56,40),...HT('roundhouse',2,{g:88,oy:0},90,55),HOLD(560,A('risingk',0),66,{y:0,charge:'f2'}),END(strikeOf('risingk')[1],'f2',{g:56,...up},70)],[['phantom',{n:26,span:.8,foot:1}],['inferno',{h:.7}]],null],
['muay',2,'Tiger King Clinch','#ff9a1a','#ffe7a8',()=>[HOLD(560,LOW,170),B(90,JUMP,{y:60,g:100,blur:1}),...HT('elbow',2,{g:62},60,50),HOLD(240,{...CROSS,tr:-16},54),...HT('knee',2,{g:50,oy:60},70,50),...HT('knee',2,{g:50,oy:120},70,50),...HT('knee',2,{g:48,oy:190},70,50),B(180,JUMP,{y:140,g:70,oy:190}),...HT('knee',1,{g:56,y:140,oy:180},70,48),...HT('elbow',2,{g:56,y:140,oy:170,big:1.6},90,55),HOLD(600,A('elbowdrop',0),56,{y:300,oy:210,charge:'h2'}),END(strikeOf('elbowdrop')[1],'h2',{g:56,y:0,oy:8,...down},100)],[['nova',{size:.6,ring:260}],['cuts',{n:3,claw:3,ang:[.62,-.55,.08],len:2.1,w:24,gap:.1,spread:30,hold:.8}]],null],
// ===== capoeira
['capoeira',1,'Carnaval Whirlwind','#ffd23f','#c8ffd8',()=>[HOLD(360,LOW,180,{charge:'f2',s:-40}),...SPN(3,92),HOLD(190,{...LOW,tr:-10},96,{s:40,blur:1}),...HT('flip',2,{g:80,y:30},90,55),B(200,SPIN(-1,20),{g:84,y:120,oy:20,s:0,blur:1}),...SPN(2,80,120),...HT('axe',2,{g:84,y:40},110,60),HOLD(480,SPIN(-1,20),90,{y:200,charge:'f2'}),END(strikeOf('axe')[1],'f2',{g:88,y:20,oy:8,...down},110)],[['cyclone',{h:1.4,cols:['#3ddc84','#ffd400','#2a7fff','#ff3e8a']}]],'confetti'],
['capoeira',2,'Jungle Roda','#22d37a','#e8ffb0',()=>[HOLD(500,WIDE,200,{s:-50,blur:1}),HOLD(240,LOW,130,{s:50,blur:1}),...HT('sweep',2,{g:96,oy:50,s:20},100,60),...CUT('kick',90,-40,0,1),HOLD(200,LOW,100,{s:40}),...HT('sweep',1,{g:90,s:-20},90,55),...CUT('kick',80,60,60,2,{oy:90}),...SPN(2,86,60),HOLD(520,A('flip',0),96,{y:0,charge:'f2'}),END(strikeOf('flip')[1],'f2',{g:78,y:40,...up},90)],[['blast',{len:.95}]],'leaves'],
// ===== drunken master
['drunken',1,'Last Call Stumble','#b6ff3a','#f4ffd0',()=>[HOLD(700,MOVE.ko(),150,{charge:'h'}),HOLD(240,{tr:-30,hr:-26,h1x:-50,h1y:-70,h2x:44,h2y:-150,...base},110,{s:36,blur:1}),...HT('headbutt',2,{g:60,s:0},110,60),HOLD(220,{tr:30,hr:30,h1x:30,h1y:-50,h2x:60,h2y:-40,...base},84,{s:-40,blur:1}),...HT('sweep',2,{g:70,oy:0},90,60),...HT('backfist',1,{g:62,s:24},80,50),HOLD(180,MOVE.ko(),90,{s:-26,blur:1}),...HT('bodyblow',2,{g:58,s:0},120,60),HOLD(660,{by:20,tr:-44,hx:-26,hr:-40,h1x:-80,h1y:-90,h2x:-60,h2y:-80,...base},120,{charge:'h'}),END({bx:30,tr:70,hx:60,hr:40,h1x:-70,h1y:-90,h2x:-50,h2y:-90,f1x:-70,f1y:-40,f2x:-40,f2y:-20},'h',{g:52,y:30,big:2.2,...far},130)],[['nova',{blackout:1,size:.9}]],'shards'],
['drunken',2,'Barrel Roll Brawl','#c87a2a','#ffdca0',()=>[HOLD(480,BOW,200,{charge:'h'}),...SPN(2,110,0,100),...HT('tackle',2,{g:62,s:0},120,70),B(200,LOW,{g:40}),...HT('flip',2,{g:64,y:30},100,60),HOLD(160,LOW,66,{oy:0}),B(150,SPIN(-1,20),{g:70,y:140,oy:150,blur:1}),...HT('backfist',1,{g:68,y:140,oy:160},80,50),...HT('headbutt',1,{g:64,y:140,oy:160},70,50),HOLD(500,A('elbowdrop',0),60,{y:260,oy:200,charge:'h2'}),END(strikeOf('elbowdrop')[1],'h2',{g:60,y:0,oy:8,...down},100)],[['quake',{line:1,rub:1.2,ring:2}]],'shards'],
// ===== cocky (showman)
['cocky',1,'Red Carpet Massacre','#ff2d6a','#ffd0e0',()=>[HOLD(600,WIDE,190,{charge:'h2'}),HOLD(200,{fl:-1,tr:-12,...base},150,{blur:1}),...CUT('slash',100,-60,0,1),...CUT('slash',100,60,0,1),HOLD(220,CROSS,110,{blur:1}),...CUT('slash',80,0,0,2,{oy:20}),...HT('dropkick',2,{g:90,s:0},120,60),HOLD(520,CROSS,130,{charge:'h2'}),HOLD(240,{...CROSS,tr:-30},120),END(strikeOf('backfist')[1],'h2',{g:70,...far},100)],[['cuts',{n:9,spread:240,len:1.5,gap:.07,w:11}]],'petals'],
['cocky',2,'Paparazzi Flash','#ffffff','#d58bff',()=>[HOLD(380,LIFT,200,{charge:'h2'}),...HT('jab',1,{g:84}),...HT('backfist',1,{g:70},70,45),HOLD(160,CROSS,80,{s:36}),...HT('jab',1,{g:78,s:-10},50,36),...HT('backfist',2,{g:68},60,45),HOLD(260,CROSS,60),...LAUNCH('uppercut',2,{oy:200}),...CHASE('slash kick slash',150),HOLD(300,JUMP,76,{y:260,oy:240,charge:'h2'}),HOLD(380,A('dive',0),70,{y:330,oy:240,charge:'h2'}),END(strikeOf('dive')[1],'h2',{g:70,y:40,oy:8,...down},100)],[['phantom',{n:20,span:.7}]],'flash'],
// ===== taekwondo
['taekwondo',1,'Thousand Kick Cage','#3a8bff','#d8ecff',()=>[HOLD(420,LOW,170,{charge:'f2'}),...HT('sidekick',2,{g:96},120,55),...HT('kick',1,{g:86},70,45),...HT('kick',1,{g:82,s:20},60,40),...HT('roundhouse',2,{g:84,s:-20},90,55),HOLD(200,LOW,92,{s:0}),...HT('kick',1,{g:80},50,36),...HT('kick',1,{g:78},46,34),...HT('kick',1,{g:76},42,32),...HT('sidekick',2,{g:94,oy:30},80,50),HOLD(660,LOW,100,{charge:'f2'}),END(strikeOf('sidekick')[1],'f2',{g:96,...far},70)],[['phantom',{n:28,span:.85,foot:1}]],'cage'],
['taekwondo',2,'Heaven Axe Descent','#9ff4ff','#ffffff',()=>[HOLD(440,CROSS,190,{charge:'f2'}),...SPN(2,90),...LAUNCH('roundhouse',2,{oy:180}),...CHASE('kick roundhouse',150),B(200,JUMP,{y:250,g:84,oy:200}),HOLD(240,JUMP,84,{y:380,oy:210}),HOLD(520,A('axe',0),84,{y:470,oy:210,charge:'f2'}),END(strikeOf('axe')[1],'f2',{g:84,y:40,oy:8,...down},100)],[['cuts',{n:1,ang:[1.57],len:3.8,w:26,hold:.6,seam:1}],['skybeam',{w:1.1}]],null],
// ===== kung fu
['kungfu',1,'Nine Dragons Rush','#ff4a2a','#ffd23f',()=>[HOLD(620,WIDE,180,{charge:'h2'}),...HT('palm',1,{g:90,s:30}),HOLD(140,GATHER,80,{s:-30}),...HT('chop',1,{g:80,s:-20}),...CUT('palm',90,-60,0,2),...CUT('palm',90,60,0,2),HOLD(200,GATHER,84),...LAUNCH('chop',2,{oy:180}),...CHASE('palm chop',150),HOLD(640,A('dpalm',0),74,{y:200,oy:240,charge:'h2'}),END(strikeOf('dpalm')[1],'h2',{g:74,y:90,oy:8,...down},100)],[['dragons',{n:9}]],null],
['kungfu',2,'Iron Crane Ascension','#d8f4ff','#8ac8ff',()=>[HOLD(760,CROSS,210,{charge:'h2'}),...HT('sweep',2,{g:92,oy:40},100,60),HOLD(200,{...CROSS,fl:-1},96,{blur:1}),...HT('sidekick',2,{g:94,oy:100},100,60),B(150,SPIN(-1,20),{g:86,y:40,oy:120,blur:1}),...HT('flip',2,{g:78,y:90,oy:190},100,60),HOLD(260,JUMP,76,{y:230,oy:210}),HOLD(620,A('risingk',0),66,{y:240,oy:210,charge:'f2'}),END(strikeOf('risingk')[1],'f2',{g:66,y:260,oy:300,...up},80)],[['wings',{n:9}]],'feathers'],
// ===== arnis
['arnis',1,'Twelve Angle Barrage','#ffb347','#fff0d0',()=>[HOLD(520,CROSS,170,{charge:'h2'}),...HT('slash',1,{g:90,s:-20}),...HT('abaniko',1,{g:76,s:20},70,45),...HT('slash',1,{g:76},56,40),...HT('abaniko',2,{g:72,oy:40},70,45),HOLD(220,{...CROSS,fl:-1},90,{blur:1}),...HT('slash',1,{g:70},50,36),...HT('abaniko',1,{g:70},46,34),...HT('slash',1,{g:70},42,32),...HT('abaniko',1,{g:70},40,30),...HT('slash',2,{g:70,oy:30},60,40),HOLD(480,CROSS,120,{charge:'h2'}),END(strikeOf('slash')[1],'h2',{g:78,...far},60)],[['cuts',{n:12,ang:Array.from({length:12},(_,i)=>i/12*3.1416),gap:.045,w:9,spread:60,len:1.2}]],null],
['arnis',2,'Rattan Thunder','#ffe25a','#bff4ff',()=>[HOLD(600,LIFT,190,{charge:'h2'}),...HT('abaniko',1,{g:84},90,50),...HT('chop',2,{g:70},80,50),HOLD(200,CROSS,80,{s:30}),...HT('abaniko',1,{g:70,s:0},60,40),...LAUNCH('slash',2,{oy:200}),...CHASE('abaniko slash',150),HOLD(420,LIFT,76,{y:300,oy:240,charge:'h2'}),END(strikeOf('smash')[1],'h2',{g:70,y:40,oy:8,...down},100)],[['thunder',{n:3}]],null],
// ===== wrestler
['wrestler',1,'Ring Destroyer','#ff2d46','#ffd9a8',()=>[HOLD(520,WIDE,190,{charge:'h2'}),...HT('clothesline',2,{g:74},120,60),HOLD(260,WIDE,66),...HT('headbutt',2,{g:56},100,60),HOLD(180,COCK,58),...HT('bodyblow',2,{g:56},90,56),...GRAB(280),B(200,LIFT,{g:18,y:330,oy:480}),HOLD(360,LIFT,18,{y:340,oy:490,charge:'h2'}),END(Ed[1][1],'h2',{y:0,oy:8,g:48,...down},110)],[['quake',{rub:2.2,ring:4}]],'shards'],
['wrestler',2,'Cyclone Giant Swing','#4cc3ff','#eafaff',()=>[HOLD(400,LOW,150),...HT('dropkick',2,{g:84},120,60),...HT('chop',1,{g:70},70,45),...GRAB(0),...[0,1,2,3,4,5,6].map(i=>B(Math.max(70,150-i*14),SPIN(i%2?1:-1,0),{g:46,s:i%2?50:-50,y:0,oy:70+i*20,blur:1,h:i>3?2:1,j:'h2'})),HOLD(280,COCK,60,{oy:130,charge:'h2'}),END(BLAST,'h2',{g:60,oy:130,vy:720,...far},90)],[['cyclone',{h:1.1,r:200,rot:1.4}],['blast',{len:.8}]],null],
// ===== sumo
['sumo',1,'Hundred Palm Avalanche','#ffe9b0','#ffffff',()=>[HOLD(660,LOW,150),...HT('stomp',2,{g:84},130,70),HOLD(240,LOW,70),...HT('palm',1,{g:64},70,48),...HT('palm',1,{g:62},56,40),...HT('palm',1,{g:60},50,38),...HT('palm',2,{g:58,oy:30},60,42),HOLD(300,LOW,62),...HT('palm',1,{g:58},46,34),...HT('palm',1,{g:58},42,32),...HT('palm',1,{g:58},40,30),...HT('headbutt',2,{g:58},100,56),HOLD(620,A('dpalm',0),66,{charge:'h2'}),END(strikeOf('dpalm')[1],'h2',{g:62,...far},80)],[['phantom',{n:34,span:1}],['quake',{line:1,rub:.8,ring:2}]],null],
['sumo',2,'Meteor Belly Drop','#ff6a1a','#ffd870',()=>[HOLD(700,LOW,170),...HT('stomp',2,{g:80},130,70),...HT('tackle',2,{g:62},120,70),...LAUNCH('headbutt',2,{oy:200}),B(280,JUMP,{y:330,g:60,oy:260}),HOLD(560,JUMP,60,{y:460,oy:270,charge:'h2'}),END(strikeOf('elbowdrop')[1],'h2',{g:46,y:0,oy:8,...down},250)],[['meteors',{n:8}],['quake',{rub:2,ring:3}]],null],
// ===== ninja
['ninja',1,'Shadow Clone Execution','#8a5cff','#d8c8ff',()=>[HOLD(620,CROSS,210,{charge:'h2'}),BLINK(150,-70),BLINK(110,70),...CUT('slash',90,-60,0,1),...CUT('chop',90,60,0,1),...CUT('slash',80,-20,110,1,{oy:0}),...CUT('slash',80,30,0,1),...CUT('chop',80,-50,0,1),...CUT('slash',70,20,0,2),HOLD(540,BOW,120,{y:0}),HOLD(180,CROSS,110,{hide:1}),END(strikeOf('slash')[1],'h2',{g:66,...down},120)],[['cuts',{n:8,spread:260,len:1.7,gap:.05,w:10,seam:1}]],'ink'],
['ninja',2,'Dragon Fire Jutsu','#ff5a1f','#ffd870',()=>[HOLD(500,CROSS,200,{charge:'h2'}),...HT('sweep',2,{g:70},100,56),...HT('risingk',2,{g:64,oy:140},90,56),BLINK(110,40,150,{oy:160}),...CUT('chop',80,0,150,1,{oy:170}),HOLD(240,CROSS,80,{y:160,oy:180}),...HT('slash',2,{g:70,y:160,oy:180},80,50),HOLD(320,A('dive',0),70,{y:300,oy:230,charge:'h2'}),END(strikeOf('dive')[1],'h2',{g:66,y:100,...down},100)],[['inferno',{h:1.2}]],'serpent'],
// ===== kickboxer
['kickbox',1,'Liver Lights Out','#c6ff2a','#ffffff',()=>[HOLD(420,DUCKL,160,{s:-20}),...HT('jab',1,{g:84}),...HT('cross',1,{g:76},70,45),...HT('bodyblow',2,{g:64,oy:0},100,56),HOLD(160,DUCKR,64,{s:20}),...HT('kick',1,{g:80},80,50),...HT('bodyblow',2,{g:62},90,56),HOLD(300,DUCKL,66),...HT('cross',1,{g:72},60,40),...HT('sweep',2,{g:86,s:0},100,56),HOLD(760,A('roundhouse',0),84,{charge:'f2'}),END(strikeOf('roundhouse')[1],'f2',{g:90,...far},70)],[['nova',{blackout:1,size:.85}]],'shards'],
['kickbox',2,'Flying Knee Express','#ff8a1f','#ffe2b0',()=>[HOLD(480,LOW,220,{charge:'f2'}),B(90,JUMP,{y:20,g:150,blur:1}),...HT('knee',2,{g:56},60,48),HOLD(180,{...CROSS,fl:-1},60,{blur:1}),...HT('knee',2,{g:54,oy:60},70,50),...SPN(2,84),...LAUNCH('risingk',2,{oy:200}),...CHASE('knee kick',150),HOLD(500,A('risingk',0),60,{y:200,oy:230,charge:'f2'}),END(strikeOf('risingk')[1],'f2',{g:56,y:200,...up},80)],[['blast',{len:1.4,fat:.9}]],null],
// ===== wing chun
['wingchun',1,'Thousand Chain Fists','#7fe3ff','#ffffff',()=>[HOLD(420,CROSS,100,{charge:'h2'}),...HT('jab',1,{g:76,s:-14},50,34),...HT('cross',1,{g:74,s:14},50,34),...HT('jab',1,{g:72},44,32),...HT('cross',1,{g:72},42,32),...HT('jab',1,{g:70},40,30),...HT('cross',1,{g:70},40,30),...HT('jab',2,{g:68},46,34),HOLD(240,CROSS,90,{charge:'h2'}),...HT('cross',1,{g:66},40,30),...HT('jab',1,{g:66},38,28),...HT('cross',1,{g:66},38,28),...HT('jab',1,{g:66},36,28),...HT('cross',2,{g:66},50,34),HOLD(560,A('dpalm',0),80,{charge:'h2'}),END(strikeOf('dpalm')[1],'h2',{g:70,...far},70)],[['phantom',{n:40,span:1.1,line:1}]],null],
['wingchun',2,'Centerline Dominion','#ffd23f','#fff8d0',()=>[HOLD(700,BOW,170,{charge:'h2'}),...HT('chop',1,{g:82},100,56),...HT('palm',2,{g:72},80,50),HOLD(240,CROSS,66),...HT('chop',1,{g:66,s:20},56,40),...HT('palm',1,{g:66,s:-20},56,40),BLINK(110,-50),...HT('jab',2,{g:70,s:0},60,42),HOLD(620,CROSS,96,{charge:'h2'}),END(strikeOf('palm')[1],'h2',{g:70,...far},60)],[['skybeam',{w:.22,twin:1}],['cuts',{n:2,ang:[1.57,0],len:1.6,w:10,seam:1,gap:.12,spread:0}]],'shards'],
// ===== lucha libre
['lucha',1,'Six Twenty Splash','#ff3ec8','#ffe25a',()=>[HOLD(520,WIDE,200,{charge:'h2'}),...HT('dropkick',2,{g:92},130,60),...HT('clothesline',1,{g:70},100,56),...SPN(2,90,40),B(220,JUMP,{y:200,g:100,oy:0}),B(260,JUMP,{y:330,g:96,oy:0}),...[0,1,2].map(i=>B(110,SPIN(i%2?1:-1,30),{y:300-i*40,g:90-i*14,blur:1})),HOLD(240,FLY,50,{y:240}),END(FLY,'h2',{y:30,g:26,...down},180)],[['nova',{size:1.1,smoke:'#2a1030'}],['quake',{rub:1,ring:3}]],'confetti'],
['lucha',2,'Mask Breaker Driver','#3affd8','#d0fff4',()=>[HOLD(420,BOW,180),...HT('chop',2,{g:84},90,56),...HT('hurricane',2,{g:70},110,60),...GRAB(300),...[0,1,2].map(i=>B(110,LIFT,{g:18,y:300+i*20,oy:450+i*20,s:i%2?30:-30,blur:1})),HOLD(420,LIFT,18,{y:340,oy:490,charge:'h2'}),END(Ed[1][1],'h2',{y:0,oy:8,g:46,...down},120)],[['rift',{size:.9,hold:.2,inward:1}],['quake',{rub:1.4,ring:2}]],'shards'],
// ===== qigong (energy)
['qigong',1,'Heaven and Earth Palm','#35e0b0','#e0fff4',()=>[HOLD(700,GATHER,190,{charge:'h2'}),...HT('palm',1,{g:86},90,56),...HT('dpalm',2,{g:78},90,56),HOLD(220,GATHER,72),...LAUNCH('palm',2,{oy:190}),B(260,JUMP,{y:240,g:84,oy:210}),HOLD(760,GATHER,84,{y:300,oy:220,charge:'h2'}),END(strikeOf('qiwave')[1],'h2',{g:76,y:100,...down},120)],[['skybeam',{w:1.3,twin:1}]],'serpent'],
['qigong',2,'Spirit Dragon Cannon','#39a8ff','#eaffff',()=>[HOLD(560,GATHER,200,{charge:'h2'}),...HT('chop',2,{g:90},90,56),...HT('sidekick',2,{g:84},100,56),...HT('qiwave',2,{g:80},100,56),...BM(GATHER,PALMS)],[['blast',{len:1.3,fat:1.4}],['dragons',{n:2,r:60,h:140}]],'serpent'],
// ===== solar
['solar',1,'Supernova Fist','#ffb000','#fffbe8',()=>[HOLD(760,LIFT,180,{charge:'h2'}),...HT('jab',1,{g:84}),...HT('cross',2,{g:76},80,50),...HT('uppercut',2,{g:62,oy:140},110,60),HOLD(360,LOW,66,{oy:120}),...HT('kick',1,{g:70,oy:130},80,50),...HT('cross',2,{g:62,oy:100},80,50),HOLD(860,LIFT,100,{charge:'h2'}),END(strikeOf('uppercut')[1],'h2',{g:56,...up},90)],[['nova',{size:1.35,smoke:'#3a2410'}]],'sun'],
['solar',2,'Noonfall Judgement','#ffd23f','#ffffff',()=>[HOLD(560,BOW,200,{charge:'h2'}),...HT('roundhouse',2,{g:92},120,60),...HT('qiwave',2,{g:84},100,56),...LAUNCH('cross',2,{oy:200}),...CHASE('kick',150),...BM(LIFT,BLAST,down)],[['skybeam',{w:2.2}]],'sun'],
// ===== storm
['storm',1,'Thunder God Barrage','#9b8cff','#ffffff',()=>[HOLD(640,LIFT,210,{charge:'h2'}),...CUT('chop',110,-50,0,1),...CUT('chop',100,60,0,1),...CUT('chop',90,-30,70,1,{oy:60}),HOLD(180,CROSS,100,{hide:1}),...CUT('chop',80,40,0,2),...SPN(2,90,0),HOLD(640,LIFT,100,{charge:'h2'}),END(strikeOf('hammer')[1],'h2',{g:70,y:0,...down},100)],[['thunder',{n:6,spread:700}]],null],
['storm',2,'Raijin Kick','#4fd8ff','#e8fbff',()=>[HOLD(420,LOW,230,{charge:'f2'}),B(90,JUMP,{hide:1,g:300}),...CUT('sidekick',200,0,0,1),...CUT('sidekick',130,20,0,2),...HT('kick',1,{g:90},60,40),...LAUNCH('hurricane',2,{oy:190}),...CHASE('kick',150),HOLD(300,JUMP,84,{y:300,oy:220}),HOLD(460,A('dive',0),70,{y:350,oy:230,charge:'f2'}),END(strikeOf('dive')[1],'f2',{g:70,y:110,...down},100)],[['blast',{len:1.1}],['thunder',{n:2,spread:260}]],null],
// ===== ember
['ember',1,'Inferno Uppercut','#ff4a0a','#ffd870',()=>[HOLD(560,COCK,170,{charge:'h2'}),...HT('cross',2,{g:76},90,56),...HT('elbow',2,{g:64},90,56),HOLD(240,COCK,60),...HT('bodyblow',2,{g:58,oy:30},100,56),HOLD(300,LOW,58),HOLD(840,A('uppercut',0),64,{charge:'h1'}),END(strikeOf('uppercut')[1],'h1',{g:56,...up},90)],[['inferno',{h:1.5}]],null],
['ember',2,'Phoenix Dive','#ff8a14','#fff0a0',()=>[HOLD(600,WIDE,200,{charge:'h2'}),...HT('axe',2,{g:88},120,60),...HT('kick',1,{g:78},80,50),...LAUNCH('cross',2,{oy:200}),B(300,JUMP,{y:340,g:150,oy:190}),HOLD(380,FLY,150,{y:380,charge:'h2'}),END(FLY,'h2',{y:30,g:26,...down},180)],[['wings',{n:11}],['nova',{size:.9}]],'feathers'],
// ===== void
['void',1,'Zero Hour','#7a30ff','#ffffff',()=>[HOLD(820,CROSS,210,{charge:'h2'}),BLINK(120,-60),...CUT('palm',90,50,0,1),BLINK(90,-30,90),...CUT('palm',70,50,0,1,{oy:20}),BLINK(140,0,0),HOLD(560,BOW,130),...CUT('dpalm',60,0,0,3,{big:2.6,...far})],[['rift',{size:1.1,hold:.45,reach:420,bolts:1}]],'clock'],
['void',2,'Black Hole Grip','#c04cff','#d0b0ff',()=>[HOLD(560,BOW,180,{charge:'h2'}),...HT('slash',2,{g:84},110,56),...HT('sweep',2,{g:76,oy:0},100,56),...CUT('flip',90,40,0,1),...BM(GATHER,PALMS,down)],[['rift',{size:1.4,hold:.5,inward:1}]],null],
// ===== samurai (realistic)
['samurai',1,'Moonlit Thousand Cuts','#8fb8ff','#ffffff',()=>[HOLD(900,BOW,210,{charge:'h2'}),...CUT('slash',110,-70,0,1),...CUT('kiriage',100,70,0,1),...CUT('slash',90,-30,110,1,{oy:0}),...CUT('slash',90,40,0,1),HOLD(260,BOW,100,{hide:1}),...CUT('kiriage',80,-50,0,1),...CUT('slash',80,50,0,2),HOLD(680,BOW,120,{y:0}),END(strikeOf('iai')[1],'h2',{g:60},90)],[['cuts',{n:14,spread:260,len:1.6,gap:.04,w:7,seam:1}]],'moon'],
['samurai',2,'Rising Sun Cleave','#ff4a3a','#ffd9a0',()=>[HOLD(600,LOW,190,{charge:'h2'}),...HT('iai',2,{g:84},110,60),...HT('tsuki',2,{g:70},80,50),...LAUNCH('kiriage',2,{oy:200}),...CHASE('slash',150),HOLD(640,SKY,76,{y:260,oy:230,charge:'h2'}),END(strikeOf('smash')[1],'h2',{g:70,y:60,...down},120)],[['cuts',{n:1,ang:[.9],len:3.4,w:28,hold:.7,seam:1}],['skybeam',{w:.9}]],'sun'],
// ===== jiu-jitsu (realistic)
['jiujitsu',1,'Rolling Thunder Lock','#4fd1a5','#e0fff2',()=>[HOLD(480,LOW,190),...HT('reap',2,{g:64},120,70),HOLD(200,LOW,52),...HT('knee',2,{g:50,oy:40},90,56),...SPN(2,40,0,60),...GRAB(150),END(strikeOf('seoi')[1],'h2',{g:54,y:0,oy:0,...down},110)],[['cyclone',{h:.8,r:140}],['quake',{rub:1.2,ring:2}]],null],
['jiujitsu',2,'Mountain Seoi Nage','#c9a46a','#fff0c8',()=>[HOLD(640,BOW,180),...HT('tackle',2,{g:58},140,80),HOLD(220,LOW,40),...HT('reap',2,{g:50},100,60),...HT('seoi',2,{g:50},120,60),...GRAB(280),END(strikeOf('seoi')[1],'h2',{g:54,y:0,oy:8,...down},120)],[['quake',{rub:2.2,ring:4}]],'leaves'],
// ===== jujutsu (realistic)
['jujutsu',1,'Four Black Flashes','#ff1430','#ffffff',()=>[HOLD(700,COCK,190,{charge:'h2'}),...['jab','echofist','backfist'].flatMap((m,i)=>[B(300+i*80,wind(m),{g:110-i*10,charge:limb(m),s:0}),B(48,strikeOf(m)[1],{g:64,h:2,j:limb(m),big:2.2,blur:1})]),HOLD(500,COCK,100,{charge:'h2'}),END(strikeOf('sparkfist')[1],'h2',{g:60,big:3.4,...far},60)],[['thunder',{n:4,black:1,spread:380}]],'ink'],
['jujutsu',2,'Cursed Domain Collapse','#8a20c8','#ff6a8a',()=>[HOLD(900,CROSS,210,{charge:'h2'}),BLINK(130,-50),...CUT('echofist',90,50,0,1),...CUT('jab',80,-40,0,1),...HT('cross',2,{g:70,s:0},80,50),...LAUNCH('roundhouse',2,{oy:180}),HOLD(240,JUMP,76,{y:150,oy:190}),...HT('echofist',1,{g:70,y:150,oy:190},80,50),HOLD(620,CROSS,86,{y:0,oy:0,charge:'h2'}),END(strikeOf('sparkfist')[1],'h2',{g:64,big:3.4,...down},110)],[['rift',{domain:1,size:1.2,hold:.5,bolts:1}]],null],
// ===== streetball (realistic)
['streetball',1,'Full Court Slam','#ff6a00','#ffe2b0',()=>[HOLD(480,LOW,190),...HT('crossover',1,{g:92,s:-30},100,56),...HT('crossover',1,{g:80,s:30},60,44),...HT('chestpass',2,{g:72,s:0},90,56),HOLD(260,LOW,60),...GRAB(0),B(200,LIFT,{g:40,oy:120}),HOLD(420,A('dunk',0),56,{y:200,oy:200,charge:'h2'}),END(strikeOf('dunk')[1],'h2',{g:56,y:60,...down},110)],[['quake',{rub:1.8,ring:3}]],'shards'],
['streetball',2,'Buzzer Beater','#ffd400','#8ff0ff',()=>[HOLD(500,WIDE,200,{charge:'h2'}),...HT('crossover',1,{g:96,s:-40},80,50),...HT('crossover',1,{g:84,s:40},70,50),...HT('kick',2,{g:72,s:0},90,56),BLINK(240,0),...LAUNCH('chestpass',2,{oy:160}),HOLD(240,JUMP,250,{y:260,oy:0}),HOLD(840,wind('chestpass'),250,{y:0,charge:'h2'}),END(strikeOf('chestpass')[1],'h2',{g:66,...far},200)],[['blast',{len:1.2,fat:.9}]],'clock']];

// ---------- finisher library: anime impact language drawn with realistic matter ----------
// every finisher = one or more KINDS (what the attack physically does) + an ACCENT (what makes this move this move)
// k runs 0..1 over the finisher, t is seconds since the final blow, e = {x,y,gy,u,d} (impact point, floor line, scale, direction)
const ring=(x,y,rx,ry,w,col,a)=>{if(a<=.01||rx<1)return;const b=g.globalAlpha;g.globalAlpha=b*clamp(a);g.strokeStyle=col;g.lineWidth=Math.max(.5,w);g.beginPath();g.ellipse(x,y,rx,Math.max(.5,ry),0,0,TAU);g.stroke();g.globalAlpha=b};
const trace=P=>{g.beginPath();for(const p of P)g.lineTo(p[0],p[1]);g.stroke()};
// a blade of light: thin at both ends, fat in the middle, drawn in three layers (halo, body, white edge)
function blade(x0,y0,x1,y1,w,c,l,a){if(a<=.01||w<.3)return;const mx=(x0+x1)/2,my=(y0+y1)/2,b=g.globalAlpha;
 for(const [m,col,al] of [[4.2,c,.22],[2,c,.6],[1,l,.95],[.38,'#ffffff',1]]){g.fillStyle=col;g.globalAlpha=b*clamp(a*al);needle(mx,my,x0,y0,w*m);needle(mx,my,x1,y1,w*m)}g.globalAlpha=b}
// the universal contact: white-hot flash, tapered speed lines, air-distorting shock rings, lens glint
function contact(e,t,c,l,S=1,RR=300){const u=e.u*S;add();
 glowAt(e.x,e.y,(170+t*520)*u,(150+t*440)*u,c,clamp(1-t*3)*.9);glowAt(e.x,e.y,110*u,110*u,'#ffffff',clamp(1-t*8));
 if(t<.38){const q=ease(clamp(t/.38)),n=HQ?54:34;for(let i=0;i<n;i++){const a=i/n*TAU+seeded(i)*.12,r0=(70+seeded(i+1)*70)*u+q*300*u,r1=r0+(140+seeded(i+2)*420)*u*(1-q*.55);
   g.globalAlpha=clamp(1-t/.38)*(i%3?1:.65);g.fillStyle=i%4?'#ffffff':l;needle(e.x+Math.cos(a)*r1,e.y+Math.sin(a)*r1,e.x+Math.cos(a)*r0,e.y+Math.sin(a)*r0,(2+seeded(i+3)*6)*u*(1-q*.6))}g.globalAlpha=1}
 if(RR)wave(e.x,e.y,t/.6,RR*u,u,1,l);wave(e.x,e.gy,(t-.05)/.95,(RR*1.15+60)*u,u,.24,c);
 if(t<.28){g.globalAlpha=1-t/.28;glint(e.x,e.y,(170+t*320)*u,t*2.2);g.globalAlpha=1}norm()}
// ground: dust that rolls outward, stage stones thrown up, dirty light on the floor
function ground(e,t,n=1,R=300,rub=10){const u=e.u;dustRing(e.x,e.gy,u,t,R*n,22,SOIL[stage][1],3);if(t>.04)dustRing(e.x,e.gy,u,t-.04,R*n*.7,14,SOIL[stage][0],19);debris(e.x,e.gy-6*u,e.gy,u,t,rub|0,1050*n,5)}
const REG={},BASE={};
// TEMPO scales every beat except the finisher: 1 = as written, above 1 = slower and easier to read, below 1 = snappier
const TEMPO=1.15,pace=L=>L.map(b=>b.h==3?b:{...b,d:Math.round(b.d*TEMPO)});
for(const [k,slot,name,col,light,fn,kinds,acc] of LIST)(REG[k]=REG[k]||[])[slot]={name,col,light,fn:()=>pace(fn()),kinds,acc};
for(const k in REG)BASE[k]={sig:SIGNATURE[k],sp:[...SPECIAL[k]],fin:FINISH[k]};
// ---------- hand-made choreography ----------
(()=>{
const P=(o={})=>({f1x:-36,f2x:30,...o});
const GUARD=P({by:12,h1x:30,h1y:-112,h2x:48,h2y:-108}),LOW=P({by:40,ts:.8,tr:30,h1x:30,h1y:-70,h2x:56,h2y:-64,f1x:-52,f2x:44}),
 WIDE=P({by:26,h1x:-72,h1y:-130,h2x:84,h2y:-134,f1x:-60,f2x:56}),SKY=P({by:-20,tr:-18,h1x:50,h1y:-236,h2x:-10,h2y:-90,f1y:-18,f2y:-52}),
 AIR=P({by:-14,tr:-20,h1x:-44,h1y:-120,h2x:34,h2y:-126,f1y:-54,f2y:-42}),PROUD=P({by:-4,tr:-30,h1x:-40,h1y:-200,h2x:36,h2y:-70}),BOW=P({by:16,tr:44,hr:20,h1x:30,h1y:-90,h2x:44,h2y:-92});
const h=(m,p=1,o={},a=80,b=50)=>HIT(m,p,{blur:1,...o},a,b),hold=(d,p,g,o={})=>B(d,p,{g,s:0,...o});
const end=(m,o={},d=80)=>B(d,strikeOf(m)[1],{h:3,j:strikeOf(m)[2].replace('!',''),big:2.6,blur:1,s:0,g:66,...o});
const flip=(fl,o={})=>B(70,{...AIR,fl},{blur:1,...o});
function BLINKK(g0){return B(80,GUARD,{g:g0,hide:1})}
function LAUNCHK(){return[...h('risingk',2,{g:60,oy:200},100,60)]}
const add2=(k,n,fn)=>{REG[k][n].fn=()=>pace(fn())};
add2('brawler',1,()=>[hold(500,BOW,210),...h('tackle',2,{g:56},200,80),hold(220,GUARD,60),...h('headbutt',1,{g:54}),...h('headbutt',2,{g:52},180,60),...h('knee',2,{g:50,oy:60}),hold(420,SKY,70),end('hammer',{down:1,crack:2})]);
add2('brawler',2,()=>[hold(300,LOW,240,{charge:'h2'}),...[1,-1,1,-1].flatMap(s=>[B(90,{...WIDE,fl:s},{g:150,s:s*60,blur:1}),B(60,strikeOf('clothesline')[1],{g:60,s:s*20,h:1,j:'h2',blur:1})]),B(380,LOW,{g:260,s:0}),end('dropkick',{g:50,wave:1},110)]);
add2('boxer',1,()=>[hold(420,GUARD,200),...h('jab',1,{g:96},60,40),...h('jab',1,{g:92},50,40),...h('cross',1,{g:84}),hold(380,LOW,60),...h('bodyblow',2,{g:52},60,60),...h('bodyblow',2,{g:52},160,60),...h('bodyblow',2,{g:50},260,60),hold(600,LOW,56,{charge:'h2'}),end('bodyblow',{g:40,vy:380,wave:1},60)]);
add2('boxer',2,()=>[hold(300,GUARD,190),B(120,LOW,{g:170,s:-60,blur:1}),B(120,LOW,{g:130,s:60,blur:1}),B(120,LOW,{g:90,s:-40,blur:1}),...h('cross',1,{g:80}),hold(520,LOW,58,{charge:'h2'}),...h('uppercut',2,{g:54,oy:120},60,80),B(200,SKY,{g:50,y:200,oy:240,blur:1}),end('uppercut',{y:300,oy:310},90),B(300,SKY,{y:340,g:50})]);
add2('karate',1,()=>[hold(700,BOW,150),hold(300,GUARD,110),...['chop','palm','chop','palm','chop'].flatMap((m,i)=>h(m,1,{g:86-i*5,s:i%2?24:-24},90-i*14,44)),hold(500,WIDE,100),end('palm',{g:70,wave:1},70),hold(500,BOW,130)]);
add2('karate',2,()=>[hold(900,SKY,200,{charge:'h1'}),...h('kick',1,{g:92},130,60),hold(300,LOW,80),...h('sidekick',2,{g:96},130,60),B(160,LOW,{g:150,s:0}),B(220,AIR,{y:280,g:70,blur:1}),hold(420,SKY,60,{y:300}),end('axe',{y:0,g:56,down:1,crack:2},100),hold(600,BOW,90)]);
add2('muay',1,()=>[hold(600,GUARD,160,{charge:'h2'}),...['jab','cross','elbow','elbow','knee','knee','kick','kick'].flatMap((m,i)=>h(m,i%4==3?2:1,{g:[84,80,62,58,54,52,88,86][i],s:i%2?20:-20},i%2?60:150,45)),hold(350,LOW,110),end('knee',{g:44,oy:50},90)]);
add2('muay',2,()=>[hold(400,LOW,220),B(180,AIR,{y:120,g:120,blur:1}),...h('elbow',2,{g:56,y:40},60,70),hold(560,{...GUARD,tr:-20},44),...[0,1,2].flatMap(i=>h('knee',2,{g:44,oy:30+i*45},240-i*70,60)),B(260,BOW,{g:40}),end('elbow',{g:46,down:1,crack:2},90)]);
add2('capoeira',1,()=>[...[0,1,2,3,4,5].map(i=>B(130,{...AIR,fl:i%2?-1:1,by:i%2?20:-10},{g:200-i*20,s:i%2?70:-70})),...h('hurricane',2,{g:70,y:40},90,70),flip(-1,{y:120}),flip(1,{y:150}),...h('flip',2,{g:66,y:90,oy:80}),hold(260,LOW,90),end('hurricane',{y:60,oy:40},110)]);
add2('capoeira',2,()=>[hold(500,LOW,230,{s:-70}),B(200,LOW,{g:180,s:70,blur:1}),...h('sweep',2,{g:92,s:30},110,70),B(240,{...LOW,fl:-1},{g:120,s:-50}),...h('sweep',2,{g:90,s:-30},110,70),flip(-1,{g:100,y:110}),flip(1,{g:90,y:170}),...h('kick',1,{g:80,y:30}),hold(450,WIDE,120),end('sweep',{g:76,vy:1150},100)]);
add2('drunken',1,()=>[hold(600,{...BOW,tr:-30},160),B(300,{...GUARD,tr:36,bx:40},{g:90,s:44}),B(260,{...GUARD,tr:-40,bx:-40},{g:150,s:-44}),...h('headbutt',2,{g:56},320,50),B(420,P({by:60,tr:-60,h1x:-70,h1y:-20,h2x:40,h2y:-30}),{g:90}),...h('backfist',1,{g:66},90,60),B(300,{...LOW,fl:-1},{g:110}),...h('risingk',2,{g:60,oy:90}),hold(340,BOW,60),end('headbutt',{g:46},120)]);
add2('drunken',2,()=>[hold(380,LOW,250,{charge:'h2'}),...[1,-1,1,-1,1].map((s,i)=>B(75,{...AIR,fl:s,by:30,ts:.8},{g:220-i*34,blur:1})),...h('tackle',2,{g:54},90,80),hold(500,SKY,90),B(180,AIR,{y:240,g:80,blur:1}),end('elbowdrop',{y:0,g:50,down:1,crack:2},110),hold(500,P({by:60,tr:80,h1x:40,h1y:-20,h2x:60,h2y:-16}),60)]);
add2('cocky',1,()=>[hold(700,PROUD,230),B(500,P({tr:-6,h1x:40,h1y:-190,h2x:-20,h2y:-80}),{g:170}),...h('backfist',1,{g:76},200,60),hold(420,PROUD,80),...h('backfist',1,{g:72},90,50),B(300,BOW,{g:110}),...h('kick',2,{g:78},100,60),B(200,{...PROUD,fl:-1},{g:60}),end('axe',{g:58,down:1},120),hold(700,PROUD,120)]);
add2('cocky',2,()=>[hold(600,{...PROUD,fl:-1},200),...[0,1,2].flatMap(i=>[B(90,P({tr:i-1,h1x:-60+i*40,h1y:-190,h2x:60,h2y:-60-i*50}),{g:120-i*16,s:(i-1)*50,hide:1}),...h(['jab','roundhouse','sidekick'][i],i?2:1,{g:80},60,60),hold(380,PROUD,80)]),end('smash',{g:56,wave:1},100),hold(600,{...PROUD,fl:-1},160)]);
add2('taekwondo',1,()=>[hold(500,P({by:-6,h1x:30,h1y:-112,h2x:46,h2y:-90,f2x:50,f2y:-90}),140),...Array.from({length:7},(_,i)=>h(i%3?'kick':'roundhouse',1,{g:90,s:i%2?18:-18},44,36)).flat(),B(130,{...GUARD,fl:-1},{g:130}),...h('sidekick',2,{g:94},90,70),BLINKK(-90),...h('sidekick',2,{g:-94},60,60),BLINKK(90),end('hurricane',{g:80,y:50},110)]);
add2('taekwondo',2,()=>[hold(800,P({by:14,h1x:30,h1y:-70,h2x:40,h2y:-70}),190),B(300,P({by:-10,tr:-30,f2x:40,f2y:-240,h1x:-40,h1y:-120,h2x:20,h2y:-130}),{g:110,charge:'f2'}),...h('axe',2,{g:80},70,60),...LAUNCHK(),B(260,AIR,{y:360,g:60,blur:1}),hold(500,P({by:-20,tr:-34,f2x:30,f2y:-250,h1x:-50,h1y:-150,h2x:40,h2y:-160}),50,{y:380,charge:'f2'}),end('axe',{y:0,g:50,down:1,crack:2,big:3.4},80),hold(600,LOW,100)]);
})();
const nameOf=(k,u)=>REG[k]?(u&&REG[k][u]?REG[k][u].name:BASE[k].sp[0]):ST[k].sp;
const engine=beginUlt;
beginUlt=function(f){const k=f.style,s=REG[k]&&REG[k][f.ult|0];
 if(REG[k]){SIGNATURE[k]=s?s.fn:BASE[k].sig;SPECIAL[k]=s?[s.name,s.col]:BASE[k].sp;ST[k].sp=SPECIAL[k][0];
  FINISH[k]=s?FX2[k][f.ult|0]:BASE[k].fin}
 engine(f)};

// ---------- the choice: lab picker, saving, fighter select (needs the later scripts) ----------
let myUlt=0,saving=0;
addEventListener('DOMContentLoaded',()=>{
 const css=document.createElement('style');css.textContent='.ults{display:grid;gap:6px;margin:8px 0}.ults button{text-align:left;padding:8px 10px;border-left:8px solid var(--c)}.ults button.on{background:#ffd400;color:#14100a}';document.head.append(css);
 // cast fighters keep a fixed choice; your own fighter uses yours
 const ultOf=e=>e.ult??(e.set===out?myUlt:e.name.length%3);
 const info=styleInfo;styleInfo=function(){info();if(!REG[myStyle])return;
  const box=$('sdet'),line=box.querySelector('p'),list=document.createElement('div');list.className='ults';list.setAttribute('role','radiogroup');list.setAttribute('aria-label','Ultimate');
  [0,1,2].forEach(i=>{const b=document.createElement('button');b.textContent=(i+1)+'. '+nameOf(myStyle,i);b.style.setProperty('--c',i?REG[myStyle][i].col:BASE[myStyle].sp[1]);b.className=i==myUlt?'on':'';b.setAttribute('role','radio');b.setAttribute('aria-checked',i==myUlt);
   b.onclick=()=>{myUlt=P1.ult=i;dirty=1;clean='';styleInfo();moveList()};list.append(b)});
  line.replaceWith(list)};
 const moves=moveList;moveList=function(){const k=P1.style;if(REG[k])ST[k].sp=nameOf(k,P1.ult|0);moves()};
 const save=saveTo;saveTo=function(i){saving=1;const r=save(i);saving=0;return r};
 const put=write;write=function(i,d){if(saving&&d)d.ult=myUlt;return put(i,d)};
 const load=loadHero;loadHero=async function(i){await load(i);myUlt=P1.ult=(heroes[i]&&heroes[i].ult)|0;styleInfo();moveList()};
 const entry=heroEntry;heroEntry=async function(h){const e=await entry(h);e.ult=h.ult|0;return e};
 const pair=fieldPair;fieldPair=function(a,b){pair(a,b);P1.ult=ultOf(a);BOT.ult=ultOf(b)};
 const modes=setMode;setMode=function(m){modes(m);if(m!='play'){P1.ult=myUlt;moveList()}};
 const sel=showSel;showSel=function(){sel();for(const s of [0,1]){const e=s>side?null:LIST_()[pickI[s]];if(e&&!e.random)$('i'+(s+1)).textContent=ST[e.style].n+' · PWR '+ST[e.style].pow+' · SPD '+ST[e.style].spd+' · '+nameOf(e.style,ultOf(e))}};
 const hero=showHero;showHero=async function(){const h=heroes[sel_()];await hero();const p=$('hstats').querySelector('.hsig');if(h&&p&&h===heroes[sel_()])p.textContent='Signature: '+nameOf(ST[h.style]?h.style:'brawler',h.ult|0)};
 // ui.js globals that share a name with something here
 function LIST_(){return uiList()}function sel_(){return uiSel()}
 myUlt=(heroes[slot]&&heroes[slot].ult)|0;styleInfo()});
window.SPECIALS={REG,nameOf};
})();
// outside the closure, so these read ui.js's LIST and sel and not the ones above
function uiList(){return LIST}
function uiSel(){return sel}