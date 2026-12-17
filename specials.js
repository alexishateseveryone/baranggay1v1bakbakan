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
function beginUlt(f){const o=f.opp,beats=SIGNATURE[f.style]();{const z=beats[beats.length-1];beats.push(B(760,z.p,z.free?{free:z.free}:{}))}SFX=null;PROJ=null;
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
 if(o){const mult=.85+ST[f.style].pow*.05,d=fin?(U.sum?22:34)*mult:14*mult*b.h/U.sum;f.cn++;f.cdmg=Math.round((U.total=(U.total||0)+d));o.hp=Math.max(fin?0:1,o.hp-d);o.hurt=fin?220:90}
 if(!fin){burst(x,y,'#ffd23f',0,'',(S.dir>0?0:Math.PI)+(Math.random()-.5)*1.4,o?o.scr.gy:S.gy,o?o.scr.sc:S.sc);shake=b.h>1?14:7;freeze=b.h>1?70:22;sfx(b.h>1?'heavyhit':'hit')||beep(b.h>1?150:230+(f.cn%6)*30,.09);return}
 U.done=1;const sc=o?o.scr:S,own=!!FX2[f.style]?.[f.ult|0];SFX={own,style:f.style,t:0,x,y,gy:o?o.scr.gy:S.gy,u:Math.max(.7,Math.min(1.5,sc.sc)),d:S.dir};if(!own&&!REAL.includes(f.style)){burst(x,y,SPECIAL[f.style][1],1,ST[f.style].sp.toUpperCase()+'!');burst(x,y,'#ffd23f',1,'');fx.push({t:'ring',x,y,r:330,col:'#fff',l:1,life:520});}
 if(b.wave&&!own)for(let i=1;i<4;i++)fx.push({t:'ring',x:x+S.dir*i*60,y,r:70+i*45,col:'#ffe29a',l:1,life:380+i*90});
 shake=46;freeze=430;flash=1;punch=.22;LINES=520;sfx('crit');sfx('special')||(beep(60,.8,'sawtooth'),setTimeout(()=>beep(110,.4,'square'),90));
 if(o){o.heavy=1;o.stun=700;o.state=b.down?'slam':'air';o.vy=b.down?(o.y>30?-1700:420):(b.vy||680);o.y=Math.max(2,o.y);o.air=0;o.vx=b.down?-120:-720}}
function ultStep(dt){const U=ULT,f=U.f,o=f.opp,s=dt/1000;U.t+=dt;f.c+=s;if(PROJ&&PROJ.U===U)PROJ.t+=dt;
 aura(f,U.t<STOP?3:Math.random()<.5?1:0);
 if(U.t<STOP){spring(f,resolve(U.stance),s);if(o){if(!U.cpu&&(o==P1||(PVP&&o==BOT))){const held=ONL.on?!!(o===ONL.me()?keys.shift:ONL.rk.shift):!!(o==P1?keys.shift:keys.shiftr);if(!held)U.ready=1;else if(U.ready)U.guard=1;o.blk=U.guard?1:0}spring(o,resolve(o.pose()),s)}
  if(o){f.p.x+=(o.p.x-U.dir*U.v.g-f.p.x)*Math.min(1,dt/120);f.p.z+=(o.p.z-f.p.z)*Math.min(1,dt/120);U.v.s=U.v0.s=f.p.z-o.p.z}return}
 const b=U.beats[U.i];
 if(U.entered!==U.i){U.entered=U.i;
  if(b.tp){for(const k of ['g','s','y','oy'])if(b[k]!=null)U.v0[k]=b[k];f.X=null}
  if(b.ox&&o){const off=typeof OFF=='undefined'?0:OFF.x,x=o.p.x+off,lim=typeof AREA=='undefined'?330:AREA.x-30;U.ox0=o.p.x;U.ox1=Math.max(Math.min(x,-lim),Math.min(Math.max(x,lim),x+U.dir*b.ox))-off}
  U.orz0=U.orz||0;if(b.in)b.in(U)}
 U.bt+=dt;const u=Math.min(1,U.bt/b.d),e=b.ez?EASE[b.ez](u):ease(u),pose=full(b.p),now={};KEYS.forEach(k=>now[k]=U.from[k]+(pose[k]-U.from[k])*e);if(b.pc)now.by+=Math.sin(U.bt/38)*u*3;if(b.pc||b.proj)projBeat(U,b,u);
 for(const k of ['g','s','y','oy'])U.v[k]=U.v0[k]+((b[k]??U.v0[k])-U.v0[k])*e;
 if(b.ox&&o&&!U.done)o.p.x=U.ox0+(U.ox1-U.ox0)*e;
 U.blur=b.blur;f.y=U.v.y+(b.arc?Math.sin(u*Math.PI)*b.arc:0);f.alpha=b.hide?.07:0;f.big=b.big?{j:b.j,k:b.big}:null;
 if(b.d>200&&!b.charge&&U.i==U.beats.length-1)f.big=null;
 if(b.free&&o)b.free(U,u,e);
 if(o){f.p={x:o.p.x-U.dir*U.v.g,z:o.p.z+U.v.s};
  if(!U.done){o.y=U.v.oy;o.state=o.y>8?'air':'';o.vy=o.y>8?650:0;o.stun=U.landed&&!o.blk?120:0;o.hurt-=dt;o.c+=s;if(b.orz!=null)o.state='';spring(o,resolve(o.pose()),s);if(b.orz!=null)o.X.rz=U.orz=U.orz0+(b.orz-U.orz0)*e;else U.orz=0}
   if(b.tick&&!U.done)b.tick(U,dt);
  else{if(o==P1||(PVP&&o==BOT)){o.iv=[0,0];o.blk=0}o.mv=o.ss=0;o.step(dt,f)}}
 spring(f,resolve(now),s);
 if(b.charge){const S=f.scr,P0=resolve(now),x=S.x+S.dir*P0[b.charge+'x']*S.sc,y=S.gy+(P0[b.charge+'y']-f.y)*S.sc;f.big={j:b.charge,k:1+u*.9};for(let i=0;i<3;i++){const a=Math.random()*7,r=50+Math.random()*70;fx.push({t:'s',x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,vx:-Math.cos(a)*r*4,vy:-Math.sin(a)*r*4,col:pickC([SPECIAL[f.style][1],SPECIAL[f.style][1],'#fff']),l:1,life:230})}}
 U.hist.push({dir:f.scr.dir,X:{...f.X},p:{x:f.p.x+OFF.x,z:f.p.z+OFF.z},y:f.y});if(U.hist.length>20)U.hist.shift();
 if(u<1)return;
 if(b.crack&&mode=='play'){smashGround((o||f).p.x,(o||f).p.z,b.crack>1?1.15:.75);shake=Math.max(shake,22)}
 if(b.out)b.out(U);
 if(b.h){ultStrike(b);if(ULT!==U)return;if(b.lag)freeze=Math.max(freeze,b.lag)}
 U.from=now;U.v0={...U.v};U.bt=0;if(++U.i>=U.beats.length)endUlt()}
// short afterimages on the fast beats only
function clones(){const U=ULT;if(!U||!U.blur)return[];const f=U.f,o=f.opp;
 return[3,2,1].map(i=>{const h=U.hist[Math.max(0,U.hist.length-1-i*3)];if(!h)return null;const q=Object.create(f);Object.assign(q,{p:h.p,X:h.X,y:h.y,state:'',big:null,ghost:.5-i*.12,trail:{h1:[],h2:[],f1:[],f2:[]},scr:o?{...proj(h.p.x,h.p.z),dir:h.dir||f.scr.dir}:{x:W/2-i*30,gy:GY,sc:1.9,dir:1,d:0}});return q}).filter(Boolean)}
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
['streetball',2,'Buzzer Beater','#ffd400','#8ff0ff',()=>[HOLD(500,WIDE,200,{charge:'h2'}),...HT('crossover',1,{g:96,s:-40},80,50),...HT('crossover',1,{g:84,s:40},70,50),...HT('kick',2,{g:72,s:0},90,56),BLINK(240,0),...LAUNCH('chestpass',2,{oy:160}),HOLD(240,JUMP,250,{y:260,oy:0}),HOLD(840,wind('chestpass'),250,{y:0,charge:'h2'}),END(strikeOf('chestpass')[1],'h2',{g:66,...far},200)],[['blast',{len:1.2,fat:.9}]],'clock']
];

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
  FINISH[k]=(FX2[k]&&FX2[k][f.ult|0])||BASE[k].fin||FINISH.brawler}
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
 const load=loadHero;loadHero=async function(i){if(heroes[i]&&!ST[heroes[i].style])heroes[i].style='brawler';await load(i);myUlt=P1.ult=(heroes[i]&&heroes[i].ult)|0;styleInfo();moveList()};
 const entry=heroEntry;heroEntry=async function(h){const e=await entry(h);e.ult=h.ult|0;return e};
 const pair=fieldPair;fieldPair=function(a,b){pair(a,b);P1.ult=ultOf(a);BOT.ult=ultOf(b)};
 const modes=setMode;setMode=function(m){modes(m);if(m!='play'){P1.ult=myUlt;moveList()}};
 const sel=showSel;showSel=function(){sel();for(const s of [0,1]){const e=s>side?null:LIST_()[pickI[s]];if(e&&!e.random)$('i'+(s+1)).textContent=ST[e.style].n+' · PWR '+ST[e.style].pow+' · SPD '+ST[e.style].spd+' · '+nameOf(e.style,ultOf(e))}};
 const hero=showHero;showHero=async function(){const h=heroes[sel_()];await hero();const p=$('hstats').querySelector('.hsig');if(h&&p&&h===heroes[sel_()])p.textContent='Signature: '+nameOf(ST[h.style]?h.style:'brawler',h.ult|0)};
 // ui.js globals that share a name with something here
 function LIST_(){return uiList()}function sel_(){return uiSel()}
 myUlt=(heroes[slot]&&heroes[slot].ult)|0;styleInfo()});
window.SPECIALS={REG,BASE,nameOf,contact,ground,blade};
})();
// outside the closure, so these read ui.js's LIST and sel and not the ones above
function uiList(){return LIST}
function uiSel(){return sel}

