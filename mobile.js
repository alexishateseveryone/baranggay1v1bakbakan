// mobile add-on: install/offline, MOBA-style touch controls, multiplayer (keyboard on PC, peer-to-peer code)
(()=>{if(window.__mobile)return;window.__mobile=1;
const H=(t,h,p=document.head)=>{const e=document.createElement(t);Object.assign(e,h);p.append(e);return e},B=document.body;
H('link',{rel:'manifest',href:'manifest.webmanifest'});H('meta',{name:'theme-color',content:'#14080a'});H('meta',{name:'apple-mobile-web-app-capable',content:'yes'});H('meta',{name:'mobile-web-app-capable',content:'yes'});H('link',{rel:'apple-touch-icon',href:'icon-192.png'});
const TOUCH=matchMedia('(pointer:coarse)').matches;B.classList.toggle('touch',TOUCH);
H('style',{textContent:'body.online #again{display:none!important}body.guest #stg2{display:none!important}'});
// ================= multiplayer =================
// Keyboard 2P is PC only. Peer to peer uses a 5-character code (2 letters + 3 digits, like AJ233)
// handed out by the free PeerJS broker. The broker only introduces the two devices; play data goes straight between them.
//
// Online play: every player sees the fight on their own screen and plays their own fighter with the normal single player controls.
// Both devices run the fight and send each other their buttons. The host also sends a snapshot 20 times a second and its health,
// power, round and knockdown numbers win, so a small timing difference never changes who wins. Custom fighter art is sent
// to the other device when you pick it, so they see your drawing.
const PRE='bakbakan-',AL='ABCDEFGHJKLMNPQRSTUVWXYZ',DG='23456789',newCode=()=>AL[Math.random()*24|0]+AL[Math.random()*24|0]+[0,0,0].map(()=>DG[Math.random()*8|0]).join('');
let PEER=null,CH=null,ROLE='',beat=0,hbT=0,view=['mpHome'],lib=null,pingMs=0,snapT=0,maskLast=-1,maskT=0;
const loadPeer=()=>lib||(lib=new Promise((ok,no)=>{if(window.Peer)return ok();H('script',{src:'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js',onload:ok,onerror:()=>{lib=null;no()}})}));
const send=m=>{try{if(CH&&CH.open)CH.send(m)}catch(e){}};
ONL.tx=send;
const down=k=>press(k),up=k=>{keys[k]=0},setRun=on=>{runTap=on};
const ping=H('div',{id:'netping'},B);Object.assign(ping.style,{position:'fixed',left:'50%',bottom:'calc(env(safe-area-inset-bottom, 0px) + 2px)',transform:'translateX(-50%)',font:'11px monospace',color:'#9fd8ff',opacity:'.85',pointerEvents:'none',zIndex:6,display:'none',textShadow:'0 1px 2px #000'});
function closeNet(keepPeer){clearInterval(hbT);try{CH&&CH.close()}catch(e){}if(!keepPeer)try{PEER&&PEER.destroy()}catch(e){}CH=null;if(!keepPeer)PEER=null;ROLE=''}
function resetPicks(){Object.assign(ONL,{mine:null,opp:null,oppReady:0,oppP:null,starting:0})}
function netOff(){Object.assign(ONL,{on:0,host:0,rk:{},rRun:0,rid:null});resetPicks();B.classList.remove('online','guest');ping.style.display='none'}
// the other player left or the link died
function lost(why){const was=ONL.on;closeNet();netOff();if(!was)return;toast(why);PVP=0;if(mode!='title')setMode('title')}
// this player left on purpose: tell the other one, then close
ONL.drop=()=>{send(['bye']);const c=CH,p=PEER;CH=null;PEER=null;ROLE='';clearInterval(hbT);netOff();setTimeout(()=>{try{c&&c.close()}catch(e){}try{p&&p.destroy()}catch(e){}},300)};
function showView(v,push=1){if(push&&view[view.length-1]!=v)view.push(v);for(const id of ['mpHome','mpNet','mpHostV','mpJoinV'])$(id).classList.toggle('hide',id!=v);
 $('mpHead').textContent={mpHome:'Multiplayer',mpNet:'Peer to peer',mpHostV:'Host a game',mpJoinV:'Join a game'}[v];$('mpBack').classList.toggle('hide',v=='mpHome')}
function openMp(){$('mp').classList.remove('hide');view=['mpHome'];showView('mpHome',0)}
const closeMp=()=>$('mp').classList.add('hide');
$('goMulti').onclick=openMp;$('mpClose').onclick=closeMp;
$('mpBack').onclick=()=>{if(view[view.length-1]=='mpHostV'&&ROLE!='host')closeNet();view.pop();showView(view[view.length-1],0)};
$('mpKb').disabled=TOUCH;$('mpKbNote').textContent=TOUCH?'PC only: needs a physical keyboard':'1P: WASD + J K L U O H Y P, I dash.  2P: arrows + 1 to 8, 9 dash';
$('mpKb').onclick=()=>{if(TOUCH)return;closeMp();PVP=1;openSelect(0)};
$('mpP2P').onclick=()=>showView('mpNet');
$('mpHost').onclick=hostGame;$('mpJoin').onclick=()=>{showView('mpJoinV');$('mpJStat').textContent='';setTimeout(()=>$('mpIn').focus(),50)};
$('mpIn').oninput=e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'')};
$('mpIn').onkeydown=e=>{if(e.key=='Enter')joinGame()};$('mpGo').onclick=joinGame;
$('mpCopy').onclick=()=>{const c=$('mpCode').textContent;if(!/^[A-Z]{2}\d{3}$/.test(c))return;if(navigator.share)navigator.share({text:'Join my Bakbakan match! Code: '+c}).catch(()=>{});else{navigator.clipboard&&navigator.clipboard.writeText(c);toast('Copied '+c)}};
// big messages (fighter art) are cut into small pieces, because one huge message can be refused by some browsers
const CHUNK=12000;let sendId=0;const inbox={};
function sendBig(kind,obj){const s=JSON.stringify(obj),n=Math.max(1,Math.ceil(s.length/CHUNK)),id=++sendId;for(let i=0;i<n;i++)send(['c',kind,id,i,n,s.slice(i*CHUNK,(i+1)*CHUNK)])}
function onChunk(d){const kind=d[1],id=d[2],i=d[3],n=d[4],part=d[5];if(kind!='fighter'||typeof part!='string'||!(n>0&&n<=200)||!(i>=0&&i<n))return;
 let b=inbox[kind];if(!b||b.id!==id)b=inbox[kind]={id,n,parts:[],got:0};if(b.parts[i]==null){b.parts[i]=part;b.got++}
 if(b.got==b.n){delete inbox[kind];try{gotFighter(JSON.parse(b.parts.join('')))}catch(e){}}}
