const C='bakbakan-v14',CORE=['./','index.html','style.css','characters.js','movesets.js','crowdcontrol.js','effects.js','specials.js','stages.js','ui.js','lab.js','sfx.js','maingame.js','mobile.js','feel.js','manifest.webmanifest','icon-192.png','icon-512.png',...['swing','swing2','swing3','hit','heavyhit','crit','groundbreak','special','startmatch','criticalcomment','criticalcomment1','downcomment','downcomment1','specialcomment','specialcomment1','specialcomment2','combocomment','combocomment1','combocomment2','round2','round3'].map(n=>'assets/sfx/'+n+'.wav'),'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js','https://fonts.googleapis.com/css2?family=Anton&family=VT323&display=swap'];
// one missing file must not break the install, so each is added on its own
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!=C).map(n=>caches.delete(n)))));self.clients.claim()});
const HOSTS=['cdnjs.cloudflare.com','cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com'];
// our own files come from the server first, so an update shows on the next reload; the cache is the offline fallback.
// CDN files never change, so those come from the cache first. The peer-to-peer broker is never touched.
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),own=u.origin==location.origin;if(e.request.method!='GET'||!(own||HOSTS.includes(u.hostname)))return;
 const net=()=>fetch(e.request,own?{cache:'no-cache'}:{}).then(res=>{if(res.ok||res.type=='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp))}return res});
 const hit=()=>caches.match(e.request,{ignoreSearch:true});
 e.respondWith(own?net().catch(()=>hit().then(r=>r||caches.match('index.html'))):hit().then(r=>r||net()))});
