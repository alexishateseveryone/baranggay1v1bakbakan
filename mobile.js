// mobile add-on: install/offline, touch pads with joystick, same-device 2P and phone-link 2P
(()=>{const H=(t,h,p=document.head)=>{const e=document.createElement(t);Object.assign(e,h);p.append(e);return e};
H('link',{rel:'manifest',href:'manifest.webmanifest'});H('meta',{name:'theme-color',content:'#14080a'});H('meta',{name:'apple-mobile-web-app-capable',content:'yes'});H('link',{rel:'apple-touch-icon',href:'icon-192.png'});
H('style',{textContent:`html{touch-action:manipulation}body.play{overflow:hidden;overscroll-behavior:none;-webkit-user-select:none;user-select:none}#pad{display:none!important}
.tpad{position:fixed;z-index:3;bottom:calc(46px + env(safe-area-inset-bottom,0px));display:none;gap:10px;align-items:flex-end;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#tp1{left:max(8px,env(safe-area-inset-left));right:max(8px,env(safe-area-inset-right));justify-content:space-between}#tp2{right:max(8px,env(safe-area-inset-right));left:50%;flex-direction:column;align-items:flex-end}
.tpad .pm{display:flex;align-items:flex-end;gap:6px}.tpad .pa{display:grid;grid-template-columns:repeat(4,54px);gap:6px}.tpad button{height:50px;padding:0;font-size:11px;opacity:.85;touch-action:none}
.joy{position:relative;width:130px;height:130px;border-radius:50%;background:#0006;border:3px solid #fff5;touch-action:none}.knob{position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px;border-radius:50%;background:var(--yellow);opacity:.85;pointer-events:none}
@media (pointer:coarse){body.play #tp1{display:flex}body.play.pvp:not(.linked) #tp2{display:flex}}
body.pvp #tp1{right:50%;flex-direction:column;align-items:flex-start}body.pvp .tpad .pa{grid-template-columns:repeat(4,44px)}body.pvp .joy{width:104px;height:104px}
body.remote{background:var(--bg)}body.remote>*:not(#tp2):not(#toast){display:none!important}body.remote #tp2{display:flex!important;flex-direction:row;left:12px;right:12px;bottom:18%;justify-content:space-between}body.remote .joy{width:170px;height:170px}body.remote .tpad .pa{grid-template-columns:repeat(4,70px)}body.remote .tpad button{height:64px}
#net .page{width:min(560px,100%);padding:16px;display:flex;flex-direction:column;gap:8px}#net textarea{width:100%;font:13px ui-monospace,monospace;background:var(--bg);color:var(--text);border:3px solid var(--line)}`});
const o=document.querySelector('#title .opts');for(const [id,t] of [['inst','Install app'],['netHost','Link phone (host)'],['netJoin','Be 2P controller']]){const b=H('button',{id,textContent:t},o);if(id=='inst')b.className='hide'}
H('div',{id:'net',className:'screen hide',innerHTML:'<div class="page"><h2>Phone link</h2><p id="netMsg"></p><textarea id="netOut" readonly rows="4"></textarea><button id="netCopy">Share / copy code</button><textarea id="netIn" rows="4" placeholder="Paste the other phone&#8217;s code"></textarea><button id="netGo" class="pri">Connect</button><button id="netClose">Close</button></div>'},document.body);
// ---- phone link: WebRTC data channel on the same Wi-Fi, codes swapped by hand (no server) ----
let PC=null,CH=null,ROLE='';const enc=d=>btoa(JSON.stringify(d)),dec=t=>JSON.parse(atob(t.trim()));
const REMOTE=()=>document.body.classList.contains('remote')&&CH&&CH.readyState=='open';
const down=k=>REMOTE()?CH.send(JSON.stringify([1,k])):press(k),up=k=>REMOTE()?CH.send(JSON.stringify([0,k])):keys[k]=0;
const iceDone=pc=>new Promise(r=>{pc.onicegatheringstatechange=()=>pc.iceGatheringState=='complete'&&r();setTimeout(r,3000)});
function newPC(){try{PC&&PC.close()}catch(e){}PC=new RTCPeerConnection({iceServers:[]});PC.onconnectionstatechange=()=>PC.connectionState=='failed'&&toast('Link failed: both phones need the same Wi-Fi');return PC}
function wire(ch){ch.onopen=()=>{$('net').classList.add('hide');toast('Phones linked!');if(ROLE=='host'){document.body.classList.add('linked');PVP=1;openSelect(0)}else document.body.classList.add('remote')};
 ch.onclose=()=>{toast('Phone link closed');document.body.classList.remove('remote','linked')};ch.onmessage=e=>{const [d,k]=JSON.parse(e.data);d?press(k):keys[k]=0}}
async function netUI(role){ROLE=role;$('net').classList.remove('hide');$('netOut').value=$('netIn').value='';$('netMsg').textContent=role=='host'?'Send this code to the 2P phone, then paste its reply below and tap Connect.':'Paste the 1P phone’s code and tap Connect, then send your reply code back.';
 if(role=='host'){const pc=newPC();CH=pc.createDataChannel('pad');wire(CH);await pc.setLocalDescription(await pc.createOffer());await iceDone(pc);$('netOut').value=enc(pc.localDescription)}}
$('netGo').onclick=async()=>{try{const d=dec($('netIn').value);if(ROLE=='host')return await PC.setRemoteDescription(d);const pc=newPC();pc.ondatachannel=e=>{CH=e.channel;wire(CH)};await pc.setRemoteDescription(d);await pc.setLocalDescription(await pc.createAnswer());await iceDone(pc);$('netOut').value=enc(pc.localDescription);$('netMsg').textContent='Send this reply code to the 1P phone. The controller opens once linked.'}catch(e){toast('That code did not work')}};
$('netCopy').onclick=()=>{const v=$('netOut').value;if(!v)return;if(navigator.share)navigator.share({text:v}).catch(()=>{});else{navigator.clipboard.writeText(v);toast('Copied')}};
$('netHost').onclick=()=>netUI('host');$('netJoin').onclick=()=>netUI('join');$('netClose').onclick=()=>$('net').classList.add('hide');
// ---- touch pads: joystick + buttons; pad 1 follows 1P keys (solo or 2P), pad 2 is 2P ----
function joy(el,K){const n=H('div',{className:'knob'},el),held={};let id=null;
 const set=(x,y)=>{const r=el.clientWidth/2,m=Math.min(1,Math.hypot(x,y)/r),a=Math.atan2(y,x),on=m>.3;n.style.transform=on?`translate(${Math.cos(a)*m*r*.6}px,${Math.sin(a)*m*r*.6}px)`:'';
  [[K[0],on&&Math.cos(a)>.38],[K[1],on&&Math.cos(a)<-.38],[K[2],on&&Math.sin(a)>.38],[K[3],on&&Math.sin(a)<-.38]].forEach(([k,v])=>{if(v&&!held[k]){held[k]=1;down(k)}else if(!v&&held[k]){held[k]=0;up(k)}})};
 const mov=e=>{if(e.pointerId!==id)return;const b=el.getBoundingClientRect();set(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)};
 el.onpointerdown=e=>{e.preventDefault();id=e.pointerId;el.setPointerCapture(id);mov(e)};el.onpointermove=mov;el.onpointerup=el.onpointercancel=e=>{if(e.pointerId===id){id=null;set(0,0)}}}
const LAB=['J','K','L','U ↑','O ↓','H','ULT','THR'];
function pad(id,K,jmp,blk,key){const r=H('div',{id,className:'tpad'},document.body),m=H('div',{className:'pm'},r),a=H('div',{className:'pa'},r);joy(H('div',{className:'joy'},m),K);
 const b=(box,f,t)=>{const x=H('button',{textContent:t},box);let k=null;x.onpointerdown=e=>{e.preventDefault();k=f();down(k)};x.onpointerup=x.onpointerleave=x.onpointercancel=()=>{if(k!=null)up(k);k=null}};
 b(m,()=>jmp,'Jump');b(m,()=>blk,'Block');LAB.forEach((t,i)=>b(a,()=>key(i),t))}
pad('tp1',['d','a','s','w'],' ','shift',i=>PVP?'fgvrtcez'[i]:'jkluohip'[i]);
pad('tp2',['arrowright','arrowleft','arrowdown','arrowup'],'enter','shiftr',i=>[',','.','/',';',"'",'l','p','['][i]);
// ---- install + offline ----
$('fs').onclick=()=>{try{document.documentElement.requestFullscreen().then(()=>screen.orientation.lock('landscape')).catch(()=>{})}catch(e){}};
if('serviceWorker' in navigator&&location.protocol!='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
let ev=null;const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!navigator.standalone;if(ios)$('inst').classList.remove('hide');
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;$('inst').classList.remove('hide')});
$('inst').onclick=()=>{if(ev){ev.prompt();ev=null;$('inst').classList.add('hide')}else toast('Tap Share, then Add to Home Screen')}})();