// what we send about a fighter: a preset is just its number; a custom fighter is its drawn parts as PNG
function pack(e){const ci=castList().indexOf(e);if(ci>=0)return{cast:ci};
 if(e.hero)return{name:e.name,style:e.style,outline:e.hero.outline===0?0:1,parts:e.hero.parts||{}};
 outAll();const parts={};for(const k in P)parts[k]=art[k].toDataURL();return{name:e.name,style:e.style,outline:OL?1:0,parts}}
const okImg=s=>typeof s=='string'&&s.length<2.5e6&&/^data:image\/(png|webp|jpeg|gif);base64,/.test(s);
async function unpack(d){if(!d||typeof d!='object')return null;
 if(Number.isInteger(d.cast))return castList()[d.cast]||null;
 const parts={};if(d.parts&&typeof d.parts=='object')for(const k in P)if(okImg(d.parts[k]))parts[k]=d.parts[k];
 return heroEntry({name:String(d.name||'Fighter').slice(0,16),style:typeof d.style=='string'?d.style:'brawler',outline:d.outline===0?0:1,parts})}
function gotFighter(o){ONL.oppReady=1;const p=ONL.oppP=unpack(o).then(e=>{if(p!==ONL.oppP||!e)return null;ONL.opp=e;if(mode=='select')showSel();tryStart();return e});if(mode=='select')showSel()}
ONL.showOpp=()=>{const o=ONL.opp,S=o&&ST[o.style];$('n2').textContent=o?o.name:ONL.oppReady?'Loading\u2026':'???';
 $('i2').textContent=S?S.n+' \u00B7 PWR '+S.pow+' \u00B7 SPD '+S.spd+' \u00B7 '+S.sp:ONL.mine?'Waiting for your opponent to pick\u2026':'Your opponent is choosing\u2026'};
