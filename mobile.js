// mobile add-on: install/offline, MOBA-style touch controls, multiplayer (keyboard on PC, peer-to-peer code)
(()=>{if(window.__mobile)return;window.__mobile=1;
const H=(t,h,p=document.head)=>{const e=document.createElement(t);Object.assign(e,h);p.append(e);return e},B=document.body;
H('link',{rel:'manifest',href:'manifest.webmanifest'});H('meta',{name:'theme-color',content:'#14080a'});H('meta',{name:'apple-mobile-web-app-capable',content:'yes'});H('meta',{name:'mobile-web-app-capable',content:'yes'});H('link',{rel:'apple-touch-icon',href:'icon-192.png'});
const TOUCH=matchMedia('(pointer:coarse)').matches;B.classList.toggle('touch',TOUCH);
// ================= multiplayer =================
// Keyboard 2P is PC only. Peer to peer uses a 5-character code (2 letters + 3 digits, like AJ233)
// handed out by the free PeerJS broker. The broker only introduces the two devices; play data goes straight between them.
const PRE='bakbakan-',AL='ABCDEFGHJKLMNPQRSTUVWXYZ',DG='23456789',newCode=()=>AL[Math.random()*24|0]+AL[Math.random()*24|0]+[0,0,0].map(()=>DG[Math.random()*8|0]).join('');
let PEER=null,CH=null,ROLE='',beat=0,hbT=0,view=['mpHome'],lib=null;
const loadPeer=()=>lib||(lib=new Promise((ok,no)=>{if(window.Peer)return ok();H('script',{src:'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js',onload:ok,onerror:()=>{lib=null;no()}})}));
const REMOTE=()=>B.classList.contains('remote')&&CH&&CH.open;
const send=m=>{try{CH.send(m)}catch(e){}};
const down=k=>REMOTE()?send([1,k]):press(k),up=k=>REMOTE()?send([0,k]):keys[k]=0;
const setRun=on=>{if(REMOTE())send([2,on?1:0]);else if(PVP)runTap=on;else runTap=on};
function closeNet(keepPeer){clearInterval(hbT);try{CH&&CH.close()}catch(e){}if(!keepPeer)try{PEER&&PEER.destroy()}catch(e){}CH=null;if(!keepPeer)PEER=null;ROLE=''}
function lost(why){const was=ROLE;closeNet();B.classList.remove('remote','linked');$('rem').classList.add('hide');if(!was)return;toast(why);if(was=='host'){PVP=0;if(mode!='title')setMode('title')}}
function showView(v,push=1){if(push&&view[view.length-1]!=v)view.push(v);for(const id of ['mpHome','mpNet','mpHostV','mpJoinV'])$(id).classList.toggle('hide',id!=v);
 $('mpHead').textContent={mpHome:'Multiplayer',mpNet:'Peer to peer',mpHostV:'Host a game',mpJoinV:'Join a game'}[v];$('mpBack').classList.toggle('hide',v=='mpHome')}
function openMp(){$('mp').classList.remove('hide');view=['mpHome'];showView('mpHome',0)}
const closeMp=()=>$('mp').classList.add('hide');
$('goMulti').onclick=openMp;$('mpClose').onclick=closeMp;
$('mpBack').onclick=()=>{if(view[view.length-1]=='mpHostV'&&ROLE!='host')closeNet();view.pop();showView(view[view.length-1],0)};
$('mpKb').disabled=TOUCH;$('mpKbNote').textContent=TOUCH?'PC only: needs a physical keyboard':'1P: WASD + J K L U O H I P.  2P: arrows + 1 to 8';
$('mpKb').onclick=()=>{if(TOUCH)return;closeMp();PVP=1;openSelect(0)};
$('mpP2P').onclick=()=>showView('mpNet');
$('mpHost').onclick=hostGame;$('mpJoin').onclick=()=>{showView('mpJoinV');$('mpJStat').textContent='';setTimeout(()=>$('mpIn').focus(),50)};
$('mpIn').oninput=e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'')};
$('mpIn').onkeydown=e=>{if(e.key=='Enter')joinGame()};$('mpGo').onclick=joinGame;
$('mpCopy').onclick=()=>{const c=$('mpCode').textContent;if(!/^[A-Z]{2}\d{3}$/.test(c))return;if(navigator.share)navigator.share({text:'Join my Bakbakan match! Code: '+c}).catch(()=>{});else{navigator.clipboard&&navigator.clipboard.writeText(c);toast('Copied '+c)}};
$('mpStart').onclick=()=>{closeMp();PVP=1;openSelect(0)};
async function hostGame(){showView('mpHostV');
 if(ROLE=='host'&&CH&&CH.open){$('mpStat').textContent='Player 2 is connected.';$('mpStart').classList.remove('hide');return}
 closeNet();$('mpStart').classList.add('hide');$('mpCode').textContent='\u2013\u2013\u2013\u2013\u2013';$('mpStat').textContent='Getting a code\u2026';
 try{await loadPeer()}catch(e){$('mpStat').textContent='No internet. The code needs a connection to set up the link.';return}
 const make=n=>{const c=newCode(),p=new Peer(PRE+c);PEER=p;
  p.on('open',()=>{$('mpCode').textContent=c;$('mpStat').textContent='Waiting for player 2\u2026 both devices need to be online.'});
  p.on('error',e=>{if(e.type=='unavailable-id'&&n<6){p.destroy();make(n+1)}else $('mpStat').textContent='Could not set up the link ('+e.type+'). Go back and try again.'});
  p.on('connection',conn=>{if(CH&&CH.open){conn.close();return}
   conn.on('open',()=>{CH=conn;ROLE='host';beat=performance.now();B.classList.add('linked');toast('Player 2 connected');closeMp();PVP=1;openSelect(0);
    clearInterval(hbT);hbT=setInterval(()=>{if(performance.now()-beat>8000)lost('Player 2 left')},2000)});
   conn.on('data',d=>{beat=performance.now();const [t,k]=d;if(t==2)runTap2=!!k;else if(t==1)press(k);else if(t==0)keys[k]=0});
   conn.on('close',()=>lost('Player 2 left'))})};
 make(0)}