// ================= Sepak Takraw, Street Boxing, Freedom: three specials each, each with its own moves and effects =================
(()=>{
const P=m=>strikeOf(m)[1],W_=m=>wind(m),J=m=>strikeOf(m)[2].replace('!','');
const offX=()=>typeof OFF=='undefined'?0:OFF.x,offZ=()=>typeof OFF=='undefined'?0:OFF.z;
const SIGNS=()=>Math.random()<.5?-1:1;

// ---------- live effects: spawned in the middle of a move, pinned to the stage so they follow the camera ----------
let LIVE=[],GASH=[];
// a point on the stage: x,z on the floor, h above it
const pt=(f,dx=0,h=80)=>({x:f.p.x+offX()+dx,z:f.p.z+offZ(),h:h+(f.y||0)});
const scr=p=>{const q=view(p.x,p.z);return[q.x,q.gy-p.h*q.sc,q.sc,q.gy]};
const live=(life,paint,delay=0)=>{LIVE.push({t:-delay,life,paint,seed:Math.random()*999|0,mode});if(LIVE.length>60)LIVE.shift()};
const stroke=(pts,w,col,a)=>{if(a<=.01)return;g.strokeStyle=col;g.lineWidth=Math.max(.4,w);g.globalAlpha=clamp(a);g.beginPath();for(const p of pts)g.lineTo(p[0],p[1]);g.stroke();g.globalAlpha=1};
// a crescent: thick in the middle, sharp at both ends, swept from angle a0 to a1
function crescent(x,y,rx,ry,tilt,a0,a1,w,col,a){if(a<=.01||Math.abs(a1-a0)<.05)return;const N=30,c=Math.cos(tilt),s=Math.sin(tilt),O=[],I=[];
 for(let i=0;i<=N;i++){const q=i/N,an=a0+(a1-a0)*q,th=w*Math.pow(Math.sin(q*Math.PI),.8),px=Math.cos(an),py=Math.sin(an);
  for(const [L,d] of [[O,th*.35],[I,-th*.65]]){const X=px*(rx+d),Y=py*(ry+d);L.push([x+X*c-Y*s,y+X*s+Y*c])}}
 g.globalAlpha=clamp(a);g.fillStyle=col;g.beginPath();for(const p of O.concat(I.reverse()))g.lineTo(p[0],p[1]);g.fill();g.globalAlpha=1}
// the blade layers used for wind, kick and fist arcs
const arcLight=(x,y,rx,ry,tilt,a0,a1,w,col,lite,a)=>{add();for(const [m,c,al] of [[2.6,col,.16],[1.4,col,.4],[.75,lite,.8],[.28,'#ffffff',1]])crescent(x,y,rx,ry,tilt,a0,a1,w*m,c,a*al);norm()};

// a kick or punch cutting the air, with the shock of contact
function swipe(p,dir,tilt,col,lite,size=1,life=260){live(life,(k,t,q)=>{const [x,y,u]=scr(p),go=ease(clamp(k*2.4)),a=1-k*k,r=84*u*size;
  g.save();g.translate(x,y);g.scale(dir,1);arcLight(0,0,r,r*.52,tilt,-2.2,-2.2+3.6*go,20*u*size,col,lite,a);g.restore();
  add();glowAt(x,y,70*u*size,70*u*size,col,clamp(1-k*2.2)*.8);if(k<.3){g.globalAlpha=1-k/.3;glint(x,y,60*u*size,q);g.globalAlpha=1}
  sparkSpray(x,y,u,t,{n:HQ?16:8,dir:dir>0?0:Math.PI,cone:1.7,v:760,life:.42,col:lite,core:'#ffffff',seed:q});norm();
  wave(x,y,k,110*u*size,u,1,lite)})}
// dash lines left behind a body moving faster than the eye
function dash(a,b,col,life=230){live(life,(k,t,seed)=>{const [x0,y0,u]=scr(a),[x1,y1]=scr(b),dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,f=1-k;
  add();for(let i=0;i<(HQ?18:9);i++){const o=(seeded(seed+i)-.5)*130*u,s=seeded(seed+i+40)*.35,h=clamp(.35+k*2.2-s),tl=clamp(k*2.4-s-.15);if(h<=tl)continue;
   const P0=[x0+dx*tl+nx*o,y0+dy*tl+ny*o],P1=[x0+dx*h+nx*o,y0+dy*h+ny*o];streak(P1,P0,(2+seeded(seed+i+9)*5)*u,i%3?col:'#ffffff',f*(i%3?.75:.95))}
  norm()})}
// body blinking out: a tall smear of light and a puff of disturbed air
function blinkFx(p,col){live(340,(k,t,seed)=>{const [x,y,u]=scr(p),f=1-k;add();glowAt(x,y,34*u*f,130*u*(1+k*.3),col,f*.7);
  for(let i=0;i<10;i++){const ox=(seeded(seed+i)-.5)*66*u,h=(40+seeded(seed+i+3)*90)*u*f,yy=y+(seeded(seed+i+7)-.5)*120*u-k*40*u;streak([x+ox,yy-h/2],[x+ox,yy+h/2],3*u,i%2?'#ffffff':col,f)}
  norm();for(let i=0;i<6;i++)puffAt(x+(seeded(seed+i+11)-.5)*(50+k*90)*u,y+(seeded(seed+i+12)-.5)*110*u,(18+k*34)*u,'#cfd6e6',.28*f,i+k*3,i)})}
// real lightning: a main channel that re-forks every few milliseconds, side branches, and light on the floor
function lightning(a,b,life=420,col='#4fa8ff',w=1){live(life,(k,t,seed)=>{const [x0,y0,u]=scr(a),[x1,y1,,gy]=scr(b),fl=Math.floor(t*28),al=(1-k)*(seeded(seed+fl*3)>.18?1:.45),
   M=boltPath(x0,y0,x1,y1,Math.hypot(x1-x0,y1-y0)*.34,seed+fl*11);
  add();glowAt(x1,y1,120*u*w,120*u*w,col,al*.8);glowAt(x0,y0,60*u*w,60*u*w,col,al*.55);glowAt(x1,gy,200*u*w,40*u,col,al*.7*clamp(1-b.h/300));
  for(const [m,c,aa] of [[22,col,.12],[9,col,.35],[3.6,'#cfe8ff',.9],[1.4,'#ffffff',1]])stroke(M,m*u*w*(1-k*.6),c,al*aa);
  for(let j=0;j<(HQ?5:3);j++){const i=8+((seeded(seed+j+fl)*48)|0),p=M[i];if(!p)continue;const an=seeded(seed+j*5+fl)*TAU,L=(40+seeded(seed+j*9+fl)*90)*u*w,B2=boltPath(p[0],p[1],p[0]+Math.cos(an)*L,p[1]+Math.sin(an)*L,L*.4,seed+j*31+fl);
   stroke(B2,5*u*w*(1-k),col,al*.4);stroke(B2,1.3*u*w,'#ffffff',al*.85)}
  norm()})}
// water: a heavy sheet thrown in an arc, white foam on its edge, and drops that fall and splash
function waterSlash(p,dir,tilt,size=1,a0=-2.5,sweep=4.1){live(720,(k,t,seed)=>{const [x,y,u,gy]=scr(p),go=ease(clamp(k*3.2)),tail=ease(clamp(k*2-.35)),a=clamp(1.7-k*2),r=128*u*size;
  g.save();g.translate(x,y);g.scale(dir,1);const s=a0+sweep*tail*.85,e=a0+sweep*go,c=Math.cos(tilt),q=Math.sin(tilt),on=(an,rr)=>{const X=Math.cos(an)*rr,Y=Math.sin(an)*rr*.6;return[X*c-Y*q,X*q+Y*c]};
  crescent(0,0,r,r*.6,tilt,s,e,62*u*size,'#0b4f8f',a*.55);crescent(0,0,r+6*u,r*.6+4*u,tilt,s,e,42*u*size,'#1c8fd8',a*.7);
  add();crescent(0,0,r+14*u,r*.6+9*u,tilt,s,e,20*u*size,'#7fd8ff',a*.8);crescent(0,0,r+22*u,r*.6+14*u,tilt,s,e,7*u*size,'#ffffff',a*.95);norm();
  // ripples inside the sheet
  for(let j=0;j<5;j++){const rr=r-(4+j*11)*u*size,L=[];for(let i=0;i<=20;i++){const an=s+(e-s)*(.06+.86*i/20);L.push(on(an,rr+Math.sin(an*7+t*26+j*2)*4*u))}stroke(L,(1+(j%2))*u,j%2?'#e8fbff':'#9fe4ff',a*.5*(e-s>.3?1:0))}
  // drops flung off the edge
  for(let i=0;i<(HQ?70:32);i++){const q0=seeded(seed+i),born=q0*.22,tt=t-born;if(tt<0||tt>.55)continue;const an=a0+sweep*q0,p0=on(an,r+18*u),v=(130+seeded(seed+i+1)*420)*u,d=an+1.1+(seeded(seed+i+2)-.5)*.7,
    at=z=>[p0[0]+Math.cos(d)*v*z,Math.min(gy-y,p0[1]+Math.sin(d)*v*z*.6+900*u*z*z)],H=at(tt),T=at(Math.max(0,tt-.03)),f=1-tt/.55,w=(2+seeded(seed+i+3)*4)*u;
   streak(H,T,w*1.6,'#2f9fe0',f*.8);streak(H,T,w*.7,'#e8fbff',f);if(i%5==0){g.globalAlpha=f;g.fillStyle='#cdf2ff';g.beginPath();g.arc(H[0],H[1],w*.8,0,TAU);g.fill();g.globalAlpha=1}}
  g.restore();
  const mid=on(a0+sweep*.6,r);warp(x+mid[0]*dir,y+mid[1],40*u+k*90*u,30*u*(1-k),1.08,1);
  for(let i=0;i<7;i++){const an=a0+sweep*(i/6),m=on(an,r*(1+k*.25));puffAt(x+m[0]*dir,y+m[1]+k*k*70*u,(16+k*30)*u,'#d8f4ff',.3*a,i+k*4,i)}
  // the floor gets wet where it falls
  add();for(let i=0;i<3;i++){const z=clamp((t-.2-i*.09)*2.4);if(z>0&&z<1){g.strokeStyle='#8fdcff';g.globalAlpha=(1-z)*.7;g.lineWidth=2.5*u;g.beginPath();g.ellipse(x+dir*(i-1)*70*u,gy,z*90*u,z*20*u,0,0,TAU);g.stroke()}}g.globalAlpha=1;norm()})}
// one fast fist: a tapered streak driving into the target and a ring of pushed air
function fistFx(p,dir,col,big=1){live(190,(k,t,seed)=>{const [x,y,u]=scr(p),ox=(seeded(seed)-.5)*46*u,oy=(seeded(seed+1)-.5)*70*u,tx=x+ox,ty=y+oy,f=1-k;
  add();streak([tx,ty],[tx-dir*(170-k*60)*u*big,ty-oy*.5],26*u*f*big,col,f*.55);streak([tx,ty],[tx-dir*110*u*big,ty-oy*.3],10*u*f*big,'#ffffff',f*.9);
  glowAt(tx,ty,58*u*big,58*u*big,col,f*.8);if(k<.5){g.globalAlpha=1-k*2;glint(tx,ty,46*u*big,seed);g.globalAlpha=1}
  sparkSpray(tx,ty,u,t,{n:9,dir:dir>0?0:Math.PI,cone:2,v:640,life:.3,col:'#ffd8a0',core:'#ffffff',seed});
  g.strokeStyle='#ffffff';g.globalAlpha=f*.7;g.lineWidth=2.4*u*f;g.beginPath();g.ellipse(tx+dir*k*26*u,ty,(8+k*16)*u*big,(16+k*56)*u*big,0,0,TAU);g.stroke();g.globalAlpha=1;norm()})}
// a full turn of the body tears a ring through the air
function spinFx(p,dir,col){live(460,(k,t,seed)=>{const [x,y,u,gy]=scr(p),f=1-k,go=ease(clamp(k*1.7));g.save();g.translate(x,y);g.scale(dir,1);
  for(let i=0;i<3;i++)arcLight(0,0,(92+i*22+k*40)*u,(104+i*16+k*30)*u,i*.12,1.6-go*6.4+i*.7,1.6-go*6.4+3.4+i*.7,(17-i*4)*u,col,'#fff2d0',f*(1-i*.2));
  g.restore();warp(x,y,(70+go*110)*u,40*u*f,1.09,1);dustRing(x,gy,u,t,230,18,SOIL[stage][1],seed)})}
// a floor left cut open: dark trench, hot pale edges that cool, thrown stone
function gashAdd(x,z,dir,len){const N=18,pts=[];for(let i=0;i<=N;i++)pts.push({x:x+dir*len*i/N,z:z+(i&&i<N?rnd(-9,9):0),w:Math.sin(Math.PI*(.06+.9*i/N))*rnd(.7,1.25)});
 GASH.push({pts,age:0,life:11000,mode});if(GASH.length>4)GASH.shift();
 for(let i=1;i<N;i+=1){const p=pts[i];for(const sd of [-1,1])rock(p.x,p.z+sd*10,{r:rnd(2.5,i%5?6:11),h:4,vx:rnd(-70,70),vz:sd*rnd(50,230),vh:rnd(220,560),life:rnd(2500,4500)});if(i%3==0)cloud(p.x,p.z,{r:rnd(24,38),life:1900,vh:rnd(60,170),delay:i*16})}}
function drawGashes(dt){for(const c of GASH){c.age+=dt;const al=clamp((c.life-c.age)/2500),grow=clamp(c.age/170),hot=clamp(1-c.age/1400),n=Math.max(2,Math.ceil(c.pts.length*grow));if(al<=0)continue;
  const V=c.pts.slice(0,n).map(p=>({q:view(p.x,p.z),w:p.w}));
  const band=(k,off,col,a)=>{g.fillStyle=col;g.globalAlpha=clamp(a*al);g.beginPath();for(const v of V)g.lineTo(v.q.x,v.q.gy+(-v.w*k+off)*v.q.sc);for(let i=V.length-1;i>=0;i--)g.lineTo(V[i].q.x,V[i].q.gy+(V[i].w*k+off)*V[i].q.sc);g.fill()};
  g.save();band(17,0,'#2a1608',.35);band(10,-3,'#f2dcb4',.8);band(9,2,'#241208',.95);band(4.5,3,'#050201',1);
  if(hot){add();band(12,0,'#4fc8ff',.3*hot);band(2.4,3,'#e8fbff',.9*hot);norm()}g.restore()}
 GASH=GASH.filter(c=>c.age<c.life&&c.mode==mode)}
{const dc=drawCracks;let last=performance.now();drawCracks=function(){dc();const now=performance.now(),dt=Math.min(60,now-last);last=now;drawGashes(dt)}}
{const ds=drawSpecial;drawSpecial=function(real){
  LIVE=LIVE.filter(e=>e.t<e.life&&e.mode==mode);
  for(const e of LIVE){e.t+=real*(freeze>0?.3:1);if(e.t<0||e.t>=e.life)continue;g.save();g.lineCap=g.lineJoin='round';try{e.paint(e.t/e.life,e.t/1000,e.seed)}finally{g.restore()}}
  ds(real)}}
// during these three styles the user always turns to face the target, whichever side of it they appear on
const MINE={sepak:1,streetbox:1,freedom:1};
{const df=drawF;drawF=function(f){const U=ULT;if(U&&U.f===f&&MINE[f.style]&&f.opp&&f.opp.scr&&f.scr){const d=f.opp.scr.x-f.scr.x;if(Math.abs(d)>14)f.scr.dir=d>0?1:-1}df(f)}}
// which way the attacker is looking right now
const face=U=>{const o=U.f.opp;return o&&o.p.x+0<U.f.p.x?-1:1};
const foe=U=>U.f.opp||{p:{x:U.f.p.x+U.dir*U.v.g,z:U.f.p.z},y:U.v.oy};
// effects asked for by a beat
const atFoe=(fn,h=80)=>U=>{const o=foe(U);fn(pt(o,0,h),face(U),U,o)};
const from=U=>{U.mark=pt(U.f)};
const trailTo=col=>U=>{if(U.mark)dash(U.mark,pt(U.f),col);U.mark=pt(U.f)};
const both=(...fns)=>U=>fns.forEach(f=>f&&f(U));
const gone=col=>U=>blinkFx(pt(U.f),col);

// ---------- poses ----------
const G={f1x:-36,f2x:30};
const STAND={by:14,tr:-6,h1x:10,h1y:-110,h2x:34,h2y:-100,f1x:-30,f2x:36},
 AIR={by:-14,tr:-20,h1x:-44,h1y:-120,h2x:34,h2y:-126,f1x:-24,f1y:-54,f2x:44,f2y:-42},
 DIVE={tr:34,rz:28,h1x:-70,h1y:-130,h2x:-40,h2y:-150,f1x:-40,f1y:-50,f2x:96,f2y:-20,f2r:30},
 COIL={by:40,tr:18,ts:.82,bx:-14,hx:-6,h1x:-50,h1y:-90,h2x:44,h2y:-112,f1x:-52,f2x:36,f2y:-6},
 LEAP={by:-22,tr:-30,ts:1.14,h1x:-60,h1y:-150,h2x:30,h2y:-170,f1x:-40,f1y:-44,f2x:30,f2y:-200,f2r:-90},
 CLEAVE={by:30,tr:40,hx:20,bx:24,h1x:-80,h1y:-120,h2x:40,h2y:-70,f1x:-60,f2x:118,f2y:-4,f2r:30},
 LUNGE={by:22,bx:40,tr:40,hx:20,h1x:-70,h1y:-100,h2x:20,h2y:-110,f1x:-76,f1y:-8,f2x:50},
 DUCK={by:40,tr:34,hx:18,h1x:30,h1y:-100,h2x:44,h2y:-96,f1x:-48,f2x:40},
 CALM={by:6,tr:-4,h1x:6,h1y:-92,h2x:40,h2y:-100,f1x:-30,f2x:28},
 ONEIN={by:22,tr:-6,bx:-8,h1x:-20,h1y:-100,h2x:92,h2y:-116,h2r:-20,f1x:-52,f2x:44},
 SNAP1={by:20,bx:30,tr:18,hx:12,ts:1.06,h1x:-56,h1y:-96,h2x:132,h2y:-116,f1x:-52,f2x:58};
const walk=(c,d=1)=>MOVE.walk({c,style:'freedom'},d);
const dk=(key,name,col,light,list)=>list.map((fn,i)=>({name:name[i],col:col[i],light:light[i],fn}));

const SET={};

// ================= SEPAK TAKRAW =================
SET.sepak=dk('sepak',['Full Rotation Blitz','Violation Save','Heaven Slash Final Kick'],['#ff9d2e','#57b8ff','#bfeeff'],['#fff0c0','#e8f6ff','#ffffff'],[
 // 1: somersault kick that knocks them away, dash after them, ten aerial kicks
 ()=>{const L=[B(300,COIL,{g:150,y:0,oy:0,s:0}),
   B(90,{by:-10,tr:-20,rz:-55,ly:30,h1x:-60,h1y:-120,h2x:-20,h2y:-140,f1x:0,f1y:-50,f2x:70,f2y:-150,f2r:-80},{g:104,out:U=>spinFx(pt(U.f,0,90),face(U),'#ff9d2e')}),
   B(80,{by:-16,tr:-24,rz:-150,ly:70,h1x:-60,h1y:-120,h2x:-20,h2y:-140,f1x:10,f1y:-40,f2x:100,f2y:-170,f2r:-90},{g:80,h:2,j:'f2',big:1.7,blur:1,out:atFoe((p,d)=>swipe(p,d,-.7,'#ff8a1f','#fff0c0',1.6,340),100)}),
   B(110,{ly:80,rz:-260,h1x:-20,h1y:-90,h2x:20,h2y:-90,f1x:-20,f1y:-60,f2x:40,f2y:-80},{g:230,ox:120,oy:80,blur:1}),
   B(130,{ly:8,by:24,rz:-355,...G},{g:230,oy:110}),
   B(190,COIL,{g:230,oy:120,in:from}),
   B(120,LUNGE,{g:96,y:80,oy:125,blur:1,in:both(gone('#ff9d2e'),U=>{U.mark=pt(U.f)}),out:trailTo('#ff9d2e')})];
  const K=['kick','roundhouse','sidekick','scissor','serve','kick','roundhouse','sidekick','volley'];
  const spot=[[86,30,100],[-86,-30,130],[80,-36,80],[-90,30,110],[88,36,150],[-84,-34,90],[84,0,165],[-88,24,140],[82,-24,100]];
  K.forEach((m,i)=>{const [g_,s_,y_]=spot[i],d=Math.max(44,78-i*4);
   L.push(B(d,W_(m),{g:g_*1.35,s:s_,y:y_,oy:125+i*4,blur:1,in:from,out:trailTo(i%2?'#ffd070':'#ff8a1f')}),
    B(46,P(m),{g:g_,s:s_,y:y_,oy:128+i*4,h:1,j:J(m),big:1.5,blur:1,out:atFoe((p,dd)=>swipe(p,dd,(i%3-1)*.8,'#ff8a1f','#fff0c0',1.05),95)}))});
  L.push(B(130,AIR,{g:130,s:0,y:220,oy:160,blur:1,in:from,out:trailTo('#ffd070')}),B(240,P('spike'),{g:110,y:220,charge:'f2'}),
   B(80,DIVE,{g:60,y:100,oy:120,h:3,j:'f2',big:2.8,blur:1,crack:1,out:atFoe((p,d)=>swipe(p,d,.9,'#ff8a1f','#fff0c0',2.3,420))}));
  return L},
 // 2: blink onto them, launch, then zigzag down from the top with lightning on every leg
 ()=>{const bolt_=U=>{const n=pt(U.f);if(U.mark)lightning(U.mark,n,460);U.mark=n};
  const L=[B(340,COIL,{g:220,y:0,oy:0,s:0}),
   B(90,STAND,{hide:1,in:both(gone('#57b8ff'),from)}),
   B(60,COIL,{tp:1,g:-78,hide:1,out:bolt_}),
   B(150,COIL,{g:-70,in:atFoe((p,d)=>blinkFx(p,'#8fd0ff'))}),
   B(100,P('volley'),{g:-66,h:2,j:'f2',oy:70,big:1.8,blur:1,out:atFoe((p,d)=>{swipe(p,d,-1.2,'#2f8fff','#e8f6ff',1.7,330);lightning({...p,h:4},p,380,'#4fa8ff',.8)})}),
   B(260,AIR,{g:-90,y:90,oy:215,blur:1}),
   B(90,AIR,{hide:1,in:both(gone('#57b8ff'),from)}),
   B(150,DIVE,{tp:1,g:120,y:320,oy:225,out:both(bolt_,U=>lightning({...pt(U.f),h:900},pt(U.f),340,'#6fb8ff',.7))})];
  [[-105,270,200],[105,225,165],[-105,180,130],[105,135,95],[-105,90,60],[100,50,25]].forEach(([g_,y_,oy_],i)=>{
   L.push(B(78,DIVE,{g:g_,y:y_,oy:oy_,blur:1,h:1,j:'f2',big:1.6,in:from,out:both(bolt_,atFoe((p,d)=>{swipe(p,d,.7,'#2f8fff','#e8f6ff',1.1);lightning({...p,h:p.h+90},p,260,'#8fd0ff',.55)}))}),
    B(46,P('dink'),{g:g_,y:y_,oy:oy_}))});
  L.push(B(200,P('spike'),{g:0,y:250,oy:14,charge:'f2',in:from,out:bolt_}),
   B(90,DIVE,{g:44,y:12,oy:8,h:3,j:'f2',big:3,blur:1,down:1,crack:2,in:from,out:both(bolt_,atFoe((p,d)=>{for(let i=-1;i<2;i++)lightning({...p,x:p.x+i*90,h:900},{...p,x:p.x+i*26,h:2},560,'#57b8ff',i?.8:1.6)}))}));
  return L},
 // 3: charge the leg, climb high, one kick from top to bottom; the wind it throws cuts the floor
 ()=>[B(420,COIL,{g:190,y:0,oy:0,s:0}),
  B(1150,COIL,{charge:'f2',in:U=>{const p=pt(U.f,0,0),h=U.f;for(let i=0;i<4;i++)live(520,(k,t,seed)=>{const [x,y,u]=scr(p),q=1-k,r=(60+200*q)*u;add();
      for(let j=0;j<(HQ?12:6);j++){const a=seeded(seed+j)*TAU;streak([x+Math.cos(a+k*2)*r*.6,y+Math.sin(a+k*2)*r*.16-k*k*150*u*seeded(seed+j+2)],[x+Math.cos(a+k*2-.3)*r*.75,y+Math.sin(a+k*2-.3)*r*.2-k*k*110*u*seeded(seed+j+2)],(2+seeded(seed+j+1)*4)*u,j%2?'#bfeeff':'#ffffff',k*q*3)}
      g.strokeStyle='#bfeeff';g.globalAlpha=k*.7;g.lineWidth=2.5*u;g.beginPath();g.ellipse(x,y,r*.8,r*.18,0,0,TAU);g.stroke();g.globalAlpha=1;norm();warp(x,y-70*u,(40+110*q)*u,28*u*k,1.06,1)},i*240)}}),
  B(170,LEAP,{y:190,g:170,blur:1,in:both(from,atFoe((p,d,U)=>{cloud(U.f.p.x+offX(),U.f.p.z+offZ(),{r:34,life:1200,vh:30})},0)),out:trailTo('#bfeeff')}),
  B(230,LEAP,{y:275,g:130}),
  B(520,LEAP,{y:290,g:122,charge:'f2'}),
  B(150,CLEAVE,{y:10,g:92,h:3,j:'f2',big:2.6,blur:1,down:1,crack:2,
   in:U=>{const p=pt(U.f,face(U)*40,-160),d=face(U);p.h=200+0;live(620,(k,t,seed)=>{const [x,y,u,gy]=scr(p),go=ease(clamp(k*4.5)),a=clamp(1.9-k*2.1);
       g.save();g.translate(x,y);g.scale(d,1);arcLight(-60*u,-20*u,190*u,250*u,0,-1.75,-1.75+3.2*go,64*u,'#3fb8ff','#dff8ff',a);
       arcLight(-95*u,-20*u,170*u,230*u,0,-1.6,-1.6+2.9*go,20*u,'#3fb8ff','#dff8ff',a*.6);
       add();for(let j=0;j<(HQ?26:12);j++){const an=-1.75+3.2*seeded(seed+j),r=1+seeded(seed+j+1)*.25+k*.5;if(an>-1.75+3.2*go)continue;const X=-60*u+Math.cos(an)*190*u*r,Y=-20*u+Math.sin(an)*250*u*r;streak([X,Y],[X+Math.sin(an)*90*u,Y-Math.cos(an)*90*u],(1.5+seeded(seed+j+2)*3)*u,'#ffffff',a*.7)}
       norm();g.restore();warp(x+d*70*u,y,(90+k*220)*u,50*u*(1-k),1.12,1)})},
   out:U=>{const d=face(U),o=foe(U),x=o.p.x+offX()-d*70,z=o.p.z+offZ();gashAdd(x,z,d,430);
     live(700,(k,t,seed)=>{const q=view(x,z),u=q.sc,run=ease(clamp(k*2.4)),f=1-k;add();
      for(let j=0;j<(HQ?16:9);j++){const s=j/16;if(s>run)continue;const X=q.x+d*s*430*u,h=(60+seeded(seed+j)*170)*u*Math.sin(clamp((run-s)*2.6+.2)*1.5)*f;streak([X,q.gy],[X+d*14*u,q.gy-h],(16+seeded(seed+j+1)*16)*u,'#7fd8ff',f*.55);streak([X,q.gy],[X+d*8*u,q.gy-h*.8],7*u,'#ffffff',f*.85)}
      const hx=q.x+d*run*470*u;glowAt(hx,q.gy,90*u,60*u,'#4fc8ff',f);norm();if(k<.8)arcLight(hx,q.gy-55*u,38*u,92*u,d*.18,d>0?-1.5:Math.PI-1.5,d>0?1.5:Math.PI+1.5,26*u,'#3fb8ff','#e8fbff',f)});shake=Math.max(shake,40)}})]]);

// ================= STREET BOXING =================
SET.streetbox=dk('streetbox',['Kaliwa Kanan','Feint','Aerial Beatdown'],['#ff5a2a','#aab8ff','#ffd23f'],['#ffd8b0','#eef1ff','#fff4c0'],[
 // 1: leap in from far, then vanish and dash in from a new side five times
 ()=>{const punch=(m,col)=>atFoe((p,d)=>fistFx(p,d,col,1.4),m=='bodyblow'?70:104);
  const L=[B(260,DUCK,{g:300,y:0,oy:0,s:0,in:from}),
   B(280,P('jpunch'),{g:200,y:150,blur:1}),
   B(130,W_('jpunch'),{g:120,y:100,blur:1}),
   B(80,P('jpunch'),{g:74,y:30,h:2,j:'h1',big:1.8,blur:1,out:both(trailTo('#ff8a4a'),punch('jab','#ff5a2a'))}),
   B(120,DUCK,{g:80,y:0})];
  // every time a different side and distance, never the same side as the last one twice in a row
  let side=1;['hook','cross','hook','overhand','hook'].forEach((m,i)=>{side=-side;const far=side*(190+Math.random()*70),s_=SIGNS()*(30+Math.random()*55),y_=Math.random()<.4?60+Math.random()*60:0;
   L.push(B(80,DUCK,{hide:1,in:gone('#ff5a2a')}),
    B(90,LUNGE,{tp:1,g:far,s:s_,y:y_,in:from}),
    B(115,W_(m),{g:side*96,s:s_*.25,y:y_*.4,blur:1,out:trailTo('#ff8a4a')}),
    B(55,P(m),{g:side*(i%2?70:78),s:0,y:y_*.3,h:2,j:J(m),big:1.9,blur:1,out:both(punch(m,i%2?'#ffb03a':'#ff5a2a'),atFoe((p,d)=>swipe(p,d,i%2?.5:-.5,'#ff5a2a','#ffd8b0',1.1),100))}),
    B(70,P(m),{g:side*84,y:0}))});
  L.push(B(90,DUCK,{hide:1,in:gone('#ff5a2a')}),B(80,DUCK,{tp:1,g:130,s:0,y:0}),
   B(560,W_('overhand'),{g:100,charge:'h2'}),
   B(75,P('overhand'),{g:64,h:3,j:'h2',big:3.4,blur:1,crack:1,out:both(punch('overhand','#ff3a1a'),atFoe((p,d)=>swipe(p,d,.45,'#ff3a1a','#ffd8b0',2.4,460),104))}));
  return L},
 // 2: rush in, sell the punch, disappear a hair before it lands, strike from behind
 ()=>[B(300,DUCK,{g:230,y:0,oy:0,s:0,in:from}),
  B(130,LUNGE,{g:170,blur:1}),
  B(150,W_('overhand'),{g:96,charge:'h2',blur:1,out:trailTo('#aab8ff')}),
  B(70,{...W_('overhand'),bx:10},{g:80,blur:1}),
  B(60,STAND,{hide:1,in:U=>{blinkFx(pt(U.f),'#aab8ff');fistFx(pt(U.f,face(U)*46,105),face(U),'#aab8ff',.7)}}),
  B(320,STAND,{hide:1,g:-84,tp:1}),
  B(170,DUCK,{g:-90,in:U=>blinkFx(pt(U.f),'#ffffff')}),
  B(130,W_('hook'),{g:-80}),
  B(65,P('hook'),{g:-62,h:3,j:'h2',big:3,blur:1,out:atFoe((p,d)=>{fistFx(p,d,'#c8d0ff',2);swipe(p,d,-.35,'#6a7aff','#eef1ff',2,420)},100)})],
 // 3: ground combo, launch them, then a barrage in the air and a hammer back to the floor
 ()=>{const punch=(col,big=1,h=100)=>atFoe((p,d)=>fistFx(p,d,col,big),h);
  const L=[B(300,DUCK,{g:170,y:0,oy:0,s:0})];
  [['jab',96],['cross',90],['bodyblow',66],['hook',76]].forEach(([m,g_],i)=>L.push(B(120,W_(m),{g:g_+16,blur:1}),B(58,P(m),{g:g_,h:1,j:J(m),blur:1,out:punch('#ffd23f',1.1,m=='bodyblow'?70:105)})));
  L.push(B(220,W_('uppercut'),{g:66,charge:'h1'}),
   B(80,P('uppercut'),{g:56,h:2,j:'h1',big:2.4,oy:130,blur:1,out:both(punch('#ffb000',1.6),atFoe((p,d)=>swipe(p,d,-1.4,'#ffb000','#fff4c0',1.8,360),110))}),
   B(230,AIR,{g:80,y:160,oy:215,blur:1,in:from,out:trailTo('#ffd23f')}));
  for(let i=0;i<18;i++){const h2=i%2,m=h2?'cross':'jab';L.push(B(Math.max(30,58-i*2),{...P(m),...AIR,h1x:h2?16:124,h1y:-126-(i%3)*14,h2x:h2?124:16,h2y:-120+(i%4)*9,tr:h2?20:4,bx:h2?18:6},
     {g:90,s:h2?10:-10,y:178+(i%3)*8,oy:212+(i%2)*10,h:1,j:h2?'h2':'h1',big:1.5,blur:1,out:punch(i%3?'#ffd23f':'#ff7a1a',.9,88+(i%5)*9)}),
    B(20,{...AIR,h1x:40,h1y:-124,h2x:46,h2y:-126},{g:96}))}
  L.push(B(440,{...W_('smash'),...{f1y:-54,f2y:-42}},{g:70,y:230,oy:205,charge:'h2'}),
   B(90,P('smash'),{g:60,y:40,oy:10,h:3,j:'h2',big:3.2,down:1,crack:2,blur:1,out:both(punch('#ff7a1a',2.2),atFoe((p,d)=>swipe(p,d,1.35,'#ff7a1a','#fff4c0',2.4,440),110))}));
  return L}]);

// ================= FREEDOM =================
SET.freedom=dk('freedom',['Flow State','Instinct','One-Inch Punch'],['#2fbfff','#8fffd0','#dff4ff'],['#e8fbff','#eafff6','#ffffff'],[
 // 1: three water slashes, then the wave that sends them flying
 ()=>[B(520,CALM,{g:200,y:0,oy:0,s:0}),
  B(200,W_('slash'),{g:118,blur:1}),
  B(90,P('slash'),{g:78,h:2,j:'h2',big:1.7,blur:1,out:atFoe((p,d)=>waterSlash(p,d,.75,1),95)}),
  B(330,P('slash'),{g:80}),
  B(190,{...COIL,h2x:30,h2y:-40,h2r:80},{g:92}),
  B(90,{by:-10,tr:-20,ts:1.14,bx:20,h1x:-50,h1y:-110,h2x:92,h2y:-196,h2r:-60,f1x:-40,f2x:44},{g:72,y:30,oy:40,h:2,j:'h2',big:1.7,blur:1,out:atFoe((p,d)=>waterSlash(p,d,-.95,1.05,2.5,-4.2),100)}),
  B(330,AIR,{g:84,y:60,oy:55}),
  B(190,{...W_('clothesline')},{g:90,y:20,oy:30}),
  B(110,P('clothesline'),{g:70,y:0,oy:20,h:2,j:'h2',big:1.7,blur:1,out:atFoe((p,d)=>waterSlash(p,d,0,1.25,-3,5.2),90)}),
  B(360,P('clothesline'),{g:74,oy:0}),
  B(560,W_('dpalm'),{g:96,charge:'h2',in:U=>live(560,(k,t,seed)=>{const [x,y,u]=scr(pt(U.f,-face(U)*34,88));add();glowAt(x,y,80*u*k,80*u*k,'#2fbfff',k);
     for(let i=0;i<(HQ?30:14);i++){const q=(t*1.8+seeded(seed+i))%1,a=seeded(seed+i+1)*TAU+q*4,r=(110*(1-q)+10)*u;streak([x+Math.cos(a)*r,y+Math.sin(a)*r*.7],[x+Math.cos(a-.5)*r*1.2,y+Math.sin(a-.5)*r*.84],(2+seeded(seed+i+2)*4)*u,i%3?'#5fd0ff':'#ffffff',q*k)}norm()})}),
  B(80,P('dpalm'),{g:66,h:3,j:'h2',big:2.6,blur:1,wave:0,out:atFoe((p,d)=>{waterSlash(p,d,.4,1.5);waterSlash(p,d,-.4,1.5,2.5,-4.2)},90)})],
 // 2: walk up, then circle them twice at a stroll while the hands never stop
 ()=>{const L=[B(140,walk(0),{g:200,y:0,oy:0,s:0})];
  [176,152,128,106].forEach((g_,i)=>L.push(B(180,walk(.16*(i+1)),{g:g_})));
  const N=28;for(let i=0;i<N;i++){const a=(i+1)/N*TAU*2,hand=i%2?'h2':'h1',w=walk(i*.115),m=[['jab','cross'],['hook','jab'],['bodyblow','palm']][i/5%3|0][i%2];
   const arm=i%2?{h1x:20,h1y:-122,h2x:124,h2y:m=='palm'?-104:-126,tr:18}:{h1x:124,h1y:m=='bodyblow'?-74:-130,h2x:22,h2y:-124,tr:10};
   L.push(B(Math.max(70,108-i*2),{...w,...arm,bx:8},{g:Math.cos(a)*80,s:Math.sin(a)*62,h:1,j:hand,big:1.35,blur:i>9?1:0,out:atFoe((p,d)=>fistFx(p,d,'#8fffd0',.8+i/60),70+(i*23)%55)}));
   if(i%7==3)L[L.length-1].in=U=>{const o=foe(U),c=pt(o,0,4);live(640,(k,t,seed)=>{const [x,y,u]=scr(c);add();for(let j=0;j<2;j++){const s=k*7+j*Math.PI;g.strokeStyle=j?'#ffffff':'#8fffd0';g.globalAlpha=(1-k)*.8;g.lineWidth=(5-j*2)*u;g.beginPath();g.ellipse(x,y,(92+k*34)*u,(34+k*12)*u,0,s,s+2.4);g.stroke()}g.globalAlpha=1;norm()})}}
  L.push(B(420,CALM,{g:92,s:0}),B(380,W_('cross'),{g:96,charge:'h1'}),
   B(70,P('cross'),{g:70,h:3,j:'h1',big:2.8,blur:1,out:atFoe((p,d)=>{fistFx(p,d,'#8fffd0',2.3);swipe(p,d,0,'#2fd090','#eafff6',2,420)},104)}));
  return L},
 // 3: settle far away, hand an inch off the air, and throw the air itself
 ()=>[B(420,CALM,{g:300,y:0,oy:0,s:0}),
  B(500,ONEIN,{g:300}),
  B(1150,ONEIN,{g:300,pc:1,charge:'h2'}),
  B(130,{...ONEIN,bx:-18,h2x:80},{g:300}),
  B(60,SNAP1,{g:300}),
  B(330,SNAP1,{g:300,proj:1,h:3,j:'h2'})]]);

// ---------- one-inch punch: a ball of compressed air ----------
PFX.freedom=function(P0){const {H:H0,L,a,u}=pGeo(P0,'h2'),t=P0.t,s=t/1000;
 if(P0.mode=='charge'){const cu=P0.cu,[x,y]=H0,gy=P0.f.scr.gy;shake=Math.max(shake,1+cu*5);add();
  for(let i=0;i<(HQ?52:24);i++){const q=(s*1.5+seeded(i))%1,an=seeded(i+1)*TAU,r=(30+seeded(i+2)*280)*u*(1-q),r2=r+(20+q*70)*u;streak([x+Math.cos(an)*r,y+Math.sin(an)*r*.8],[x+Math.cos(an+.12)*r2,y+Math.sin(an+.12)*r2*.8],(1+seeded(i+3)*3)*u,i%4?'#cfeaff':'#ffffff',q*cu)}
  glowAt(x,y,(30+cu*60)*u,(30+cu*60)*u,'#8fd0ff',cu*.8);glowAt(x,gy,(60+cu*160)*u,(14+cu*24)*u,'#8fd0ff',cu*.5);
  for(let i=0;i<3;i++){const q=1-(s*1.3+i/3)%1;g.strokeStyle='#e8f6ff';g.globalAlpha=(1-q)*cu*.8;g.lineWidth=2.4*u;g.beginPath();g.ellipse(x,y,q*120*u,q*120*u,0,0,TAU);g.stroke()}g.globalAlpha=1;norm();
  for(let i=0;i<10;i++){const q=(s*.8+seeded(i+9))%1;puffAt(x+(seeded(i+10)-.5)*420*u*(1-q),gy-q*q*(gy-y)*.8,(14+(1-q)*20)*u,SOIL[stage][1],.4*cu*q,i+s*3,i,.8)}
  warp(x,y,(30+cu*50)*u,34*u*cu,1.18,1);warp(x,y,(80+cu*70*(1-(s*2%1)))*u,22*u,1.07,1);return}
 const Tt=P0.travel,go=clamp(t/Tt),head=L*(go*.35+go*go*.65),fade=clamp(1-(t-Tt)/320),R=(48+go*46)*u;if(fade<=0)return;
 const c=Math.cos(a),q=Math.sin(a),at=d=>[H0[0]+c*d,H0[1]+q*d];
 // shock rings left standing in the air behind the shell
 for(let i=0;i<8;i++){const d=L*i/8+20*u;if(d>head)continue;const age=(head-d)/L+Math.max(0,t-Tt)/300,al=clamp(1-age*1.25)*fade;if(!al)continue;const [x,y]=at(d),r=R*(.5+age*1.9);
  g.save();g.translate(x,y);g.rotate(a);add();for(const [w,al2,col] of [[14,.16,'#8fd0ff'],[2.2,.8,'#ffffff']]){g.strokeStyle=col;g.globalAlpha=al*al2;g.lineWidth=w*u*(1-age*.5);g.beginPath();g.ellipse(0,0,r*.3,r,0,0,TAU);g.stroke()}g.restore();warp(x,y,r*.8,18*u,1.07,1)}
 const [hx,hy]=at(head);g.save();g.translate(H0[0],H0[1]);g.rotate(a);add();
 const tail=Math.max(0,head-340*u);
 for(let i=0;i<(HQ?34:16);i++){const off=(seeded(i)-.5)*R*1.9,x0=tail+seeded(i+1)*(head-tail);streak([x0+110*u,off*.8],[x0-90*u*seeded(i+2),off*1.25],(1.5+seeded(i+3)*4)*u,i%3?'#bfe4ff':'#ffffff',.7*fade)}
 glowAt(head,0,R*2,R*1.7,'#8fd0ff',.55*fade);
 for(const [r,w,col,al] of [[1.25,44,'#6fb8ff',.3],[1.08,24,'#bfe4ff',.6],[1,9,'#ffffff',.95]]){crescent(head-R*.5,0,R*r,R*r,0,-1.65,1.65,w*u,col,al*fade)}
 norm();for(let i=0;i<14;i++){const off=(seeded(i+20)-.5)*R*1.5,x=head-(20+seeded(i+21)*150)*u;puffAt(x,off,(20+seeded(i+22)*30)*u,'#e8f2fa',.26*fade,i+s*9,i)}
 g.restore();warp(hx,hy,R*1.15,40*u,1.16,1);
 const S=P0.f.scr,d=c>0?1:-1;for(let i=0;i<14;i++){const x=S.x+d*Math.abs(c*head)*(i/14),age=go-i/14*.8;if(age<=0)continue;puffAt(x+(seeded(i+30)-.5)*30*u,S.gy-age*44*u,(16+age*46)*u,SOIL[stage][1],.5*clamp(1-age)*fade,i+s*2,i,.75)}
 shake=Math.max(shake,14*fade)};

// ---------- finishers ----------
const {contact,ground,blade}=window.SPECIALS;
const fin=(k,n,paint)=>{(FX2[k]=FX2[k]||[])[n]=(q,e,t)=>{g.save();g.lineCap=g.lineJoin='round';const f=clamp((1.5-t)*1.6);paint(e,t,e.u,f);g.restore();if(HQ&&t<.6)bloom(.14*(1-t/.6))}};
const dim=(col,a)=>{if(a<=.01)return;g.globalAlpha=clamp(a);g.fillStyle=col;g.fillRect(-2*W,-2*H,5*W,5*H);g.globalAlpha=1};
// streaks thrown forward in a cone, the way the blow was travelling
const cone=(e,t,col,n,spread,len,seed=0)=>{const u=e.u,f=clamp(1-t*1.7);if(!f)return;add();for(let i=0;i<n;i++){const an=(e.d>0?0:Math.PI)+(seeded(seed+i)-.5)*spread,r0=(30+t*(500+seeded(seed+i+1)*900))*u,r1=r0+len*u*(.4+seeded(seed+i+2))*(1-t);
  streak([e.x+Math.cos(an)*r1,e.y+Math.sin(an)*r1],[e.x+Math.cos(an)*r0,e.y+Math.sin(an)*r0],(2+seeded(seed+i+3)*9)*u,i%3?col:'#ffffff',f)}norm()};

fin('sepak',0,(e,t,u,f)=>{contact(e,t,'#ff8a1f','#fff0c0',1.1,330);
 // the rotation unwinds into a spiral of hot air
 const go=ease(clamp(t*2.4));for(let i=0;i<4;i++)arcLight(e.x,e.y,(70+i*40+t*230)*u,(60+i*32+t*190)*u,-.35*e.d,i*1.57+go*5*e.d,i*1.57+go*5*e.d+2.3*e.d,(28-i*4)*u*clamp(1-t),'#ff7a10','#fff0c0',clamp(1-t*1.15));
 cone(e,t,'#ffb040',36,1.5,260,7);add();sparkSpray(e.x,e.y,u,t,{n:HQ?90:40,v:1500,col:'#ff9d2e',seed:5,floor:e.gy});norm();ground(e,t,1.1,340,14)});
fin('sepak',1,(e,t,u,f)=>{dim('#02061a',.62*clamp(t*14)*clamp(1.3-t));const fl=Math.floor(t*24),life=clamp(1.25-t);
 add();glowAt(e.x,e.gy,520*u,110*u,'#2f8fff',life*.9);glowAt(e.x,e.y,(230+t*200)*u,(260+t*160)*u,'#57b8ff',clamp(1-t*2));
 // the column from the sky
 for(let j=0;j<3;j++){const w=j?.55:1.5,M=boltPath(e.x+(j-1)*(j?110:0)*u,e.gy-1100*u,e.x,e.gy-4*u,150*u,fl*7+j*101);const al=life*(j?(seeded(fl+j)>.35?1:0):1);
  for(const [m,c,a] of [[46,'#1f6fff',.14],[20,'#3f9aff',.42],[8,'#cfe8ff',.95],[3,'#ffffff',1]])stroke(M,m*w*u*life,c,al*a)}
 // current crawling out along the floor
 for(let j=0;j<(HQ?11:6);j++){const an=j/11*TAU+seeded(j)*.5,L=(160+seeded(j+1)*330)*u*ease(clamp(t*3.4)),M=boltPath(e.x,e.gy,e.x+Math.cos(an)*L,e.gy+Math.sin(an)*L*.24,60*u,fl*13+j);
  stroke(M,9*u*life,'#2f8fff',life*.4);stroke(M,2.6*u*life,'#e8f6ff',life*(seeded(j+fl)>.25?1:.3))}
 if(t<.09){dim('#dff0ff',(.09-t)*8)}
 sparkSpray(e.x,e.y,u,t,{n:HQ?80:36,v:1400,col:'#57b8ff',core:'#ffffff',seed:11,floor:e.gy});norm();
 wave(e.x,e.gy,t/.8,600*u,u,.24,'#8fd0ff');wave(e.x,e.y,t/.6,330*u,u,1,'#e8f6ff');ground(e,t,1,300,16);smokeColumn(e.x,e.gy-20*u,u,t-.15,16,'#1c2233',200,160,3)});
fin('sepak',2,(e,t,u,f)=>{dim('#03101c',.45*clamp(t*14)*clamp(1.1-t));const a=clamp(1.5-t*1.35),open=ease(clamp(t*9));
 // the cut itself: one tall blade of wind standing where the kick passed
 add();for(const [w,c,al] of [[70,'#1f7fd0',.2],[30,'#4fc8ff',.5],[12,'#dff8ff',.9],[4,'#ffffff',1]]){g.globalAlpha=a*al;g.fillStyle=c;needle(e.x,e.gy-170*u,e.x+e.d*26*u,e.gy-170*u-520*u*open,w*u*a);needle(e.x,e.gy-170*u,e.x-e.d*10*u,e.gy-170*u+185*u*open,w*u*a)}g.globalAlpha=1;
 // two walls of compressed air peeling off the cut
 for(const s of [-1,1]){const x=e.x+s*(14+ease(clamp(t*1.5))*430)*u,h=(230*clamp(1-t*.9))*u;arcLight(x,e.gy-h*.55,50*u,h*.62,0,s>0?-1.45:Math.PI-1.45,s>0?1.45:Math.PI+1.45,30*u*a,'#2fa8ff','#e8fbff',a*.85)}
 for(let i=0;i<(HQ?40:18);i++){const s=seeded(i),x=e.x+(seeded(i+1)-.5)*(60+t*800)*u,y=e.gy-s*260*u-t*(120+seeded(i+2)*420)*u;streak([x,y-(30+seeded(i+3)*90)*u*(1-t*.6)],[x,y],(1.5+seeded(i+4)*3.5)*u,i%3?'#bfeeff':'#ffffff',clamp(1-t*1.4))}
 norm();contact(e,t,'#3fb8ff','#e8fbff',.8,300);ground(e,t,1.25,420,26);smokeColumn(e.x,e.gy,u,t-.08,14,SOIL[stage][0],170,260,9)});
fin('streetbox',0,(e,t,u,f)=>{contact(e,t,'#ff3a1a','#ffd8b0',1.35,380);
 // left and right, crossing at the point of contact
 const go=ease(clamp(t*7)),a=clamp(1-t*1.9);for(const s of [-1,1])blade(e.x-190*u*s,e.y-150*u,e.x-190*u*s+380*u*s*go,e.y-150*u+300*u*go,17*u,'#ff3a1a','#ffd8b0',a);
 cone(e,t,'#ff7a3a',52,1.1,340,3);add();sparkSpray(e.x,e.y,u,t,{n:HQ?70:32,dir:e.d>0?0:Math.PI,cone:1.3,v:1700,col:'#ff6a2a',seed:21,floor:e.gy});
 sparkSpray(e.x,e.y-20*u,u,t,{n:HQ?36:18,dir:e.d>0?-.5:Math.PI+.5,cone:1,v:900,grav:1800,col:'#cfe0ff',core:'#ffffff',seed:33,floor:e.gy});norm();ground(e,t,1.1,330,12)});
fin('streetbox',1,(e,t,u,f)=>{contact(e,t,'#6a7aff','#eef1ff',1,260);
 // everything goes out the front of the body
 for(let i=0;i<5;i++){const s=t-i*.045;if(s<0||s>.5)continue;const k=s/.5,x=e.x+e.d*(20+ease(k)*(150+i*90))*u,r=(30+i*22+k*80)*u;add();g.strokeStyle=i%2?'#ffffff':'#aab8ff';g.globalAlpha=(1-k);g.lineWidth=(9-i)*u*(1-k);g.beginPath();g.ellipse(x,e.y,r*.34,r,0,0,TAU);g.stroke();g.globalAlpha=1;norm();warp(x,e.y,r*.8,22*u*(1-k),1.08,1)}
 cone(e,t,'#aab8ff',60,.75,430,41);add();sparkSpray(e.x,e.y,u,t,{n:HQ?60:28,dir:e.d>0?0:Math.PI,cone:.7,v:2000,grav:500,col:'#8a9aff',core:'#ffffff',seed:43,floor:e.gy});norm();ground(e,t,.9,300,10)});
fin('streetbox',2,(e,t,u,f)=>{
 // the barrage replays as a cluster of hits before the floor gives
 for(let i=0;i<12;i++){const s=t-i*.022;if(s<0||s>.22)continue;const k=s/.22,x=e.x+(seeded(i+50)-.5)*190*u,y=e.y+(seeded(i+51)-.5)*150*u;add();glowAt(x,y,70*u,70*u,'#ffb000',1-k);g.globalAlpha=1-k;glint(x,y,(40+k*50)*u,i);g.globalAlpha=1;norm();wave(x,y,k,70*u,u,1,'#fff4c0')}
 contact(e,t,'#ff8a1a','#fff4c0',1.3,360);
 add();const a=clamp(1-t*1.6);for(const [w,c,al] of [[190,'#ff7a1a',.16],[90,'#ffb000',.35],[34,'#fff4c0',.7]]){g.fillStyle=c;g.globalAlpha=a*al;needle(e.x,e.gy,e.x,e.gy-760*u,w*u*(1-t*.6))}g.globalAlpha=1;
 sparkSpray(e.x,e.y,u,t,{n:HQ?90:40,v:1500,col:'#ffb000',seed:57,floor:e.gy});norm();ground(e,t,1.35,420,24);smokeColumn(e.x,e.gy,u,t-.12,14,'#4a4038',180,220,13)});
// water: a crown that leaps up, then rain
function splash(e,t,u,size,seed){const f=clamp(1.5-t);
 for(let i=0;i<(HQ?110:48);i++){const vx=(seeded(seed+i)-.5)*1100*size,vy=-(220+seeded(seed+i+1)*900)*size,life=.45+seeded(seed+i+2)*.8;if(t>life)continue;const at=s=>[e.x+vx*s*u,Math.min(e.gy,e.y+(vy*s+1150*s*s)*u)],H1=at(t),T1=at(Math.max(0,t-.035)),w=(2+seeded(seed+i+3)*6)*u,al=1-t/life;
  streak(H1,T1,w*1.7,'#1c8fd8',al*.75);add();streak(H1,T1,w*.6,'#e8fbff',al);norm()}
 for(let i=0;i<22;i++){const an=i/22*TAU,r=(40+ease(clamp(t*2.2))*250*size)*u;puffAt(e.x+Math.cos(an)*r,e.gy+Math.sin(an)*r*.24-Math.sin(clamp(t*1.6)*3.14)*(50+seeded(seed+i+9)*90)*u,(26+t*40)*u,i%3?'#bfeaff':'#ffffff',.5*clamp(1-t*.95),i+t*3,i)}
 add();for(let i=0;i<4;i++){const q=clamp((t-i*.12)*1.2);if(q>0&&q<1){g.strokeStyle=i%2?'#ffffff':'#4fc8ff';g.globalAlpha=(1-q)*.8*f;g.lineWidth=(6-i)*u*(1-q);g.beginPath();g.ellipse(e.x,e.gy,ease(q)*520*size*u,ease(q)*120*size*u,0,0,TAU);g.stroke()}}g.globalAlpha=1;norm()}
fin('freedom',0,(e,t,u,f)=>{dim('#021424',.4*clamp(t*10)*clamp(1.2-t));add();glowAt(e.x,e.y,340*u,300*u,'#2fbfff',clamp(1-t*1.6)*.9);glowAt(e.x,e.gy,460*u,90*u,'#1c8fd8',clamp(1.3-t));norm();
 const go=ease(clamp(t*3.4)),a=clamp(1.6-t*1.5);g.save();g.translate(e.x,e.y);g.scale(e.d,1);
 for(let i=0;i<3;i++){const r=(110+i*55+go*110)*u,s=-2.6+i*.5+go*2.2;crescent(0,0,r,r*.75,-.25+i*.2,s,s+3.1,(64-i*14)*u*a,i?'#1c8fd8':'#0b5fa8',a*.7);add();crescent(0,0,r+14*u,r*.75+10*u,-.25+i*.2,s,s+3.1,(17-i*3)*u,'#bfeaff',a*.9);norm()}g.restore();
 splash(e,t,u,1.15,61);contact(e,t,'#2fbfff','#e8fbff',.75,330);dustRing(e.x,e.gy,u,t,200,10,'#bfeaff',4)});
fin('freedom',1,(e,t,u,f)=>{dim('#01140e',.35*clamp(t*10)*clamp(1.1-t));
 // two rings of motion left over from the walk, closing into one blow
 add();for(let i=0;i<2;i++){const k=clamp(t*2.2-i*.15),r=(230*(1-ease(k))+40)*u,al=clamp(1-t*2);for(let j=0;j<3;j++){g.strokeStyle=j?'#8fffd0':'#ffffff';g.globalAlpha=al;g.lineWidth=(7-j*2)*u;g.beginPath();g.ellipse(e.x,e.y+i*60*u-20*u,r*1.3,r*.45,0,t*14+j*2.1+i*3,t*14+j*2.1+i*3+1.5);g.stroke()}}g.globalAlpha=1;norm();
 contact(e,t,'#2fd090','#eafff6',1.15,330);cone(e,t,'#8fffd0',40,1,300,71);add();sparkSpray(e.x,e.y,u,t,{n:HQ?60:28,v:1300,col:'#8fffd0',core:'#ffffff',seed:73,floor:e.gy});norm();ground(e,t,1,310,10)});
fin('freedom',2,(e,t,u,f)=>{
 // the compressed air lets go: vapour shell, rings, everything loose blown downrange
 const k=clamp(t/.55),r=(50+ease(k)*330)*u;
 if(k<1){for(let i=0;i<(HQ?42:20);i++){const an=i/(HQ?42:20)*TAU;puffAt(e.x+Math.cos(an)*r+e.d*ease(k)*90*u,e.y+Math.sin(an)*r*.86,(30+k*56)*u,i%3?'#eef6fc':'#bcd4e6',.55*(1-k),i+t*2,i)}}
 for(let i=0;i<4;i++)wave(e.x+e.d*i*40*u,e.y,(t-i*.07)/.75,(230+i*130)*u,u,1,i%2?'#bfe4ff':'#ffffff');
 add();glowAt(e.x,e.y,240*u,240*u,'#bfe4ff',clamp(1-t*3.2));if(t<.25){g.globalAlpha=1-t*4;glint(e.x,e.y,(260+t*500)*u,t*2);g.globalAlpha=1}norm();
 cone(e,t,'#bfe4ff',70,1.25,480,83);ground(e,t,1.3,440,28);smokeColumn(e.x+e.d*70*u,e.gy,u,t-.05,18,SOIL[stage][1],110,340,85)});

// ================= shared: fire palettes, and a drawn dragon =================
const mkFl=P=>(x,y,r,age,a,i)=>{const n=clamp(age)*(P.length-1.001),j=n|0,f=n-j;puffAt(x,y,r,P[j],a*(1-f),i*2.4+age*2,i);puffAt(x,y,r,P[j+1],a*f,i*2.4+age*2,i)};
const rfl=mkFl(['#fff2d0','#ff8a5a','#e0122e','#7a0a22','#240410']),pfl=mkFl(['#fff4ff','#ff9cf6','#b43cff','#5a14b4','#1a0640']);
const DPAL={
 blue:{d:'#06306b',m:'#1b78d6',l:'#7fd8ff',b:'#e6f8ff',gl:'#2fbfff',eye:'#fff6a0'},
 crim:{d:'#32050e',m:'#c4122f',l:'#ff8a5a',b:'#ffe2c0',gl:'#ff3a2a',eye:'#fff0a0'},
 purp:{d:'#18053a',m:'#6a1fd0',l:'#d08cff',b:'#fff0ff',gl:'#b43cff',eye:'#ffd8ff'}};
// spine runs tail -> head in screen space. w = thickest part of the body. Drawn as layered ribbons, scale chevrons, dorsal spikes and a full head.
function drawDragon(S,w,pal,a,t){const N=S.length-1;if(N<4||a<=.01||w<1)return;
 const nr=[],wd=[];let sy=0;
 for(let i=0;i<=N;i++){const p0=S[Math.max(0,i-1)],p1=S[Math.min(N,i+1)],dx=p1[0]-p0[0],dy=p1[1]-p0[1],l=Math.hypot(dx,dy)||1;nr.push([-dy/l,dx/l,dx/l,dy/l]);sy+=dx/l;
  const q=i/N;wd.push(w*(.05+.95*Math.sin(Math.min(1,q/.55)*Math.PI/2))*(q>.55?1-(q-.55)*.62:1))}
 const sg=nr.reduce((s,n)=>s+n[1],0)>=0?1:-1; // normal that points down the screen = belly side
 const side=(k,off)=>S.map((p,i)=>[p[0]+nr[i][0]*sg*(wd[i]*k+wd[i]*off),p[1]+nr[i][1]*sg*(wd[i]*k+wd[i]*off)]);
 const band=(k0,k1,col,al)=>{const A=side(k0,0),B=side(k1,0);g.globalAlpha=clamp(a*al);g.fillStyle=col;g.beginPath();for(const p of A)g.lineTo(p[0],p[1]);for(let i=B.length-1;i>=0;i--)g.lineTo(B[i][0],B[i][1]);g.closePath();g.fill()};
 g.save();g.lineCap=g.lineJoin='round';
 // body: dark core, blue flank, bright back edge, pale belly
 band(-1,1,pal.d,1);band(-.82,.5,pal.m,1);band(-.78,-.2,pal.l,.45);band(.5,.98,pal.b,.8);band(.3,.5,pal.l,.5);
 // scales
 g.strokeStyle=pal.l;g.lineWidth=Math.max(.6,w*.045);for(let i=3;i<N-2;i+=2){const p=S[i],n=nr[i],ww=wd[i]*.78;g.globalAlpha=a*.34;g.beginPath();g.moveTo(p[0]-n[0]*sg*ww,p[1]-n[1]*sg*ww);g.lineTo(p[0]+n[2]*ww*.5,p[1]+n[3]*ww*.5);g.lineTo(p[0]+n[0]*sg*ww,p[1]+n[1]*sg*ww);g.stroke()}
 // dorsal spikes, leaning back toward the tail
 for(let i=5;i<N-4;i+=2){const p=S[i],n=nr[i],ww=wd[i],L=ww*(.55+.3*Math.sin(i*.9+t*3));const bx=p[0]-n[0]*sg*ww*.92,by=p[1]-n[1]*sg*ww*.92;
  g.globalAlpha=a;g.fillStyle=pal.m;g.beginPath();g.moveTo(bx+n[2]*ww*.32,by+n[3]*ww*.32);g.lineTo(bx-n[2]*(ww*.55)-n[0]*sg*L,by-n[3]*(ww*.55)-n[1]*sg*L);g.lineTo(bx-n[2]*ww*.32,by-n[3]*ww*.32);g.closePath();g.fill();
  g.globalAlpha=a*.7;g.strokeStyle=pal.b;g.lineWidth=Math.max(.5,w*.02);g.stroke()}
 // claws: two small hooked legs
 for(const q of [.34,.62]){const i=Math.round(N*q),p=S[i],n=nr[i],ww=wd[i],sw=Math.sin(t*9+q*9)*.25;g.strokeStyle=pal.d;g.lineWidth=ww*.3;g.globalAlpha=a;g.beginPath();g.moveTo(p[0]+n[0]*sg*ww*.8,p[1]+n[1]*sg*ww*.8);g.quadraticCurveTo(p[0]+n[0]*sg*ww*1.5-n[2]*ww*.3,p[1]+n[1]*sg*ww*1.5-n[3]*ww*.3,p[0]+n[0]*sg*ww*(1.9+sw)+n[2]*ww*.2,p[1]+n[1]*sg*ww*(1.9+sw)+n[3]*ww*.2);g.stroke();
  g.strokeStyle=pal.b;g.lineWidth=ww*.08;g.stroke()}
 // glow follows the body
 add();for(let i=0;i<=N;i+=4)glowAt(S[i][0],S[i][1],wd[i]*2.2,wd[i]*2.2,pal.gl,a*.22);norm();
 // head
 const H=S[N],T=nr[N],ang=Math.atan2(T[3],T[2]),s=w/34,fl=sg;g.save();g.translate(H[0],H[1]);g.rotate(ang);g.scale(s,s*(Math.cos(ang)<0?-1:1)*1);
 const wob=Math.sin(t*7)*.05;
 // whiskers and mane stream backward
 for(const m of [-1,1]){g.strokeStyle=pal.l;g.lineWidth=2.4;g.globalAlpha=a*.85;g.beginPath();g.moveTo(54,m*3);g.bezierCurveTo(30,m*30,-30,m*(34+Math.sin(t*6+m)*10),-120,m*(14+Math.sin(t*5+m*2)*22));g.stroke()}
 g.fillStyle=pal.m;g.globalAlpha=a;for(let i=0;i<6;i++){const x=-6-i*13,y0=-16-i*.6;g.beginPath();g.moveTo(x+10,y0);g.quadraticCurveTo(x-6,y0-18-i*3,x-26,y0-14-i*5+Math.sin(t*8+i)*4);g.quadraticCurveTo(x-8,y0-6,x-4,y0+2);g.fill()}
 // horns
 for(const [ox,oy,k] of [[-8,-18,1],[-2,-20,.7]]){g.strokeStyle=pal.b;g.lineWidth=7*k;g.globalAlpha=a;g.beginPath();g.moveTo(ox,oy);g.bezierCurveTo(ox-24,oy-18,ox-52,oy-22,ox-76,oy-48);g.stroke();g.strokeStyle=pal.l;g.lineWidth=3*k;g.stroke();g.strokeStyle=pal.d;g.lineWidth=7*k;g.globalAlpha=a*.5;g.beginPath();g.moveTo(ox,oy+1);g.lineTo(ox-14,oy-6);g.stroke()}
 // lower jaw, opening and closing
 g.save();g.translate(-2,6);g.rotate(.3+Math.sin(t*6)*.08+wob);g.fillStyle=pal.d;g.globalAlpha=a;g.beginPath();g.moveTo(0,0);g.lineTo(54,4);g.lineTo(60,10);g.lineTo(30,16);g.lineTo(2,12);g.closePath();g.fill();g.fillStyle=pal.b;for(let i=0;i<4;i++){g.beginPath();g.moveTo(14+i*11,3);g.lineTo(18+i*11,-6);g.lineTo(22+i*11,3);g.fill()}g.restore();
 // skull and snout
 g.fillStyle=pal.d;g.globalAlpha=a;g.beginPath();g.moveTo(-26,-14);g.bezierCurveTo(-8,-30,26,-26,48,-14);g.lineTo(66,-8);g.quadraticCurveTo(70,-2,62,4);g.lineTo(20,8);g.lineTo(-24,12);g.closePath();g.fill();
 g.fillStyle=pal.m;g.beginPath();g.moveTo(-22,-12);g.bezierCurveTo(-4,-26,24,-22,46,-12);g.lineTo(62,-6);g.lineTo(18,0);g.lineTo(-20,6);g.closePath();g.fill();
 g.fillStyle=pal.l;g.globalAlpha=a*.55;g.beginPath();g.moveTo(-14,-14);g.bezierCurveTo(4,-24,26,-20,44,-12);g.lineTo(30,-10);g.bezierCurveTo(10,-14,-4,-12,-14,-6);g.fill();
 g.fillStyle=pal.b;g.globalAlpha=a;for(let i=0;i<4;i++){g.beginPath();g.moveTo(18+i*11,4);g.lineTo(22+i*11,13);g.lineTo(26+i*11,4);g.fill()}
 // nostril and eye
 g.fillStyle=pal.d;g.beginPath();g.arc(58,-4,2.2,0,TAU);g.fill();
 add();glowAt(10,-10,22,22,pal.eye,a*.9);glowAt(66,2,40,26,pal.gl,a*.6);g.fillStyle=pal.eye;g.globalAlpha=a;g.beginPath();g.moveTo(2,-9);g.quadraticCurveTo(12,-18,22,-9);g.quadraticCurveTo(12,-7,2,-9);g.fill();norm();
 g.fillStyle='#ffffff';g.globalAlpha=a;g.beginPath();g.ellipse(13,-10,2,3,0,0,TAU);g.fill();
 g.restore();g.restore();g.globalAlpha=1}
// a dragon that runs from stage point a to b, a long body undulating behind its head
function dragonLive(a,b,o={}){const {pal=DPAL.blue,len=720,thick=40,life=760,amp=70,waves=1.7,run=.62,over=.45}=o;
 live(life,(k,t,seed)=>{const [x0,y0,u]=scr(a),[x1,y1]=scr(b),dx=x1-x0,dy=y1-y0,D=Math.hypot(dx,dy)||1,ux=dx/D,uy=dy/D,nx=-uy,ny=ux,L=len*u/D,
   sh=ease(clamp(k/run))*(1+over),al=clamp(k*9)*clamp(1-(k-run)*2.6),N=HQ?44:26,S=[];
  for(let i=0;i<=N;i++){const s=sh-L*(1-i/N),env=Math.sin(Math.PI*clamp(s*.9+.05)),w=Math.sin(s*waves*TAU-t*9+seed)*amp*u*(.35+.65*env);
   S.push([x0+dx*s+nx*w,y0+dy*s+ny*w])}
  const hd=S[N];add();glowAt(hd[0],hd[1],thick*u*3,thick*u*3,pal.gl,al*.5);norm();
  drawDragon(S,thick*u,pal,al,t);
  // spray thrown off the head
  add();sparkSpray(hd[0],hd[1],u,t,{n:HQ?22:10,dir:Math.atan2(dy,dx),cone:2.4,v:600,life:.5,col:pal.l,core:'#ffffff',seed});norm()})}
// a dragon standing up out of the floor, for finishers
function riseDragon(e,t,u,pal,len,lean=1,seed=0,wd=36){if(t<=0)return;const N=HQ?44:26,rise=ease(clamp(t*2.3)),hh=len*u*rise,S=[],a=clamp(1.9-t*1.4);if(a<=.01)return;
 for(let i=0;i<=N;i++){const q=i/N,sw=Math.sin(q*TAU*1.35-t*8+seed)*(46+30*q)*u*q,curl=Math.max(0,t-.45)*q*q*260*u*lean;S.push([e.x+sw+e.d*curl+e.d*q*q*60*u*lean,e.gy-q*hh+Math.sin(q*3.1)*0])}
 drawDragon(S,wd*u,pal,a,t)}
// triple claw marks: three parallel rakes with fire along them
function clawFx(p,dir,col,lite,fire,size=1,life=380,tilt=.55){live(life,(k,t,seed)=>{const [x,y,u]=scr(p),go=ease(clamp(k*3.4)),f=1-k*k,c=Math.cos(tilt),s_=Math.sin(tilt),Z=u*size;
  const at=(xx,oy)=>[x+dir*(xx*c+oy*s_)*Z,y+(-xx*s_+oy*c)*Z];
  for(let i=-1;i<=1;i++){const oy=i*26,x0=-120,x1=-120+250*go,sx=Math.max(x0,-120+250*clamp(k*2.2-.25));if(x1-sx<2)continue;
   const H=at(x1,oy),T=at(sx,oy);add();for(const [w,col2,al] of [[22,col,.25],[10,col,.6],[4,lite,.95],[1.6,'#ffffff',1]])streak(H,T,w*Z*(1-k*.4),col2,f*al);norm();
   for(let j=0;j<4;j++){const q=seeded(seed+i*7+j+3),P=at(sx+(x1-sx)*q,oy);fire(P[0],P[1]-k*50*Z*q,(14+q*18)*Z,.1+k*.6,.85*f,i*4+j)}}
  add();glowAt(x,y,90*Z,60*Z,col,clamp(1-k*2)*.8);norm();warp(x,y,60*Z+k*80*Z,30*u*(1-k),1.08,1)})}

// ================= ONI: the Street Fighter school. Fireball, rising dragon fist, raging demon =================
const SFS={by:26,tr:8,hx:6,h1x:30,h1y:-132,h2x:58,h2y:-112,f1x:-56,f2x:50},
 SFAIR={by:-14,tr:-10,h1x:-40,h1y:-120,h2x:40,h2y:-126,f1x:-26,f1y:-50,f2x:44,f2y:-40},
 RAISE={by:28,tr:-10,bx:-8,h1x:-50,h1y:-110,h2x:26,h2y:-228,h2r:-90,f1x:-52,f2x:44};
const hf=(col='#ff3a2a',big=1)=>atFoe((p,d)=>fistFx(p,d,col,big),90),
 kf=(tilt=.2,col='#e0122e',lite='#ffd8b8',sz=1.2)=>atFoe((p,d)=>swipe(p,d,tilt,col,lite,sz,280),90),
 cutO=(m,g_,s_,y_,h,col,o={})=>[B(70,wind(m),{g:g_,s:s_,y:y_,hide:1,in:gone(col)}),B(52,strikeOf(m)[1],{g:g_,s:s_,y:y_,h,j:J(m),blur:1,...o})],
 shot=(m,g_,h,o={},a=90,b=50)=>[B(a,wind(m)),B(b,strikeOf(m)[1],{g:g_,h,j:J(m),blur:1,...o})];
function floorBurn(a,b,fl,life=1100,h=130){live(life,(k,t,seed)=>{const [x0,y0,u]=scr(a),[x1,y1]=scr(b),run=ease(clamp(k*3)),al=clamp(1.5-k*1.5);
  for(let i=0;i<(HQ?26:13);i++){const s=i/26,q=seeded(seed+i);if(s>run)continue;const age=clamp(((t*1.6+q)%1));const X=x0+(x1-x0)*s,Y=y0+(y1-y0)*s;fl(X+(q-.5)*30*u,Y-age*(60+q*h)*u,(24+q*22)*u*(1-age*.4),age,.85*al*(1-age*.4),i)}
  add();glowAt((x0+x1)/2,(y0+y1)/2,Math.abs(x1-x0)/2+60*u,40*u,'#ff3a2a',al*.5);norm()})}
function demonAura(U){const p=pt(U.f,0,0);live(1100,(k,t,seed)=>{const [x,y,u,gy]=scr(p);dim('#000000',.62*clamp(k*5)*clamp(1.15-k*.4));
  add();glowAt(x,gy,260*u,40*u,'#e0122e',.9);norm();
  for(let i=0;i<(HQ?34:16);i++){const age=(t*1.3+seeded(seed+i))%1;rfl(x+(seeded(seed+i+1)-.5)*130*u,gy-age*300*u,(30+seeded(seed+i+2)*26)*u*(1-age*.4),age*.9,.9*(1-age),i)}
  add();for(let i=0;i<14;i++){const an=seeded(seed+i+40)*TAU+t*3,L=(90+k*170)*u;streak([x+Math.cos(an)*L*.3,y-70*u+Math.sin(an)*L*.2],[x+Math.cos(an)*L,y-70*u+Math.sin(an)*L*.55],(1.5+seeded(seed+i)*2)*u,i%3?'#ff3a2a':'#ffe9d0',clamp(k*3))}norm();
  shake=Math.max(shake,2+k*5)})}
// Gou Hadoken: the charge in cupped hands, then a fireball that crosses the stage
function oniCharge(P){const f=P.f,S=f.scr,u=S.sc,cu=P.cu,t=P.t/1000,[x,y]=pHand(f,'mid'),r=(9+Math.pow(cu,1.3)*52)*u,fl=P.t/60|0;
 shake=Math.max(shake,1.5+cu*5);g.save();add();
 glowAt(S.x,S.gy,(80+200*cu)*u,(18+38*cu)*u,'#9a0a22',.8*cu+.1);
 for(let i=0;i<3;i++){const q=(t*.9+i/3)%1;g.strokeStyle='#ff4a3a';g.globalAlpha=(1-q)*.55*cu;g.lineWidth=2.5*u;g.beginPath();g.ellipse(S.x,S.gy,ease(q)*240*u,ease(q)*240*u*.24,0,0,TAU);g.stroke()}
 g.globalAlpha=1;
 // the dark power of murder: flame licking up around the whole body
 for(let i=0;i<(HQ?28:14);i++){const age=(t*1.2+seeded(i))%1,xx=S.x+(seeded(i+1)-.5)*120*u,yy=S.gy-age*250*u;rfl(xx,yy,(26+seeded(i+2)*22)*u*(1-age*.5),age*.9,.8*cu*(1-age),i)}
 for(let i=0;i<(HQ?36:22);i++){const ph=(t*1.1+seeded(i+60))%1,ph2=Math.max(0,ph-.07),sp=i%2?1:-1,R0=(40+seeded(i+61)*260)*u,an0=seeded(i+62)*TAU,
   R=R0*Math.pow(1-ph,1.4)+r*.6,an=an0+ph*2.4*sp,R2=R0*Math.pow(1-ph2,1.4)+r*.6,an2=an0+ph2*2.4*sp;
  streak([x+Math.cos(an)*R,y+Math.sin(an)*R*.78],[x+Math.cos(an2)*R2,y+Math.sin(an2)*R2*.78],(1.4+seeded(i+63)*2.2)*u,i%3?'#ff5a3c':'#ffe9d0',Math.min(1,ph*4)*(.3+cu*.7))}
 glowAt(x,y,r*3.4,r*3.4,'#7a0a22',.6);glowAt(x,y,r*2.1,r*2.1,'#ff3a2a',.8);
 for(let i=0;i<6;i++){const a=t*(4+i*.6)*(i%2?1:-1)+i*1.2;rfl(x+Math.cos(a)*r*.4,y+Math.sin(a)*r*.34,r*(.8+seeded(i)*.3),.1+seeded(i+9)*.5,.7,i)}
 glowAt(x,y,r*.9,r*.9,'#ffd0b0',.9);glowAt(x,y,r*.45,r*.45,'#ffffff',.9);
 if(cu>.2){g.lineJoin='round';for(let i=0;i<5;i++){const an=seeded(i+fl*7)*TAU,Ls=r*(1.5+seeded(i+fl)*1.6),Bt=boltPath(x,y,x+Math.cos(an)*Ls,y+Math.sin(an)*Ls*.8,14*u,fl*11+i);
  for(const [w,col,al] of [[6,'#e0122e',.4],[2,'#ffe9d0',.95]]){g.strokeStyle=col;g.globalAlpha=al;g.lineWidth=w*u;strokePath(Bt)}}g.globalAlpha=1}
 g.restore()}
function oniFire(P){const {H:H0,L,a,u}=pGeo(P,'mid'),t=P.t,Tt=P.travel,p=clamp(t/Tt),pos=L*Math.pow(p,1.12),A=t<Tt?1:clamp(1-(t-Tt)/240);if(A<=.01)return;
 const ca=Math.cos(a),sa=Math.sin(a),nx=-sa,ny=ca,hx=H0[0]+ca*pos,hy=H0[1]+sa*pos,R0=(50+10*Math.sin(t*.05))*u;
 g.save();floorLight(P,'#c4122f',.6*A);add();
 for(let i=0;i<(HQ?52:30);i++){const s=i/52,d=s*Math.min(pos+30*u,420*u),w=Math.sin(t*.025+i*1.1)*12*u*s;rfl(hx-ca*d+nx*w,hy-sa*d+ny*w,R0*(1-s*.62),.05+s*.8,(1-s*.8)*A*.95,i)}
 glowAt(hx,hy,R0*3.4,R0*3.4,'#a3081f',A*.7);
 for(let i=0;i<8;i++){const an=t*.012*(i%2?1:-1)+i*.8;rfl(hx+Math.cos(an)*R0*.3,hy+Math.sin(an)*R0*.3,R0*(.9+seeded(i)*.2),.05+seeded(i+5)*.3,.9*A,i+40)}
 glowAt(hx,hy,R0*1.2,R0*1.2,'#ffb090',A*.9);glowAt(hx,hy,R0*.6,R0*.6,'#ffffff',A);
 g.lineJoin='round';const fl=t/45|0;for(let i=0;i<4;i++){const an=seeded(i+fl*5)*TAU,Bt=boltPath(hx,hy,hx+Math.cos(an)*R0*2.2,hy+Math.sin(an)*R0*1.8,10*u,fl*7+i);for(const [w,col,al] of [[5,'#e0122e',.4],[1.6,'#ffe9d0',.95]]){g.strokeStyle=col;g.globalAlpha=al*A;g.lineWidth=w*u;strokePath(Bt)}}
 g.globalAlpha=1;norm();for(let i=0;i<9;i++)puffAt(hx-ca*(R0+i*38*u),hy-sa*(R0+i*38*u)-i*5*u,(24+i*4)*u,'#1a0410',.34*(1-i/9)*A,i,i);
 g.restore()}
PFX.oni=P=>P.mode=='charge'?oniCharge(P):oniFire(P);

SET.oni=dk('oni',['Gou Hadoken','Gou Shoryuken','Raging Demon'],['#e0122e','#ff6a1a','#c4122f'],['#ffd8c0','#fff0c0','#ff9a8a'],[
 ()=>[B(420,SFS,{g:190,s:0,y:0,oy:0}),
  ...shot('jab',76,1,{out:hf()},100,60),...shot('cross',70,1,{out:hf('#ff3a2a',1.2)},90,55),...shot('roundhouse',84,2,{big:1.5,out:kf(-.5)},110,60),
  B(120,SFAIR,{g:240,y:60,oy:0,blur:1}),B(120,SFS,{g:330,y:0}),
  B(1000,SEQ.hadoken[0][1],{g:330,pc:1,charge:'h2'}),B(110,SEQ.hadoken[1][1],{g:330}),
  B(60,SEQ.hadoken[2][1],{g:330}),B(330,SEQ.hadoken[2][1],{g:330,proj:1,h:3,j:'h2'})],
 ()=>[B(420,SFS,{g:200,s:0,y:0,oy:0}),
  ...cutO('jab',82,0,0,1,'#e0122e',{out:hf()}),...shot('cross',70,1,{out:hf('#ff3a2a',1.2)},80,50),...shot('kick',80,1,{out:kf(.2)},90,55),
  B(110,wind('shoryu'),{g:66}),
  B(80,strikeOf('shoryu')[1],{g:58,y:30,oy:80,h:2,j:'h2',big:1.8,blur:1,out:atFoe((p,d)=>{swipe(p,d,-1.3,'#ff3a2a','#ffe9d0',1.9,420);fistFx(p,d,'#ff2a1a',1.5)},100)}),
  B(150,SFAIR,{g:52,y:120,oy:190}),
  B(90,SEQ.tatsu[0][1],{g:62,y:150,oy:195}),
  ...[1,2,3].map(i=>B(60,SEQ.tatsu[i][1],{g:58,y:150,oy:195,h:1,j:'f2',blur:1,big:1.2,out:kf(.5*i-1,'#e0122e','#ffd8b8',1.3)})),
  B(160,SFAIR,{g:56,y:60,oy:130}),B(130,wind('shoryu'),{g:50,y:0,oy:70}),
  B(80,strikeOf('shoryu')[1],{g:44,y:30,oy:90,h:3,j:'h2',big:3.2,blur:1,out:atFoe((p,d)=>{swipe(p,d,-1.3,'#ff6a1a','#fff0c0',2.6,520);fistFx(p,d,'#ff6a1a',2)},110)})],
 ()=>{const L=[B(520,SFS,{g:220,s:0,y:0,oy:0}),
  B(1000,{by:34,tr:-6,h1x:-20,h1y:-96,h2x:20,h2y:-96,f1x:-56,f2x:48},{g:150,charge:'h2',in:demonAura}),
  ...cutO('jab',62,0,0,1,'#ff2a1a',{out:hf('#ff2a1a',1.1)}),...shot('kick',64,1,{out:kf(.2,'#ff2a1a','#ffd8b8',1)},60,40)];
  ['jab','cross','hook','kick','cross','hook','jab','kick'].forEach((m,i)=>L.push(B(Math.max(36,56-i*3),wind(m),{g:56,s:i%2?-14:14,blur:1}),B(28,P(m),{g:50,s:i%2?-14:14,h:1,j:J(m),blur:1,big:1.1,out:i%2?hf('#ff2a1a',1.2):kf(i*.3-1,'#ff2a1a','#ffe9d0',1)})));
  L.push(B(300,RAISE,{g:50,s:0,charge:'h2'}),B(90,SEQ.shoryu[3][1],{g:44,h:3,j:'h2',big:3.6,blur:1,crack:1,out:atFoe((p,d)=>{swipe(p,d,-1.3,'#ff2a1a','#ffe9d0',3,600);fistFx(p,d,'#ff2a1a',2.4)},100)}));
  return L}]);

fin('oni',0,(e,t,u,f)=>{dim('#1a0206',.4*clamp(t*12)*clamp(1.2-t));add();glowAt(e.x,e.y,380*u,320*u,'#e0122e',clamp(1-t*1.5)*.9);glowAt(e.x,e.gy,520*u,90*u,'#a3081f',clamp(1.3-t));norm();
 const rise=ease(clamp(t*3)),a=clamp(1.5-t*1.4);
 for(let i=0;i<(HQ?64:30);i++){const q=seeded(i),age=((t*1.25+q*.6)%1.15)/1.15,yy=e.gy-age*(330+seeded(i+1)*280)*u*rise,xx=e.x+(seeded(i+2)-.5)*(140+age*130)*u*(1-age*.3);rfl(xx,yy,(42+seeded(i+3)*42)*u*(1-age*.35),age,.85*a*(1-age*.4),i)}
 contact(e,t,'#ff2a3a','#ffe9d0',1.35,400);cone(e,t,'#ff6a4a',54,1.2,380,5);add();sparkSpray(e.x,e.y,u,t,{n:HQ?90:40,v:1500,col:'#ff6a3a',core:'#ffffff',seed:7,floor:e.gy});norm();
 wave(e.x,e.gy,t/.8,620*u,u,.24,'#ff6a4a');ground(e,t,1.3,430,24);smokeColumn(e.x,e.gy,u,t-.1,16,'#2a0a10',190,240,3)});
fin('oni',1,(e,t,u,f)=>{dim('#180604',.35*clamp(t*12)*clamp(1.1-t));
 add();glowAt(e.x,e.y,300*u,420*u,'#ff6a1a',clamp(1-t*1.4)*.8);norm();
 riseDragon(e,t,u,DPAL.crim,700,1,9,40);
 for(let i=0;i<(HQ?44:20);i++){const q=seeded(i+20),age=((t*1.4+q)%1),yy=e.gy-age*620*u,xx=e.x+Math.sin(age*9+q*6)*(60+age*80)*u;rfl(xx,yy,(30+q*28)*u*(1-age*.4),age,.8*clamp(1.4-t)*(1-age*.5),i)}
 contact(e,t,'#ff8a3a','#fff0c0',1.2,360);add();sparkSpray(e.x,e.gy,u,t,{n:HQ?70:30,dir:-Math.PI/2,cone:1.2,v:1700,col:'#ff8a3a',core:'#ffffff',seed:13,floor:e.gy});norm();ground(e,t,1.1,360,18)});
fin('oni',2,(e,t,u,f)=>{
 dim('#000000',.88*clamp(t*14)*clamp(1.35-t*.9));
 if(t<.9){const a=clamp(1-Math.abs(t-.28)*2.4);g.save();g.textAlign='center';g.textBaseline='middle';g.font='900 '+(430*u)+'px serif';add();g.globalAlpha=a*.45;g.fillStyle='#e0122e';g.fillText('天',e.x+4*u,e.y-30*u);g.fillText('天',e.x-4*u,e.y-30*u);g.globalAlpha=a;g.fillStyle='#ffe9d0';g.fillText('天',e.x,e.y-30*u);norm();g.restore()}
 const go=ease(clamp(t*8)),al=clamp(1.2-t*1.1);add();
 for(let i=0;i<7;i++){const an=-.6+i*.2+seeded(i)*.1,L=(520+seeded(i+1)*300)*u*go,x0=e.x-Math.cos(an)*L*.5,y0=e.y-Math.sin(an)*L*.5;streak([x0,y0],[x0+Math.cos(an)*L,y0+Math.sin(an)*L],(8+seeded(i+2)*10)*u*al,i%2?'#ff2a1a':'#ffe9d0',al*.85)}norm();
 contact(e,t,'#ff1a2a','#ffe9d0',1.7,500);for(let i=0;i<3;i++)wave(e.x,e.y,(t-i*.08)/.9,(380+i*200)*u,u,1,i%2?'#ff3a2a':'#ffffff');
 add();sparkSpray(e.x,e.y,u,t,{n:HQ?130:60,v:1900,col:'#ff2a2a',core:'#ffffff',seed:31,floor:e.gy});norm();ground(e,t,1.6,520,34);smokeColumn(e.x,e.gy,u,t-.1,18,'#120508',210,300,5)});

// ================= CLAW: the Yagami school. Purple and crimson flame, raking claws =================
const CST={by:20,tr:16,hx:14,hr:6,h1x:20,h1y:-84,h2x:58,h2y:-136,h2r:-30,f1x:-46,f2x:40},
 CAIR={by:-12,tr:-14,h1x:-30,h1y:-120,h2x:40,h2y:-126,f1x:-24,f1y:-50,f2x:40,f2y:-40},
 CRAISE={by:24,tr:-8,bx:-10,h1x:-40,h1y:-196,h1r:-90,h2x:30,h2y:-204,h2r:-90,f1x:-52,f2x:44};
const cf=(col='#9a2fe8',lite='#f0c8ff',fl=pfl,sz=1,tilt=.55)=>atFoe((p,d)=>clawFx(p,d,col,lite,fl,sz,400,tilt),90),
 cfc=(col,lite,fl,sz=1)=>atFoe((p,d)=>{clawFx(p,d,col,lite,fl,sz,420,.5);clawFx(p,-d,col,lite,fl,sz,420,-.5)},90);
const burnAt=(w,h=130)=>U=>{const o=foe(U);floorBurn(pt(U.f,0,0),pt(o,face(U)*w,0),pfl,1200,h)};
SET.claw=dk('claw',['Yami Barai','Kurenai Hana','Ya Otome'],['#9a2fe8','#e0122e','#b43cff'],['#f0c8ff','#ffd0c0','#ffe0ff'],[
 ()=>[B(420,CST,{g:200,s:0,y:0,oy:0}),
  ...cutO('claw',84,22,0,1,'#9a2fe8',{out:cf()}),...shot('ravage',72,2,{big:1.4,out:cfc('#9a2fe8','#f0c8ff',pfl)},90,70),
  ...cutO('claw',-80,-20,0,1,'#9a2fe8',{out:cf('#e0122e','#ffd0c0',rfl,1,.3)}),
  B(130,wind('kuzukaze'),{g:140,blur:1}),B(60,strikeOf('kuzukaze')[1],{g:58,h:2,j:'h2',big:1.6,blur:1,out:cf('#9a2fe8','#f0c8ff',pfl,1.3,.1)}),
  B(300,wind('yami'),{g:62,charge:'h2'}),B(140,SEQ.yami[1][1],{g:62}),
  B(70,strikeOf('yami')[1],{g:58,h:3,j:'h2',big:2.8,down:1,crack:2,in:burnAt(240)})],
 ()=>[B(380,CST,{g:210,s:0,y:0,oy:0}),
  ...cutO('claw',84,28,0,1,'#e0122e',{out:cf('#e0122e','#ffd0c0',rfl)}),...cutO('claw',-84,-28,0,1,'#e0122e',{out:cf('#e0122e','#ffd0c0',rfl,1,.3)}),
  ...cutO('ravage',80,0,0,2,'#e0122e',{big:1.5,out:cfc('#e0122e','#ffd0c0',rfl,1.1)}),
  B(110,wind('oniyaki'),{g:60}),B(70,strikeOf('oniyaki')[1],{g:56,y:40,oy:100,h:2,j:'h2',big:1.8,blur:1,out:cf('#9a2fe8','#f0c8ff',pfl,1.5,-.9)}),
  B(150,CAIR,{g:52,y:120,oy:200}),
  ...cutO('claw',72,26,130,1,'#e0122e',{oy:205,out:cf('#e0122e','#ffd0c0',rfl)}),...cutO('claw',-72,-26,130,1,'#9a2fe8',{oy:205,out:cf('#9a2fe8','#f0c8ff',pfl,1,.3)}),
  B(320,CRAISE,{g:50,y:150,oy:210,charge:'h2'}),
  B(80,SEQ.ravage[2][1],{g:44,y:150,oy:210,h:3,j:'h2',big:3,down:1,crack:1,out:cfc('#e0122e','#ffd0c0',rfl,2)})],
 ()=>[B(440,CST,{g:230,s:0,y:0,oy:0}),
  B(120,wind('kuzukaze'),{g:180,blur:1}),B(50,strikeOf('kuzukaze')[1],{g:70,h:1,j:'h2',blur:1,out:cf('#b43cff','#ffe0ff',pfl,1.3,.1)}),
  ...cutO('ravage',-80,24,0,2,'#b43cff',{out:cfc('#b43cff','#ffe0ff',pfl,1.2)}),
  B(120,wind('kuzukaze'),{g:170,s:0,blur:1}),B(50,strikeOf('kuzukaze')[1],{g:66,h:1,j:'h2',blur:1,out:cf('#e0122e','#ffd0c0',rfl,1.3,.1)}),
  B(900,CRAISE,{g:62,charge:'h2',in:U=>{const p=pt(U.f,0,0);live(1000,(k,t,seed)=>{const [x,y,u,gy]=scr(p);dim('#10021e',.45*clamp(k*6));add();glowAt(x,gy,260*u,44*u,'#b43cff',.9);norm();
    for(let i=0;i<(HQ?26:12);i++){const age=(t*1.4+seeded(seed+i))%1;pfl(x+(seeded(seed+i+1)-.5)*120*u,gy-age*260*u,(26+seeded(seed+i+2)*24)*u*(1-age*.4),age*.9,.9*(1-age),i)}
    shake=Math.max(shake,2+k*5)})}}),
  B(140,SEQ.yami[1][1],{g:62}),
  B(70,strikeOf('yami')[1],{g:58,h:3,j:'h2',big:3.2,down:1,crack:2,in:burnAt(260,170)})]]);
MINE.oni=MINE.claw=1;

fin('claw',0,(e,t,u,f)=>{dim('#10021e',.4*clamp(t*12)*clamp(1.2-t));add();glowAt(e.x,e.y,360*u,300*u,'#9a2fe8',clamp(1-t*1.5)*.9);glowAt(e.x,e.gy,560*u,90*u,'#5a14b4',clamp(1.3-t));norm();
 const go=ease(clamp(t*3.2));
 for(let k=0;k<11;k++){const s=(k-5)*80*u*go,hh=(160+seeded(k+4)*260)*u*clamp(go*1.4-Math.abs(k-5)*.06),life=clamp(1.5-t*1.2-Math.abs(k-5)*.03);
  for(let j=0;j<(HQ?9:5);j++){const age=((t*1.6+seeded(k*9+j))%1),yy=e.gy-age*hh,xx=e.x+s+(seeded(k*9+j+1)-.5)*40*u;pfl(xx,yy,(30+seeded(j+3)*20)*u*(1-age*.4),age,.85*life*(1-age*.5),k*9+j)}}
 contact(e,t,'#9a2fe8','#f0c8ff',1.3,400);add();sparkSpray(e.x,e.y,u,t,{n:HQ?90:40,v:1500,col:'#d08cff',core:'#ffffff',seed:17,floor:e.gy});norm();ground(e,t,1.3,430,24);smokeColumn(e.x,e.gy,u,t-.1,16,'#1a0a28',190,240,3)});
fin('claw',1,(e,t,u,f)=>{dim('#1a0206',.35*clamp(t*12)*clamp(1.1-t));add();glowAt(e.x,e.y,360*u,320*u,'#e0122e',clamp(1-t*1.5)*.85);norm();
 const go=ease(clamp(t*2.4)),a=clamp(1.5-t*1.3);
 for(let i=0;i<14;i++){const an=i/14*TAU+t*1.2,R=(60+go*400)*u*(.7+seeded(i)*.5),x=e.x+Math.cos(an)*R,y=e.y+Math.sin(an)*R*.7;
  g.save();g.translate(x,y);g.rotate(an+Math.PI/2);for(const [w,c,al] of [[1,'#7a0a22',.55],[.68,'#e0122e',.8],[.34,'#ffb090',.9]]){g.globalAlpha=a*al;g.fillStyle=c;g.beginPath();g.ellipse(0,0,30*u*w,(120-i%3*20)*u*w*(.4+go*.6),0,0,TAU);g.fill()}g.restore()}
 g.globalAlpha=1;
 for(let i=0;i<(HQ?30:14);i++){const age=((t*1.3+seeded(i))%1),an=seeded(i+3)*TAU,R=age*300*u;rfl(e.x+Math.cos(an)*R,e.y+Math.sin(an)*R*.6-age*80*u,(30+seeded(i+1)*24)*u,age,.8*a*(1-age*.5),i)}
 contact(e,t,'#e0122e','#ffe9d0',1.35,400);add();sparkSpray(e.x,e.y,u,t,{n:HQ?90:40,v:1500,col:'#ff5a3a',core:'#ffffff',seed:23,floor:e.gy});norm();ground(e,t,1.25,420,24)});
fin('claw',2,(e,t,u,f)=>{dim('#10021e',.45*clamp(t*12)*clamp(1.2-t));add();glowAt(e.x,e.y,400*u,320*u,'#b43cff',clamp(1-t*1.4)*.9);norm();
 for(let i=0;i<8;i++){const o={x:e.x+(i-3.5)*e.d*110*u*ease(clamp(t*4)),gy:e.gy+Math.sin(i*1.3)*14*u,d:e.d};riseDragon(o,t-i*.05,u*(.8+.2*Math.sin(i*2.1)),i%2?DPAL.purp:DPAL.crim,420+i%3*90,i%2?1:-1,i*3,30)}
 contact(e,t,'#b43cff','#ffe0ff',1.4,420);add();sparkSpray(e.x,e.y,u,t,{n:HQ?110:50,v:1700,col:'#d08cff',core:'#ffffff',seed:29,floor:e.gy});norm();wave(e.x,e.gy,t/.9,640*u,u,.24,'#d08cff');ground(e,t,1.4,480,28);smokeColumn(e.x,e.gy,u,t-.1,16,'#1a0a28',200,280,7)});

// ---------- register ----------
const {REG,BASE}=window.SPECIALS;
for(const k in SET){const [a,b,c]=SET[k];
 SIGNATURE[k]=a.fn;SPECIAL[k]=[a.name,a.col];ST[k].sp=a.name;FINISH[k]=FINISH.brawler;
 REG[k]=[undefined,b,c].map(s=>s&&{...s,kinds:null,acc:null});
 BASE[k]={sig:a.fn,sp:[a.name,a.col],fin:null}}

// ================= KUNG FU: Nine Dragon Slash, and ARNIS: Twelve Strike =================
{const REGK=window.SPECIALS.REG;
const KS={by:26,tr:6,h1x:20,h1y:-120,h2x:60,h2y:-110,f1x:-56,f2x:50},
 KCH={by:34,bx:-30,tr:-20,hx:-8,h1x:-40,h1y:-92,h2x:-64,h2y:-70,f1x:-60,f2x:52},
 KDASH={by:20,bx:70,tr:44,ts:1.06,hx:22,h1x:-60,h1y:-100,h2x:150,h2y:-96,h2r:20,f1x:-82,f1y:-8,f2x:70};
const ANG=[-.55,.5,-.95,.9,0,-.3,.35,-1.1,1.05];
const dragonSlash=(i)=>U=>{const o=foe(U),d=(i%2?-1:1)*face(U),an=ANG[i],a=pt(o,-d*330,90-an*170),b=pt(o,d*330,90+an*170);
 dragonLive(a,b,{pal:DPAL.blue,len:640,thick:34,life:760,amp:56,waves:1.5+(i%3)*.3});waterSlash(pt(o,0,90),d,an*.6,.95,-2.5,4.1);
 impactHit&&0};
const waterAura=U=>{const p=pt(U.f,0,0);live(760,(k,t,seed)=>{const [x,y,u,gy]=scr(p),q=1-k;add();glowAt(x,y-60*u,(70+110*k)*u,(110+60*k)*u,'#2fbfff',.55);
  for(let j=0;j<(HQ?30:14);j++){const an=seeded(seed+j)*TAU+t*7,r=(40+160*q)*u*(.5+seeded(seed+j+1)*.5),hy=y+(seeded(seed+j+2)-.7)*120*u;streak([x+Math.cos(an)*r,hy+Math.sin(an)*r*.25],[x+Math.cos(an-.3)*r*1.12,hy+Math.sin(an-.3)*r*.28],(2+seeded(seed+j+3)*3)*u,j%2?'#bfeeff':'#ffffff',k*1.2)}
  norm();warp(x,y-50*u,(50+110*q)*u,28*u*k,1.07,1)})};
const dashDragon=U=>{if(!U.mark)return;const b=pt(U.f);dash(U.mark,b,'#7fd8ff',320);dragonLive(U.mark,b,{pal:DPAL.blue,len:1100,thick:46,life:1000,amp:80,waves:2.1,run:.5,over:.7});waterSlash(pt(U.f,0,90),face(U),.2,1.6,-2.6,4.2);U.mark=b};
const kfn=()=>{const L=[B(420,KS,{g:200,s:0,y:0,oy:0}),B(420,{...KS,by:30,h1x:-30,h1y:-170,h2x:70,h2y:-150},{g:150,charge:'h2'})];
 for(let i=0;i<9;i++){const m=i%2?'palm':'chop',s_=(i%2?-1:1)*(18+(i%3)*14);L.push(B(i<8?58:70,wind(m),{g:76+(i%3)*8,s:s_,y:0,hide:i%2==0?0:1,blur:1,in:i%2?gone('#2fbfff'):null}),B(46,strikeOf(m)[1],{g:72,s:-s_*.5,h:1,j:J(m),blur:1,big:1.3,out:dragonSlash(i)}))}
 L.push(B(150,KS,{hide:1,in:gone('#2fbfff')}),B(60,KS,{tp:1,g:360,s:0,hide:1}),B(700,KCH,{g:360,charge:'h2',in:waterAura}),
  B(130,KDASH,{g:360,blur:1,in:from}),B(110,KDASH,{g:-130,h:3,j:'h2',big:2.6,blur:1,down:0,out:dashDragon}));
 return L};
REGK.kungfu[1]={...REGK.kungfu[1],name:'Nine Dragon Slash',col:'#2f9fff',light:'#bfeeff',fn:()=>{const L=kfn();L.forEach(b=>{if(b.h!=3)b.d*=1.15});return L}};
fin('kungfu',1,(e,t,u,f)=>{dim('#021424',.4*clamp(t*10)*clamp(1.2-t));add();glowAt(e.x,e.y,360*u,300*u,'#2fbfff',clamp(1-t*1.6)*.9);glowAt(e.x,e.gy,520*u,90*u,'#1c8fd8',clamp(1.3-t));norm();
 riseDragon(e,t,u,DPAL.blue,640,e.d,5,40);
 for(let i=0;i<4;i++){const q=clamp((t-i*.1)*1.2);if(q>0&&q<1){add();g.strokeStyle=i%2?'#ffffff':'#4fc8ff';g.globalAlpha=(1-q)*.8;g.lineWidth=(6-i)*u*(1-q);g.beginPath();g.ellipse(e.x,e.gy,ease(q)*560*u,ease(q)*130*u,0,0,TAU);g.stroke();g.globalAlpha=1;norm()}}
 splash(e,t,u,1.3,41);contact(e,t,'#2fbfff','#e8fbff',1.1,360);ground(e,t,1.2,400,16)});

// arnis: three fast strikes, then one crit, three times over. The twelfth is the finisher.
const AS={by:18,tr:6,h1x:20,h1y:-100,h2x:56,h2y:-120,f1x:-50,f2x:46},ARS={by:22,tr:-10,bx:-10,h1x:-10,h1y:-110,h2x:30,h2y:-200,h2r:-80,f1x:-52,f2x:46};
const critFx=last=>U=>{IMPLAST=-1e9;const o=U.f.opp;if(o&&o.scr){const s=o.scr,x=s.x,y=s.gy-(80+o.y)*s.sc;impactHit('crit',x,y,'#ffd23f');burst(x,y,'#ffd23f',1,'CRIT!',0,s.gy,s.sc)}
 atFoe((p,d)=>{swipe(p,d,-.7,'#ffb000','#fff4c0',2,420);swipe(p,-d,.7,'#ffb000','#fff4c0',2,420)},95)(U)};
const afn=()=>{const fast=['slash','abaniko','slash'],crit=['backfist','cross','slash'],L=[B(420,AS,{g:150,s:0,y:0,oy:0}),B(320,ARS,{g:100,charge:'h2'})];
 for(let c=0;c<3;c++){for(let j=0;j<3;j++){const m=fast[j],sd=(c*3+j)%2?1:-1;
   L.push(B(28,wind(m),{g:74,s:sd*34,blur:1,in:j==0&&c>0?(()=>{freeze=Math.max(freeze,105)}):null}),B(30,P(m),{g:70,s:-sd*30,h:1,j:J(m),blur:1,out:atFoe((p,d)=>swipe(p,d,(j-1)*.9,'#ff9a2a','#fff0d0',.8,170),95)}))}
  const cm=crit[c],last=c==2;L.push(B(90,wind(cm),{g:62,s:0,blur:1}),B(50,P(cm),{g:54,h:last?3:2,j:J(cm),big:last?3.2:2,blur:1,out:critFx(last)}))}
 return L};
REGK.arnis[1]={...REGK.arnis[1],name:'Twelve Strike',col:'#ffb347',light:'#fff0d0',fn:afn};
}

// ================= BRAWLER: Jeepney Crash, Tambay Uprising, Mega Overhead =================
{const S=window.SPECIALS,walk=(c,d)=>MOVE.walk({c,style:'brawler'},d),P=m=>strikeOf(m)[1];
const J=m=>strikeOf(m)[2].replace('!',''),LOW_={by:40,ts:.8,tr:30,h1x:30,h1y:-70,h2x:56,h2y:-64,f1x:-52,f2x:44};
const GUARD={by:12,tr:8,h1x:26,h1y:-128,h2x:46,h2y:-124,f1x:-36,f2x:30};
const SKY={by:-20,tr:-18,ts:1.22,hr:-24,h1x:56,h1y:-236,h1r:-90,h2x:-10,h2y:-90,f1x:-20,f1y:-18,f2x:28,f2y:-52};
// ---- special 1: Jeepney Crash ----
// the body is dragged along the floor, ripping a trench behind it
const dragOn=U=>{const o=foe(U);U.skid=skidStart(o.p.x,o.p.z);U.dust=0};
const drag=(U,dt)=>{const o=foe(U),d=face(U);skidAdd(U.skid,o.p.x,o.p.z,1);shake=Math.max(shake,11);
 if((U.dust-=dt)>0)return;U.dust=34;const x=o.p.x,z=o.p.z;
 cloud(x,z,{r:rnd(22,34),life:1100,vx:-d*rnd(40,140),vh:rnd(30,110)});rock(x,z,{r:rnd(3,8),h:4,vx:-d*rnd(60,260),vz:rnd(-140,140),vh:rnd(180,420),life:2600});
 const q=view(x,z);live(240,(k,t,seed)=>{add();sparkSpray(q.x,q.gy-6,q.sc,t,{n:14,dir:d>0?-2.6:-.54,cone:.9,v:760,life:.24,col:'#ffb340',core:'#ffffff',seed,floor:q.gy});norm()})};
// the critical-hit flash, star burst and jolt
const crit=col=>U=>{const o=U.f.opp;if(!o||o.blk||!o.scr)return;const q=o.scr,y=q.gy-(80+o.y)*q.sc;IMPLAST=-1e9;impactHit('crit',q.x,y,col);burst(q.x,y,col,1,'CRIT!',0,q.gy,q.sc);shake=Math.max(shake,30)};
const jeep=()=>{const L=[B(200,GUARD,{g:110,s:0,y:0,oy:0})];
 for(let i=1;i<=6;i++)L.push(B(150,walk(i*.095,-1),{g:110+i*32,ez:'lin'}));
 // after the hit the body slides on its back while the user stays put
 const slide={in:U=>{const o=U.f.opp;if(!o)return;U.sl={x:o.p.x,fx:U.f.p.x};dragOn(U)},
  free:(U,u,e)=>{const o=U.f.opp;if(!o||!U.sl)return;o.p={x:Math.max(-290,Math.min(290,U.sl.x+U.dir*240*e)),z:o.p.z};U.v.g=(o.p.x-U.sl.fx)*U.dir;
   Object.assign(o,{state:'down',down:900,y:0,vy:0,vx:0,heavy:0});if(u<.85)drag(U,16)}};
 L.push(B(560,COCK,{g:302,in:from}),
  B(110,ANIM.dropkick[1][1],{g:74,y:12,ez:'in',h:3,j:'f2',big:2.6,blur:1,lag:240,crack:1,in:from,out:both(trailTo('#ffcf3a'),crit('#ffcf3a'))}),
  B(120,ANIM.dropkick[1][1],{g:74,y:12}),
  B(700,ANIM.dropkick[2][1],{y:0,...slide}),
  B(300,GUARD,{}));
 return L};
S.BASE.brawler.sig=SIGNATURE.brawler=jeep;
{const old=S.BASE.brawler.fin;S.BASE.brawler.fin=(k,e,t)=>old(k,e,t+.16)}
// ---- special 2: Tambay Uprising ----
const uprising=()=>{let G=58;const L=[];
 // a beat that moves the opponent to gap g while the user stays planted
 const mv=(d,p,g_,o={})=>{L.push(B(d,p,{g:g_,ox:g_-G,s:0,...o}));G=g_};
 const HOLDF={by:34,tr:40,hx:16,h1x:40,h1y:-92,h2x:56,h2y:-96,f1x:-50,f2x:44},HOLDB={by:34,tr:-36,hx:-16,h1x:-56,h1y:-92,h2x:-42,h2y:-96,f1x:-44,f2x:50},
  UPF={by:8,tr:14,h1x:46,h1y:-160,h2x:60,h2y:-166,f1x:-46,f2x:40},UPB={by:8,tr:-18,h1x:-46,h1y:-160,h2x:-32,h2y:-166,f1x:-40,f2x:46};
 // dash and body blow
 L.push(B(300,COCK,{g:190,s:0,y:0,oy:0}),B(150,DUCKL,{g:90,blur:1,in:from,out:trailTo('#ff8a1f')}),
  B(90,wind('bodyblow'),{g:66,blur:1}),B(60,P('bodyblow'),{g:G,h:2,j:'h1',big:2,blur:1,out:atFoe((p,d)=>swipe(p,d,0,'#ff8a1f','#fff0c0',1.5,340),70)}));
 // the body blow sends them sliding, then walk them down
 mv(380,P('bodyblow'),210,{oy:0});
 for(let i=1;i<=5;i++)L.push(B(190,walk(i*.095,1),{g:210-i*22,ez:'lin'}));G=100;
 // grab the legs
 L.push(B(220,DUCKL,{g:G}));mv(260,HOLDF,115,{oy:-40,orz:-90});
 // three Hulk slams: front to back, back to front, front to back
 for(const side of [-1,1,-1]){const front=-side;
  mv(130,front>0?UPF:UPB,front*80,{oy:110,orz:-45*front,ez:'lin',blur:1});
  mv(110,LIFT,0,{oy:175,orz:0,ez:'lin',blur:1});
  mv(90,side>0?UPF:UPB,side*80,{oy:110,orz:45*-side,ez:'lin',blur:1});
  mv(90,side>0?HOLDF:HOLDB,side*115,{oy:-40,orz:-90*side,ez:'in',h:2,j:'h2',crack:1,blur:1});
  mv(170,side>0?HOLDF:HOLDB,side*115,{oy:-40,orz:-90*side})}
 // swing them round and stand them up in front
 mv(200,LIFT,0,{oy:175,orz:0,ez:'lin'});mv(280,GUARD,62,{oy:0,orz:0});
 // uppercut, watch them fly, chairs when they land
 L.push(B(230,wind('uppercut'),{g:58,charge:'h1'}),
  B(80,P('uppercut'),{g:54,oy:120,h:2,j:'h1',big:2.6,blur:1,out:atFoe((p,d)=>swipe(p,d,-1.4,'#ff8a1f','#fff0c0',2,420),110)}),
  B(430,SKY,{oy:340,orz:-40}),
  B(520,GUARD,{oy:-30,orz:-90,ez:'in',h:3,j:'h2',down:1,crack:2}));
 return L};
S.REG.brawler[1].fn=uprising;
// ---- special 3: Mega Overhead ----
const swap=p=>({...p,h1x:p.h2x,h1y:p.h2y,h2x:p.h1x,h2y:p.h1y});
const mega=()=>{const L=[B(360,COCK,{g:130,s:0,y:0,oy:0}),
  ...HIT('kick',2,{g:78,big:1.8,blur:1,out:atFoe((p,d)=>swipe(p,d,0,'#ff7a1a','#fff0c0',1.6,340),90)},170,90),
  B(200,GUARD,{g:74})];
 // ten overhead punches, both of them moving forward the whole way
 for(let i=0;i<10;i++){const left=i%2,w=left?swap(wind('overhand')):wind('overhand'),p=left?swap(P('overhand')):P('overhand');
  L.push(B(90,w,{g:74,ox:12,ez:'lin',blur:1}),
   B(65,p,{g:68,ox:18,h:1,j:left?'h1':'h2',big:1.8,blur:1,out:both(U=>{const o=foe(U);cloud(o.p.x,o.p.z,{r:rnd(18,28),life:800,vh:40})},atFoe((q,d)=>{fistFx(q,d,'#ff7a1a',1.4);swipe(q,d,1.2,'#ff7a1a','#fff0c0',1,200)},100))}))}
 L.push(B(650,wind('smash'),{g:96,charge:'h2'}),
  B(240,LEAP,{g:80,y:170,charge:'h2'}),
  B(90,P('smash'),{g:62,y:0,ez:'in',h:3,j:'h2',big:3.6,down:1,crack:2,blur:1,out:U=>{const o=foe(U),x=o.p.x,z=o.p.z;
   for(let i=0;i<5;i++){const a=i/5*TAU;smashGround(x+Math.cos(a)*95,z+Math.sin(a)*55,.8)}
   for(let i=0;i<(HQ?40:20);i++){const a=rnd(0,TAU),v=rnd(120,420);rock(x,z,{r:i<10?rnd(10,19):rnd(3,8),h:6,vx:Math.cos(a)*v,vz:Math.sin(a)*v*.7,vh:rnd(350,820),life:3800})}
   shake=Math.max(shake,55)}}));
 return L};
Object.assign(S.REG.brawler[2],{name:'Mega Overhead',col:'#ff7a1a',light:'#fff0c0',fn:mega});
fin('brawler',2,(e,t,u,f)=>{dim('#160800',.5*clamp(t*12)*clamp(1.2-t));add();glowAt(e.x,e.gy,520*u,110*u,'#ff7a1a',clamp(1.3-t));norm();
 contact(e,t,'#ff7a1a','#fff0c0',1.6,480);for(let i=0;i<3;i++)wave(e.x,e.gy,(t-i*.1)/.8,(420+i*180)*u,u,.24,'#ffd09a');
 add();sparkSpray(e.x,e.gy,u,t,{n:HQ?110:50,v:1700,col:'#ffb040',core:'#ffffff',seed:91,floor:e.gy});norm();ground(e,t,1.8,560,46);smokeColumn(e.x,e.gy,u,t-.08,18,SOIL[stage][0],220,320,7)});
// ---- Muay Thai: Eight Limb Storm ----
// a trench torn in the floor along the angle of the blow (0 = straight ahead)
const crackAng=(x,z,d,ang,len)=>{const N=14,pts=[],c=Math.cos(ang)*d,n=Math.sin(ang);
 for(let i=0;i<=N;i++){const j=i&&i<N?rnd(-9,9):0;pts.push({x:x+c*len*i/N-n*j,z:z+n*len*.6*i/N+c*j,w:Math.sin(Math.PI*(.06+.9*i/N))*rnd(.7,1.25)})}
 GASH.push({pts,age:0,life:9000,mode});while(GASH.length>12)GASH.shift();
 for(let i=2;i<N;i+=2){const q=pts[i];rock(q.x,q.z,{r:rnd(3,9),h:4,vx:c*rnd(60,240),vz:n*rnd(60,200)+rnd(-70,70),vh:rnd(220,520),life:rnd(2500,3800)});if(i%4==2)cloud(q.x,q.z,{r:rnd(22,34),life:1400,vh:rnd(50,140)})}};
const breakAt=ang=>U=>{const o=foe(U);smashGround(o.p.x,o.p.z,.55);crackAng(o.p.x,o.p.z,face(U),ang,250)};
const eight=()=>{const L=[B(420,GUARD,{g:150,s:0,y:0,oy:0})];
 // move, distance, crack angle, attacker side step
 [['jab',86,0,14],['cross',80,.3,-14],['elbow',62,-.65,16],['hook',68,.9,-16],['uppercut',58,-1.15,10],['knee',54,.55,-10],['kick',88,-.3,14],['roundhouse',88,1.2,0]].forEach(([m,g_,ang,s_])=>
  L.push(B(150,wind(m),{g:g_+14,s:s_,blur:1}),B(55,P(m),{g:g_,s:s_*.5,h:1,j:J(m),big:1.9,blur:1,lag:230,out:both(crit('#ff7a18'),breakAt(ang),atFoe((p,d)=>swipe(p,d,ang,'#ff3d2e','#ffc9a0',1.4,300),90))})));
 // the finishing kick, then the ground drag
 L.push(B(420,wind('sidekick'),{g:120,s:0,charge:'f2'}),
  B(80,P('sidekick'),{g:90,h:2,j:'f2',big:2.8,blur:1,lag:300,out:both(crit('#ff3d2e'),breakAt(0),atFoe((p,d)=>swipe(p,d,0,'#ff3d2e','#ffc9a0',2.4,460),100))}),
  B(700,P('sidekick'),{g:330,ox:240,oy:-40,orz:-90,ez:'io',in:dragOn,tick:drag}),
  B(150,GUARD,{g:330,oy:-40,orz:-90,h:3,j:'f2',down:1,crack:2}),B(300,GUARD,{}));
 return L};
S.REG.muay[1].fn=eight;
// ---- Capoeira: Carnaval Whirlwind ----
const BOW_=['#ff3b30','#ff9a14','#ffd400','#3ddc84','#2a9fff','#9a5cff'];
// a clean rainbow slash along the path of the kicking foot
const rainbow=(j,side)=>U=>{const f=U.f;if(!f.X)return;const h=Math.max(30,-(f.X[j+'y']||-90)),p=pt(f,(f.X[j+'x']||60)*f.scr.dir*.6,h),d=face(U)*side;
 live(260,(k)=>{const [x,y,u]=scr(p),go=ease(clamp(k*2.6)),a=1-k*k;g.save();g.translate(x,y);g.scale(d,1);
  BOW_.forEach((c,i)=>crescent(0,0,(104-i*9)*u,(78-i*7)*u,-.35,-2.3+k*.8,-2.3+3.7*go,11*u,c,a));g.restore()})};
const STAND2={by:26,tr:10,hr:-22,h1x:-40,h1y:-90,h2x:56,h2y:-120,f1x:-48,f2x:42},
 HANDSTAND={rz:180,tr:0,h1x:-24,h1y:-165,h2x:28,h2y:-165,f1x:-12,f1y:-24,f2x:16,f2y:-24},
 SPLIT={rz:178,h1x:-24,h1y:-165,h2x:28,h2y:-165,f1x:-84,f1y:-20,f2x:104,f2y:-30,f2r:-20},
 THROW={tr:-34,by:20,bx:20,h1x:-60,h1y:-70,h2x:-30,h2y:-80,f1x:-40,f2x:124,f2y:-20,f2r:20};
const carnival=()=>{const L=[B(360,LOW_,{g:130,s:0,y:0,oy:0}),B(130,wind('flip'),{g:66,blur:1}),
  // kick them straight up
  B(90,P('flip'),{g:54,y:30,oy:120,h:2,j:'f2',big:2.2,blur:1,lag:120,out:rainbow('f2',1)}),
  B(520,STAND2,{g:36,y:0,oy:430,orz:360}),
  // wait for them to come down
  B(620,STAND2,{g:14,oy:150,orz:720,ez:'in'})];
 // eight acrobatic kicks keep them in the air
 [[SPIN(1,30),'f2'],[ANIM.flip[2][1],'f2'],[SPLIT,'f1'],[ANIM.hurricane[1][1],'f2'],[SPIN(-1,44),'f2'],[P('roundhouse'),'f1'],[SPLIT,'f2'],[P('axe'),'f2']].forEach(([p,j],i)=>{const side=i%2?-1:1;
  L.push(B(120,i%2?LOW_:DUCKR,{g:side*30,s:side*22,oy:125,orz:720+i*90+45,blur:1,ez:'in'}),
   B(75,p,{g:side*22,s:side*10,y:i%3==1?50:0,oy:205,orz:720+(i+1)*90,h:1,j,big:1.8,blur:1,lag:60,out:rainbow(j,side)}))});
 L.push(B(300,LOW_,{g:0,s:0,y:0,oy:270,orz:1440}),
  // catch them on the feet, then hurl them down
  B(380,HANDSTAND,{g:4,oy:118,orz:1530,ez:'in',out:rainbow('f2',1)}),
  B(420,HANDSTAND,{g:4,oy:118,orz:1530}),
  B(130,THROW,{g:105,oy:95,orz:2250,ez:'lin',blur:1,out:rainbow('f2',-1)}),
  // slow motion just above the floor, still spinning
  B(200,THROW,{g:112,oy:62,orz:2790,ez:'lin',blur:1,in:U=>{punch=Math.max(punch,.09);rainbow('f2',1)(U)}}),
  B(70,THROW,{g:115,oy:-30,orz:2970,ez:'lin',h:3,j:'f2',down:1,crack:2,out:breakAt(0)}),B(300,STAND2,{}));
 return L};
S.REG.capoeira[1].fn=carnival;
// ---- Capoeira: Jungle Roda ----
const lerp=(a,b,t)=>a+(b-a)*t,lim=(v,m)=>Math.max(-m,Math.min(m,v));
// move both fighters on their own paths: plan() returns where the user and the opponent should end up
const move=(plan)=>({in:U=>{const o=U.f.opp;if(!o)return;const A={x:U.f.p.x,z:U.f.p.z},E={x:o.p.x,z:o.p.z};U.mv={A,E,...plan(U,A,E)};U.mark=pt(U.f)},
 free:(U,u,e)=>{const o=U.f.opp,m=U.mv;if(!m)return;const E=U.done?{x:o.p.x,z:o.p.z}:{x:lerp(m.E.x,m.E1.x,e),z:lerp(m.E.z,m.E1.z,e)},ax=lerp(m.A.x,m.A1.x,e),az=lerp(m.A.z,m.A1.z,e);
  if(!U.done)o.p=E;U.v.g=(E.x-ax)*U.dir;U.v.s=az-E.z}});
const jungle=()=>{const L=[B(300,SPIN(-1,8),{g:190,s:-40,y:0,oy:0,blur:1}),B(260,LOW_,{g:170,s:40,blur:1})];
 let kd=Math.random()<.5?-1:1;
 // wait a beat, a flash dash to the far side of them, then a close kick that sends them somewhere new
 const rush=(m,last)=>{const set=U=>{kd=Math.random()<.5?-1:1;const o=U.f.opp;if(Math.abs(o.p.x+kd*120)>240)kd=-kd;return kd};
  L.push(B(130,LOW_,{blur:1}),
   B(90,LUNGE,{blur:1,...move((U,A,E)=>({A1:{x:E.x-set(U)*54,z:E.z},E1:E})),out:trailTo('#3ddc84')}),
   B(60,P(m),{h:1,j:J(m),big:2,blur:1,lag:110,out:both(crit('#22d37a'),atFoe((p,d)=>swipe(p,d,rnd(-.8,.8),'#22d37a','#e8ffb0',1.2,240),90))}));
  // they slide and slow down, and he holds for a moment before going again
  if(!last)L.push(B(520,P(m),{orz:-45,oy:24,...move((U,A,E)=>({A1:A,E1:{x:lim(E.x+kd*rnd(90,125),240),z:lim(E.z+rnd(-45,45),70)}}))}),
   B(380,STAND2,{orz:0,oy:0,ez:'io',...move((U,A,E)=>({A1:A,E1:{x:lim(E.x+kd*12,240),z:E.z}}))}))};
 ['kick','roundhouse','sidekick'].forEach(m=>rush(m));
 rush('flip',1);
 // airborne, spinning fast, then drifting down
 const fly=move((U,A,E)=>({A1:A,E1:{x:lim(E.x+kd*90,240),z:E.z}}));
 L.push(B(420,STAND2,{oy:330,orz:1440,ez:'lin',...fly}),
  B(1300,STAND2,{oy:-30,orz:2070,ez:'io'}),
  B(80,STAND2,{oy:-30,orz:2070,h:3,j:'f2',down:1,crack:1}),
  );
 // after the landing both are held still: the enemy stays down where they fell, the user only moves by teleporting
 const pin=beside=>({in:U=>{const o=U.f.opp;if(!o)return;if(!U.pin)U.pin={x:o.p.x,z:o.p.z,A:{x:U.f.p.x,z:U.f.p.z}};
   if(beside)U.pin.A={x:U.pin.x>0?U.pin.x-78:U.pin.x+78,z:U.pin.z}},
  free:U=>{const o=U.f.opp,m=U.pin;if(!o||!m)return;o.p={x:m.x,z:m.z};Object.assign(o,{state:'down',down:900,y:0,vy:0,vx:0,heavy:0});U.v.g=(m.x-m.A.x)*U.dir;U.v.s=m.A.z-m.z}});
 const MOCK={tr:-20,hr:-26,by:6,h1x:-34,h1y:-84,h2x:56,h2y:-176,h2r:-80,f1x:-38,f2x:34};
 L.push(B(380,STAND2,{y:0,...pin()}),
  // blink to where they landed and rub it in
  B(90,STAND2,{hide:1,...pin(),in:U=>{pin().in(U);blinkFx(pt(U.f),'#3ddc84')}}),
  B(90,STAND2,{hide:1,...pin(true)}),
  B(280,MOCK,{...pin(),in:U=>{blinkFx(pt(U.f),'#3ddc84');U.f.banner='HA HA HA!';U.f.bt=1500}}));
 for(let i=0;i<4;i++)L.push(B(220,i%2?MOCK:{...MOCK,by:16,tr:-10,hr:-14},{...pin()}));
 // the engine repeats the last pose at the end, so hold them through that too
 L.push(B(200,MOCK,{...pin()}));
 return L};
S.REG.capoeira[2].fn=jungle;
S.REG.capoeira[2].name='Nonstop Dance';
// Carnaval landing: the house lights drop and a spotlight finds them
fin('capoeira',1,(e,t,u,f)=>{const a=clamp(t*9)*clamp((1.45-t)*3),top=e.gy-900*u;dim('#000008',.68*a);add();
 for(const [w,al] of [[190,.16],[130,.2],[75,.14]]){g.globalAlpha=a*al;g.fillStyle='#fff4d0';g.beginPath();g.moveTo(e.x-w*.18*u,top);g.lineTo(e.x+w*.18*u,top);g.lineTo(e.x+w*u,e.gy);g.lineTo(e.x-w*u,e.gy);g.fill()}
 g.globalAlpha=a*.45;g.fillStyle='#fff4d0';g.beginPath();g.ellipse(e.x,e.gy,190*u,42*u,0,0,TAU);g.fill();g.globalAlpha=1;glowAt(e.x,e.gy,260*u,60*u,'#ffe9a0',a*.8);norm();ground(e,t,.7,200,6)});
// Nonstop Dance landing: just the dust
fin('capoeira',2,(e,t,u,f)=>{ground(e,t,.6,170,4)});
// the dancer always turns to face the opponent during Nonstop Dance
{const df=drawF;drawF=function(f){const U=ULT;if(U&&U.f===f&&f.style=='capoeira'&&(f.ult|0)==2&&f.opp&&f.opp.scr&&f.scr){const d=f.opp.scr.x-f.scr.x;if(Math.abs(d)>14)f.scr.dir=d>0?1:-1}df(f)}}
// make room on the stage for the long walk, drag and advance
const eng=beginUlt;beginUlt=function(f){eng(f);const o=f.opp;if(!ULT||!o)return;const k=f.style,n=f.ult|0,to=k=='brawler'?(n?-60:20):k=='muay'&&n==1?-60:k=='capoeira'&&n?0:null;if(to!=null)o.p.x=ULT.dir*to}}

})();