// you confirmed your fighter on the select screen
ONL.pick=e=>{ONL.mine=e;ONL.starting=0;sendBig('fighter',pack(e));toast('Waiting for your opponent\u2026');showSel();tryStart()};
// the host starts the match when both fighters are chosen; the other device starts when it hears "go"
function tryStart(){if(!ONL.on||!ONL.host||!ONL.mine||!ONL.opp||ONL.starting||mode!='select')return;ONL.starting=1;
 send(['go',typeof stage=='string'?stage:null]);versus(ONL.mine,ONL.opp)}
async function goGuest(st){if(!ONL.on||ONL.host||!ONL.mine)return;const e=await ONL.oppP;if(!e||!ONL.on||mode!='select')return;
 if(typeof st=='string'&&Object.prototype.hasOwnProperty.call(STG,st)&&typeof setStage=='function'&&typeof stage!='undefined'&&st!==stage)try{setStage(st)}catch(x){}
 versus(e,ONL.mine)}
ONL.toSelect=()=>{send(['sel']);resetPicks();openSelect(0)};
ONL.again=()=>{if(ONL.host){match();send(['rm'])}else{send(['rr']);toast('Rematch requested')}};
// ---- specials: the casting device says "I started my signature", so the other screen always plays it ----
// Before, the other device only replayed the button press, and its own copy of the fighter could refuse it (power gauge a few
// milliseconds behind, still in a hit animation...). Then the victim's health dropped from the snapshots with no animation at all.
let ultHooked=0;
function hookUlt(){if(ultHooked||typeof beginUlt!='function'||typeof endUlt!='function')return;ultHooked=1;
 const b0=beginUlt,e0=endUlt;
 beginUlt=function(f){f.ultAt=performance.now();b0(f);if(ONL.on&&f===ONL.me()&&ULT&&ULT.f===f)send(['u'])};
 endUlt=function(){const f=ULT&&ULT.f;e0();if(f)f.ultEnd=performance.now()}}
// make a fighter start its signature here, whatever its local state says. soft = recovering from a snapshot, so never repeat one that just played
function forceUlt(o,soft){if(!o||ULT||!ONL.on||mode!='play'||R_.ph!='fight'||o.hp<=0)return;const now=performance.now();
 if(soft&&(now-(o.ultAt||-1e9)<9000||now-(o.ultEnd||-1e9)<9000))return;
 Object.assign(o,{meter:100,stun:0,state:'',atk:null,auto:[],blk:0,low:0,sq:0,y:0,vy:0,pv:null,chain:[]});
 attack(o,6,0)}
// ---- snapshots: the host's numbers win ----
const rushNow=()=>!!(window.AirCombat&&AirCombat.rush),r1=v=>+(+v||0).toFixed(1);
function snapPack(){const F=f=>({x:r1(f.p.x),z:r1(f.p.z),y:r1(f.y),vy:Math.round(f.vy||0),vx:Math.round(f.vx||0),hp:r1(f.hp),lag:r1(f.lag),m:r1(f.meter),st:Math.round(f.stun||0),sa:f.state||'',dn:Math.round(f.down||0),dz:Math.round(f.dizzy||0),sf:Math.round(f.safe||0),hv:f.heavy?1:0,bn:f.bounced?1:0,cn:f.cn||0,cd:f.cdmg||0});
 return{r:ONL.rid,R:{ph:R_.ph,t:Math.round(R_.t),time:Math.round(R_.time),n:R_.n,w:R_.w,msg:R_.msg||'',win:R_.win},u:(ULT||rushNow())?1:0,a:F(P1),b:F(BOT),uf:ULT?(ULT.f===P1?0:1):-1}}