async function joinGame(){const c=$('mpIn').value.trim().toUpperCase(),st=$('mpJStat');if(!/^[A-Z]{2}\d{3}$/.test(c)){st.textContent='Codes look like AJ233: two letters, three numbers.';return}
 closeNet();st.textContent='Connecting\u2026';
 try{await loadPeer()}catch(e){st.textContent='No internet. The code needs a connection to set up the link.';return}
 const p=new Peer();PEER=p;let ok=0;const fail=m=>{if(!ok){st.textContent=m;closeNet()}};
 p.on('error',e=>fail(e.type=='peer-unavailable'?'No game with that code. Check it and try again.':'Could not connect ('+e.type+').'));
 p.on('open',()=>{const conn=p.connect(PRE+c,{reliable:true,serialization:'json'});
  conn.on('open',()=>{ok=1;CH=conn;ROLE='join';B.classList.add('remote');$('remCode').textContent=c;$('rem').classList.remove('hide');closeMp();toast('Connected: you are 2P');
   clearInterval(hbT);hbT=setInterval(()=>send([3,0]),2000)});
  conn.on('close',()=>lost('Disconnected from the host'));setTimeout(()=>fail('Timed out. Is the host still waiting on that code?'),12000)})}
$('remLeave').onclick=()=>lost('Left the game');
// ================= touch controls =================
const KM={s:{dir:['d','a','s','w'],jump:' ',blk:'shift',btn:[...'jkluohip']},p:{dir:['d','a','s','w'],jump:' ',blk:'shift',btn:[...'jkluohip']},r:{dir:['arrowright','arrowleft','arrowdown','arrowup'],jump:'enter',blk:'shiftr',btn:[...'12345678']}};
const ctx=()=>REMOTE()?KM.r:PVP?KM.p:KM.s;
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
 ['blk','BLOCK',arc(205,176,60),'#2f6bd8',c=>c.blk],['h','HEAVY',arc(205,150,58),'#c23a8a',c=>c.btn[5],5],['ult','ULT',arc(205,124,76),'',c=>c.btn[6]],['p','GRAB',arc(205,98,58),'#14998a',c=>c.btn[7],7]];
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
function tick(){const play=B.classList.contains('play'),rem=B.classList.contains('remote'),want=rem?'r':play?P1.style:'';
 if(want!==capStyle){capStyle=want;for(const id in els){const [b,i]=els[id];if(i==null)continue;const n=!rem&&play?NAME[mv(P1,i)]||'':'';b.querySelector('small').textContent=n.length>9?n.slice(0,8)+'.':n}}
 if(play&&!rem){const u=els.ult[0],m=Math.max(0,Math.min(100,P1.meter||0));u.style.setProperty('--m',m);u.classList.toggle('ready',m>=100);u.querySelector('small').textContent=m>=100?'READY':Math.floor(m)+'%'}
 if(TOUCH&&play&&!coached){coached=1;try{localStorage.setItem('bk-coach',1)}catch(e){}H('div',{className:'coach',innerHTML:'<b>LEFT THUMB</b> moves. Push far to run.<br><b>RIGHT THUMB</b>: the big button attacks, ring buttons are moves.<br>Launch \u25B2 then Slam \u25BC for combos. Grab beats Block.'},B).onanimationend=e=>e.target.remove()}
 requestAnimationFrame(tick)}tick();
// ================= install + offline =================
$('fs').onclick=()=>{try{document.documentElement.requestFullscreen().then(()=>screen.orientation.lock('landscape')).catch(()=>{})}catch(e){}};
if('serviceWorker' in navigator&&location.protocol!='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
let ev=null;const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!navigator.standalone;if(ios)$('inst').classList.remove('hide');
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;$('inst').classList.remove('hide')});
$('inst').onclick=()=>{if(ev){ev.prompt();ev=null;$('inst').classList.add('hide')}else toast('Tap Share, then Add to Home Screen')}})();
document.body.append(Object.assign(document.createElement('script'),{src:'feel.js',onerror:e=>e.target.remove()}));
