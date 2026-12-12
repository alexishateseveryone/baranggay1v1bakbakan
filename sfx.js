// Sound effects and commentator, loaded from assets/sfx/*.wav
// swing: swing, swing2, swing3   hit: hit, heavyhit, crit, groundbreak, special, block
// crowd: crowdshout
// commentator: startmatch, criticalcomment, downcomment, round2, round3
(()=>{const DIR='assets/sfx/',
 FX={swing:.5,swing2:.5,swing3:.5,hit:.8,heavyhit:.95,crit:.4,groundbreak:1,special:1,crowdshout:.9,hitreal:2.5,heavyhitreal:2.8,critreal:2.5,block:.9},
 VO={startmatch:1,round2:1,round3:1},
 // lines with several takes: one is picked at random each time
 GROUPS={criticalcomment:['criticalcomment','criticalcomment1'],downcomment:['downcomment','downcomment1'],specialcomment:['specialcomment','specialcomment1','specialcomment2'],combocomment:['combocomment','combocomment1','combocomment2']},
 ALT={heavyhitreal:['hitreal'],block:['blocked'],criticalcomment:['critialcomment']}, // spelling fallback
 buf={};let voice=null,voiceEnd=0,lastVo=0;
const ac=()=>{try{AC=AC||new AudioContext();return AC}catch(e){return null}};
async function load(n){const c=ac();if(!c)return;for(const f of [n,...(ALT[n]||[])]){try{const r=await fetch(DIR+f+'.wav');if(!r.ok)continue;buf[n]=await c.decodeAudioData(await r.arrayBuffer());return}catch(e){}}}
// browsers keep audio asleep until the first tap or key
for(const e of ['pointerdown','keydown','touchend'])addEventListener(e,()=>{const c=ac();if(c&&c.state=='suspended')c.resume()},{passive:true});
// returns 1 when the file played, so callers can fall back to the old beep
const LAYER={hit:['hitreal'],heavyhit:['heavyhitreal'],crit:['critreal','heavyhitreal']}; // extra sounds played at the same time
// limiter so the boosted "real" sounds get loud without crackling
let lim=null;const out=c=>{if(!lim){lim=c.createDynamicsCompressor();lim.threshold.value=-3;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.002;lim.release.value=.12;lim.connect(c.destination)}return lim};
const play=(n,vol=1,rate=1)=>{if(mute||mode=='title')return 0;const c=ac(),b=buf[n];if(!c||!b)return 0;
 const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=rate*(1+(Math.random()-.5)*.08);g.gain.value=(FX[n]||1)*vol;s.connect(g).connect(out(c));s.start();
 if(n=='crowdshout'){const t=c.currentTime,d=b.duration/s.playbackRate.value,fade=Math.min(1.8,d*.6);g.gain.setValueAtTime(g.gain.value,t+d-fade);g.gain.linearRampToValueAtTime(0,t+d)} // ease out
 return 1};
window.sfx=(n,vol,rate)=>{let ok=play(n,vol,rate);for(const k of LAYER[n]||[])ok=play(k,vol,rate)||ok;return ok};
// crowd cheer; the gap stops a knockdown and its landing from stacking, force=1 (KO) always plays
let lastCrowd=-1e9;window.crowd=force=>{const t=performance.now();if(!force&&t-lastCrowd<3000)return;if(sfx('crowdshout'))lastCrowd=t};
window.swingSfx=()=>{sfx(['swing','swing2','swing3'][Math.random()*3|0])};
// one commentator line at a time; pri=1 (match and round calls) cuts in, the rest wait for a gap
window.say=(n,pri)=>{if(mute||mode!='play'||train)return;const c=ac(),g0=GROUPS[n]&&GROUPS[n].filter(k=>buf[k]),b=buf[g0?g0[Math.random()*g0.length|0]:n],t=performance.now();if(!c||!b)return;
 if(!pri&&(t<voiceEnd||t-lastVo<1500))return;stopSay();const s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=1;s.connect(g).connect(c.destination);s.start();
 voice=s;voiceEnd=t+b.duration*1000;lastVo=t;s.onended=()=>{if(voice===s)voice=null}};
window.stopSay=()=>{try{voice&&voice.stop()}catch(e){}voice=null;voiceEnd=0};
setTimeout(()=>[...Object.keys(FX),...Object.keys(VO),...Object.values(GROUPS).flat()].forEach(load),400);
// ---------- background music: titlebgm (menus) and matchbgm (fights), .mp3 .ogg or .wav ----------
const BGM={titlebgm:.35,matchbgm:.28},song={};let cur='',src=null,mg=null;
async function loadSong(n){const c=ac();if(!c)return;for(const x of ['.mp3','.ogg','.wav']){try{const r=await fetch(DIR+n+x);if(!r.ok)continue;song[n]=await c.decodeAudioData(await r.arrayBuffer());return}catch(e){}}}
function music(){const c=ac();if(!c||c.state!='running')return;const w=mode=='play'?'matchbgm':'titlebgm',n=!mute&&song[w]?w:'';
 if(n!==cur){if(src){mg.gain.setTargetAtTime(0,c.currentTime,.15);src.stop(c.currentTime+.6);src=null}cur=n;
  if(n){src=c.createBufferSource();src.buffer=song[n];src.loop=true;mg=c.createGain();mg.gain.value=0;src.connect(mg).connect(c.destination);src.start()}}
 if(src)mg.gain.setTargetAtTime(BGM[cur]*(mode=='play'&&paused?.35:1),c.currentTime,.2)}
Object.keys(BGM).forEach(loadSong);setInterval(music,200)})();