function snapApply(s){if(!s||!s.R||mode!='play'||ONL.host)return;
 if(ONL.rid==null)ONL.rid=s.r;else if(s.r!==ONL.rid){ONL.rid=s.r;round()}
 const R=s.R;R_.n=R.n;R_.w=R.w;R_.win=R.win;R_.msg=R.msg;R_.time=R.time;
 if(R.ph!==R_.ph){R_.ph=R.ph;R_.t=R.t;if(R.ph=='ko'&&R.msg=='K.O.'){try{say('downcomment',1);crowd(1)}catch(e){}}
  if(R.ph=='end'){$('rematch').textContent='Rematch';$('end').classList.remove('hide')}}
 else if(R.ph!='fight')R_.t=R.t;
 if(s.u&&s.uf>=0&&!ULT)forceUlt(s.uf?BOT:P1,1); // the host is playing a signature and we missed it: start it now
 const busy=s.u||ULT||rushNow(),me=ONL.me();
 for(const [f,q] of [[P1,s.a],[BOT,s.b]]){if(!q)continue;
  f.hp=q.hp;f.lag=q.lag;f.meter=q.m;f.cn=q.cn;f.cdmg=q.cd;
  if(busy)continue;
  const hit=(q.sa&&q.sa!='crit'&&q.sa!='skid')||q.st>0;
  if(hit){ // the host says this fighter is being hit: follow it exactly
   f.state=q.sa=='crit'||q.sa=='skid'?f.state:q.sa;f.stun=q.st;f.down=q.dn;f.dizzy=q.dz;f.safe=q.sf;f.heavy=q.hv;f.bounced=q.bn;
   f.y=q.y;f.vy=q.vy;f.vx=q.vx;f.p.x=q.x;f.p.z=q.z;if(f.atk)f.atk=null;f.auto=[]}
  else{const ex=q.x-f.p.x,ez=q.z-f.p.z,err=Math.hypot(ex,ez);
   if(err>90){f.p.x=q.x;f.p.z=q.z}
   else{const k=f===me?(err>35?.25:0):.35;f.p.x+=ex*k;f.p.z+=ez*k}}}}
ONL.step=()=>{const t=performance.now(),k=keys,m=((k.d||k.arrowright)?1:0)|((k.a||k.arrowleft)?2:0)|((k.s||k.arrowdown)?4:0)|((k.w||k.arrowup)?8:0)|(k.shift?16:0)|(runTap?32:0);
 if(m!==maskLast||t-maskT>500){maskLast=m;maskT=t;send(['i',m])}
 if(ONL.host&&t-snapT>=50){snapT=t;send(['s',snapPack()])}};
function onData(d){beat=performance.now();if(!Array.isArray(d))return;const t=d[0];
 if(t=='i'){const m=d[1]|0;ONL.rk={d:!!(m&1),a:!!(m&2),s:!!(m&4),w:!!(m&8),shift:!!(m&16)};ONL.rRun=!!(m&32)}
 else if(t=='p'){if(typeof d[1]=='string'&&d[1].length<9)ONL.remote(d[1],+d[2]||0)}
 else if(t=='s'){snapApply(d[1])}
 else if(t=='c')onChunk(d);
 else if(t=='u')forceUlt(ONL.op());
 else if(t=='go')goGuest(d[1]);
 else if(t=='rm'){if(!ONL.host&&ONL.on&&mode=='play'){match();ONL.rid=null}}
 else if(t=='rr'){if(ONL.host&&ONL.on&&mode=='play')ONL.again()}
 else if(t=='sel'){if(ONL.on&&(mode=='play'||mode=='vs')){resetPicks();openSelect(0)}}
 else if(t=='pg')send(['po',d[1]]);
 else if(t=='po'){pingMs=Math.max(0,Math.round(performance.now()-d[1]))}
 else if(t=='bye')lost('Your opponent left the game')}
function startHb(){clearInterval(hbT);beat=performance.now();hbT=setInterval(()=>{send(['h']);send(['pg',Math.round(performance.now())]);if(performance.now()-beat>9000)lost('Connection lost')},2000)}
// both devices come here once linked: pick a fighter on your own screen
function begin(role){hookUlt();resetPicks();Object.assign(ONL,{on:1,host:role=='host'?1:0,rk:{},rRun:0,rid:null});PVP=1;CAMP.on=0;train=0;B.classList.add('online');B.classList.toggle('guest',role!='host');closeMp();openSelect(0)}
async function hostGame(){showView('mpHostV');
 if(ONL.on)return;
 closeNet();$('mpCode').textContent='\u2013\u2013\u2013\u2013\u2013';$('mpStat').textContent='Getting a code\u2026';
 try{await loadPeer()}catch(e){$('mpStat').textContent='No internet. The code needs a connection to set up the link.';return}
 const make=n=>{const c=newCode(),p=new Peer(PRE+c);PEER=p;
  p.on('open',()=>{$('mpCode').textContent=c;$('mpStat').textContent='Waiting for player 2\u2026 both devices need to be online.'});
  p.on('error',e=>{if(e.type=='unavailable-id'&&n<6){p.destroy();make(n+1)}else if(!ONL.on)$('mpStat').textContent='Could not set up the link ('+e.type+'). Go back and try again.'});
  p.on('connection',conn=>{if(CH&&CH.open){conn.close();return}
   conn.on('data',onData);
   conn.on('open',()=>{CH=conn;ROLE='host';startHb();toast('Player 2 connected');begin('host')});
   conn.on('close',()=>lost('Your opponent left the game'))})};
 make(0)}
async function joinGame(){const c=$('mpIn').value.trim().toUpperCase(),st=$('mpJStat');if(!/^[A-Z]{2}\d{3}$/.test(c)){st.textContent='Codes look like AJ233: two letters, three numbers.';return}
 closeNet();st.textContent='Connecting\u2026';
 try{await loadPeer()}catch(e){st.textContent='No internet. The code needs a connection to set up the link.';return}
 const p=new Peer();PEER=p;let ok=0;const fail=m=>{if(!ok){st.textContent=m;closeNet()}};
 p.on('error',e=>fail(e.type=='peer-unavailable'?'No game with that code. Check it and try again.':'Could not connect ('+e.type+').'));
 p.on('open',()=>{const conn=p.connect(PRE+c,{reliable:true,serialization:'json'});
  conn.on('data',onData);
  conn.on('open',()=>{ok=1;CH=conn;ROLE='join';startHb();toast('Connected');begin('join')});
  conn.on('close',()=>lost('Disconnected from the host'));setTimeout(()=>fail('Timed out. Is the host still waiting on that code?'),12000)})}
// ================= touch controls =================
const KM={s:{dir:['d','a','s','w'],jump:' ',blk:'shift',dash:'i',btn:[...'jkluohyp']},p:{dir:['d','a','s','w'],jump:' ',blk:'shift',dash:'i',btn:[...'jkluohyp']}}; // Y = ultimate, I = dash
const ctx=()=>PVP&&!ONL.on?KM.p:KM.s;
// stick: appears wherever the left thumb lands
const zone=H('div',{className:'stickzone'},B),hint=H('div',{className:'stickhint',innerHTML:'MOVE<br>push far<br>to run'},zone),joy=H('div',{className:'joy'},B),knob=H('div',{className:'knob'},joy);
let sid=null,ox=0,oy=0;const held={};
function stick(x,y,keys4){const r=68,d=Math.hypot(x,y),m=Math.min(1,d/r),a=Math.atan2(y,x),on=m>.3,far=m>.92&&on;
 knob.style.transform=on||d>0?`translate(${Math.cos(a)*Math.min(d,r)*.62}px,${Math.sin(a)*Math.min(d,r)*.62}px)`:'';joy.classList.toggle('run',far);
 [[keys4[0],on&&Math.cos(a)>.38],[keys4[1],on&&Math.cos(a)<-.38],[keys4[2],on&&Math.sin(a)>.38],[keys4[3],on&&Math.sin(a)<-.38]].forEach(([k,v])=>{if(v&&!held[k]){held[k]=1;down(k)}else if(!v&&held[k]){held[k]=0;up(k)}});setRun(far)}
let K4=null;
zone.onpointerdown=e=>{if(sid!=null)return;e.preventDefault();sid=e.pointerId;zone.setPointerCapture(sid);zone.classList.add('on');K4=ctx().dir;
 const b=zone.getBoundingClientRect();ox=Math.max(b.left+72,Math.min(b.right-72,e.clientX));oy=Math.max(b.top+72,Math.min(b.bottom-40,e.clientY));joy.style.left=ox+'px';joy.style.top=oy+'px';joy.classList.add('on');stick(e.clientX-ox,e.clientY-oy,K4)};
zone.onpointermove=e=>{if(e.pointerId===sid)stick(e.clientX-ox,e.clientY-oy,K4)};
const endStick=e=>{if(e.pointerId!==sid)return;sid=null;zone.classList.remove('on');joy.classList.remove('on','run');stick(0,0,K4);knob.style.transform=''};
zone.onpointerup=zone.onpointercancel=endStick;
// buttons, placed on two arcs around the big attack button so the thumb finds them by feel
const sk=H('div',{className:'skills'},B),C={x:82,y:64};
const arc=(r,deg,size)=>({cx:C.x-r*Math.cos(deg*Math.PI/180),cy:C.y+r*Math.sin(deg*Math.PI/180),size});
// id, label, position, color, key getter
const BT=[['atk','ATTACK',{cx:C.x,cy:C.y,size:98},'#d4202b',c=>c.btn[0],0],
 ['k','STRIKE',arc(120,178,56),'#e2641f',c=>c.btn[1],1],['l','KICK',arc(120,150,56),'#d98a12',c=>c.btn[2],2],['u','LAUNCH \u25B2',arc(120,122,56),'#1597b8',c=>c.btn[3],3],['o','SLAM \u25BC',arc(120,94,56),'#7a3fd0',c=>c.btn[4],4],
 ['jump','JUMP',arc(120,66,56),'#2e9e4e',c=>c.jump],
 ['blk','BLOCK',arc(205,176,60),'#2f6bd8',c=>c.blk],['h','HEAVY',arc(205,150,58),'#c23a8a',c=>c.btn[5],5],['ult','ULT',arc(205,124,76),'',c=>c.btn[6]],['p','GRAB',arc(205,98,58),'#14998a',c=>c.btn[7],7],
 ['dash','DASH',arc(205,70,58),'#3fb9c9',c=>c.dash]];
const els={};
// the pad is sized from the buttons themselves, so the outermost one sits at the edge and none goes past it
const edge=k=>Math.min(...BT.map(b=>b[2][k]-b[2].size/2)),minX=edge('cx'),minY=edge('cy'),
 PW=Math.ceil(Math.max(...BT.map(b=>b[2].cx+b[2].size/2))-minX),PH=Math.ceil(Math.max(...BT.map(b=>b[2].cy+b[2].size/2))-minY);
for(const [id,label,pos,col,key,idx] of BT){const b=H('button',{className:'sk '+(id=='atk'?'atk ':'')+(id=='ult'?'ult':''),type:'button'},sk);b.setAttribute('aria-label',label);
 Object.assign(b.style,{width:pos.size+'px',height:pos.size+'px',right:(pos.cx-pos.size/2-minX)+'px',bottom:(pos.cy-pos.size/2-minY)+'px',
  position:'absolute',left:'auto',top:'auto',margin:'0',padding:'0',minWidth:'0',minHeight:'0',boxSizing:'border-box',pointerEvents:'auto'});if(col)b.style.setProperty('--c',col);
 b.innerHTML='<b>'+label+'</b><small></small>';els[id]=[b,idx];let k=null,pid=null;
 b.onpointerdown=e=>{e.preventDefault();if(pid!=null)return;pid=e.pointerId;try{b.setPointerCapture(pid)}catch(_){}k=key(ctx());b.classList.add('dn');down(k);if(navigator.vibrate)navigator.vibrate(8)};
 const rel=e=>{if(e.pointerId!==pid)return;pid=null;b.classList.remove('dn');if(k!=null)up(k);k=null};b.onpointerup=b.onpointercancel=b.onlostpointercapture=rel;b.oncontextmenu=e=>e.preventDefault()}
// fit to the screen, show real move names for this fighter, fill the ULT ring
// it uses at most 72% of the screen height and 42% of the width, and stays clear of notches and the home bar
Object.assign(sk.style,{position:'fixed',left:'auto',top:'auto',margin:'0',padding:'0',width:PW+'px',height:PH+'px',transformOrigin:'100% 100%',pointerEvents:'none',
 right:'calc(env(safe-area-inset-right, 0px) + 8px)',bottom:'calc(env(safe-area-inset-bottom, 0px) + 8px)'});
const fitPad=()=>{const v=window.visualViewport,w=v?v.width:innerWidth,h=v?v.height:innerHeight,s=Math.min(1,h*.72/PH,w*.42/PW);sk.style.setProperty('--s','1');sk.style.transform='scale('+s+')'};
fitPad();addEventListener('resize',fitPad);window.visualViewport&&visualViewport.addEventListener('resize',fitPad);addEventListener('orientationchange',()=>setTimeout(fitPad,300));
let capStyle='',coached=localStorage.getItem('bk-coach');
function tick(){const play=B.classList.contains('play'),me=ONL.on?ONL.me():P1,want=play?me.style:'';
 if(want!==capStyle){capStyle=want;for(const id in els){const [b,i]=els[id];if(i==null)continue;const n=play?NAME[mv(me,i)]||'':'';b.querySelector('small').textContent=n.length>9?n.slice(0,8)+'.':n}}
 if(play){const u=els.ult[0],m=Math.max(0,Math.min(100,me.meter||0));u.style.setProperty('--m',m);u.classList.toggle('ready',m>=100);u.querySelector('small').textContent=m>=100?'READY':Math.floor(m)+'%'}
 els.dash[0].style.display=ONL.on?'none':''; // dash is not synced online
 ping.style.display=ONL.on&&play?'block':'none';if(ONL.on&&play)ping.textContent='ping '+pingMs+' ms';
 if(TOUCH&&play&&!coached){coached=1;try{localStorage.setItem('bk-coach',1)}catch(e){}H('div',{className:'coach',innerHTML:'<b>LEFT THUMB</b> moves. Push far to run.<br><b>RIGHT THUMB</b>: the big button attacks, ring buttons are moves.<br>Launch \u25B2 then Slam \u25BC for combos. Dash dodges, then attack. Grab beats Block.'},B).onanimationend=e=>e.target.remove()}
 requestAnimationFrame(tick)}tick();
// ================= install + offline =================
$('fs').onclick=()=>{try{document.documentElement.requestFullscreen().then(()=>screen.orientation.lock('landscape')).catch(()=>{})}catch(e){}};
if('serviceWorker' in navigator&&location.protocol!='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
let ev=null;const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!navigator.standalone;if(ios)$('inst').classList.remove('hide');
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;$('inst').classList.remove('hide')});
$('inst').onclick=()=>{if(ev){ev.prompt();ev=null;$('inst').classList.add('hide')}else toast('Tap Share, then Add to Home Screen')}})();
document.body.append(Object.assign(document.createElement('script'),{src:'feel.js',onerror:e=>e.target.remove()}));