// Canvas, sound, match rules, AI, HUD, main loop, input, startup
const toast=t=>{const el=$('toast');el.textContent=t;el.style.opacity=1;clearTimeout(toast.t);toast.t=setTimeout(()=>el.style.opacity=0,1400)};
const SK='gb-fighter-float';
// Online match: both players run the fight on their own screen. Each device plays its own fighter from the keyboard or touch pad
// and gets the other player's moves over the link; the host's health, power and round numbers always win.
const ONL={on:0,host:0,rk:{},rRun:0,rid:null,opp:null,mine:null,oppReady:0,oppP:null,starting:0,tx(){},step(){},remote(){},pick(){},again(){},toSelect(){},drop(){},showOpp(){},me:()=>ONL.host?P1:BOT,op:()=>ONL.host?BOT:P1};
// ---------- stage, effects ----------
const st=$('st'),g=st.getContext('2d'),GY=405,HOR=170,D0=520;let W=800,H=480,mode='title',train=0,paused=0,fx=[],shake=0,freeze=0,flash=0,punch=0,trails,TINT='',R_={},AC,mute=0;
const PITCH=.92,DIST=900;
function fit(){const dp=devicePixelRatio||1,a0=(window.innerWidth||800)/(window.innerHeight||480),a=mode=='edit'&&a0<1.05?a0/.46:a0;
 if(a>=4/3){H=480;W=Math.round(480*a)}else{W=640;H=Math.round(640/a)}const d=HQ?Math.max(1,Math.min(Math.max(innerHeight*dp/H,innerWidth*dp/W),Math.sqrt(3.7e6/(W*H)))):Math.min(dp,800/H);st.width=Math.round(W*d);st.height=Math.round(H*d)}
// where the fighter stands in the Fighter Lab: left side on wide screens, centred above the panel on tall ones
const labPos=()=>innerWidth<innerHeight*1.05?{x:W/2,gy:H*.88}:{x:W*.27,gy:GY};
fit();for(const id of ['gfx','gfx2']){const b=$(id);if(b)b.textContent='Graphics: '+(HQ?'high':'low')}addEventListener('resize',()=>{fit();if(mode=='select')setTimeout(()=>hover(cursor),80)});
function beep(hz,len,type='square'){if(mute||mode=='title')return;try{AC=AC||new AudioContext();const o=AC.createOscillator(),v=AC.createGain(),t=AC.currentTime;o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(40,t+len);v.gain.setValueAtTime(.12,t);v.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(v).connect(AC.destination);o.start(t);o.stop(t+len)}catch(e){}}
// ---------- match ----------
const P1=new Fighter(1,0),BOT=new Fighter(-1,1);let cam={a:0,mx:0,mz:0,z:.75},lastD=0,runTap=0,lastK='',runTap2=0,lastD2=0,lastK2='',PVP=0,WATCH=0;
// local 2P: 1P on the left of the keyboard, 2P on the right. Values are button numbers (J K L U O H I P order)
const K1={j:0,k:1,l:2,u:3,o:4,h:5,y:6,p:7},K2={1:0,2:1,3:2,4:3,5:4,6:5,7:6,8:7};
const PVPHELP='<p><b>1P</b>: WASD move (double-tap to run), Space jumps, Left Shift blocks (Shift+S low). J K L attack, U launch up, O slam down, H heavy, Y signature (full power gauge), I dash, P throw.<br><b>2P</b>: Arrow keys move, Enter jumps, Right Shift blocks. 1 2 3 attack, 4 launch up, 5 slam down, 6 heavy, 7 signature, 8 throw, 9 dash.<br>Walk toward or away while pressing the first two buttons for command moves. Throws beat blocking. Under 30 health you get RAGE damage.</p>';
function round(){if(ONL.on&&ONL.host)ONL.rid=(ONL.rid||0)+1;ULT=null;SFX=null;fx=[];clearGround();resetWorld();cam={a:0,mx:0,mz:0,z:.8};P1.reset(-150,1);BOT.reset(150,-1);P1.opp=BOT;BOT.opp=P1;Object.assign(R_,{ph:'intro',t:1500,time:60000});if(mode=='play'&&!train)say(['startmatch','round2','round3'][Math.min(R_.n,3)-1],1)}
// story mode: every match (next opponent or retry) moves to a different stage
function storyStage(){if(!CAMP.on||ONL.on||typeof setStage!='function'||typeof STG=='undefined')return;const k=Object.keys(STG);setStage(k[(k.indexOf(stage)+1)%k.length])}
function match(){storyStage();Object.assign(BOT,{hist:[],br:0,jumps:0,upY:0,go:0,think:0,cool:0});BOT.iv=PVP?[0,0]:null;R_={n:1,w:[0,0]};$('end').classList.add('hide');moveList();round()}
function setMode(m){mode=m;if(m=='title')CAMP.on=0;paused=0;if(m!='play')WATCH=0;document.body.classList.toggle('watch',!!WATCH);for(const [id,on] of [['pause',0],['vs',0],['end',0],['title',m=='title'],['sel',m=='select'],['cc',m=='edit'||m=='play'||m=='select'||m=='title']])$(id).classList.toggle('hide',!on);document.body.classList.toggle('play',m=='play');document.body.classList.toggle('demo',m=='title');document.body.classList.toggle('lab',m=='edit');if(window.stopSay)stopSay();if(m=='title'&&ONL.on)ONL.drop();if(m=='title')PVP=0;document.body.classList.toggle('pvp',!!PVP&&!ONL.on);document.body.classList.toggle('picking',m=='select');ULT=null;SFX=null;fit();resetWorld();
 for(const k in keys)keys[k]=0;if(m=='play')match();else{fx=[];clearGround();P1.reset(0,1);P1.style=myStyle;P1.set=out;P1.alt=0;moveList()}if(m=='title')demoStart();if(m=='edit')drawGym();scrollTo(0,0)}
function pause(v){if(mode!='play')return;paused=ONL.on?0:v;$('pause').classList.toggle('hide',!v);for(const k in keys)keys[k]=0}
// Campaign bot. t is its skill: the first fight already starts at .3, the boss is 1.
// It never gets extra health or damage, it only reads the fight better and wastes less time.
// VS CPU difficulty. Tarantado is the same level as the final story boss.
const VSLV={easy:.3,medium:.85,hard:1.4,tarantado:2.4},VSNAME={easy:'EASY',medium:'MEDIUM',hard:'HARD',tarantado:'TARANTADO'};
let VSDIF=VSLV[lsGet('gb-dif')]?lsGet('gb-dif'):'medium';
// a real fight against the CPU (story or VS bot), not training, watch, 2P or online
const smartOn=()=>mode=='play'&&!PVP&&!WATCH&&!train&&!ONL.on;
const skill=()=>CAMP.on?storySkill():VSLV[VSDIF],mix=(a,z)=>a+(z-a)*skill();
// top level: story Freedom and Tarantado. Same health, damage and speed as anyone, it just plays better
const elite=()=>skill()>=.8;
// Boss and Freedom buffs. out = damage it deals, inn = damage it takes (below 1 = tougher), spd = game speed of the fighter.
// All tiers are neutral now: no damage, health or speed buffs for anyone. Bosses and Freedom only play better (skill). Raise these if you ever want stat buffs back.
const BUFF=[{out:1,inn:1,spd:1},{out:1,inn:1,spd:1},{out:1,inn:1,spd:1}];
const botOn=()=>CAMP.on||smartOn();
function botTier(){if(!botOn())return 0;if(BOT.style=='freedom'&&skill()>=2)return 2;
 return (CAMP.on?typeof RUN!='undefined'&&RUN[storyNow()]&&RUN[storyNow()].boss:VSDIF=='tarantado')?1:0}
const botK=f=>f===BOT?BUFF[botTier()]:BUFF[0];
{const s0=Fighter.prototype.step;Fighter.prototype.step=function(dt,o){return s0.call(this,this===BOT?dt*botK(this).spd:dt,o)}}
// every string the CPU knows: signature strings (the long chain included) and, when off cooldown, the chase combos
const basicStr=b=>SIG[b.style].slice(0,3).map(s=>s[1]),
 newStr=b=>[...SIG[b.style].slice(3).map(s=>s[1]),...(!(b.rushCd>0)&&window.AirCombat?AirCombat.RUSH_KEYS:[])],
 pickStr=b=>{const n=newStr(b),a=n.length&&Math.random()<Math.min(.75,Math.max(0,mix(-.1,.7)))?n:basicStr(b);return a[Math.random()*a.length|0]};
// sizing you up: in neutral the CPU paces around the edge of your reach, circling and feinting, before it commits.
// Returns true while it is still reading you. Sharper CPUs think for a shorter time and break off sooner.
function stalk(b,p,dt,d,s){const k=Math.min(1.5,s),stop=b.stun>0||b.atk||b.auto.length||b.y||p.atk||p.stun>0||p.state||p.y>30||d>330||d<105+k*25;
 b.cool=(b.cool||0)-dt;
 if(stop){if(b.think>0){b.think=b.ss=b.t2=0}return false}
 if(!(b.think>0)){if(b.cool>0)return false;b.think=(700+Math.random()*700)*(1.2-.4*k);b.cool=b.think+1100+Math.random()*1700;b.pace=0}
 b.think-=dt;b.pace-=dt;
 if(b.pace<=0){b.pace=180+Math.random()*260;const r=Math.random();b.pm=d<165?-1:d>240?1:r<.3?-1:r<.55?1:0;b.ps=Math.random()<.65?(Math.random()<.5?1:-1):0}
 b.mv=b.pm;b.ss=b.ps;b.run=b.blk=b.low=0;if(b.think<=0)b.ss=b.t2=0;return true}
// past skill 1 the reaction times stop shrinking at half their target, so they can never go negative
function campAi(b,p,dt){const t=skill(),v=(a,z)=>{const x=a+(z-a)*t;return z<a?Math.max(x,z*.5):x},R=n=>Math.random()*n|0,odds=n=>Math.random()<n,d=Math.hypot(p.p.x-b.p.x,p.p.z-b.p.z),A=p.atk;
 b.t2=(b.t2||0)-dt;
 // it remembers your habits: how much you block, how often you jump
 const E=elite();b.br=(b.br||0)+((p.blk?1:0)-(b.br||0))*Math.min(1,dt/1500);if(p.y>0&&!b.upY&&!p.state)b.jumps=Math.min(6,(b.jumps||0)+1);b.upY=p.y>0;
 // airborne (a jump or a launch): it can still raise its guard against your next hit, but not during a chase combo
 if(b.y>0&&b.hp>0&&!ULT&&!b.atk&&!(window.AirCombat&&AirCombat.rush)){
  if(A&&A!==b.airSeen){b.airSeen=A;b.airG=odds(Math.min(.95,v(.25,.9))*(b.state?.6:1))}
  if(A&&!A.done&&d<240&&b.airG){b.blk=1;b.low=0;b.mv=b.ss=0;b.run=0;b.airBlk=1;return}}
 if(b.airBlk){b.blk=0;b.airBlk=0}
 if(b.state)return;
 // hit stun: it can hold block to get out of your combo, the same way you can with Shift
 if(b.stun>0){if(b.hp<b.was)b.escape=odds(Math.min(.8,v(0,.65)));b.wasStun=1;b.was=b.hp;b.blk=b.escape&&b.hurt<v(20,100)?1:0;b.low=0;b.auto=[];return}
 b.was=b.hp;
 if(b.wasStun){b.wasStun=0;if(odds(Math.min(.5,v(.2,.6))))b.rt=Math.min(420,v(180,520))}
 if(b.atk)b.hadAtk=1;else if(b.hadAtk){b.hadAtk=0;if(odds(Math.min(.4,v(.25,.65))))b.rt=Math.min(320,v(150,420))}
 // retreat: back out of range for a moment so you cannot just keep pressing
  const flag=A&&FLAG[A.n]||'';
 // one roll for each of your moves
 // the more you repeat a move, the better it reads it
 if(A&&A!==b.seen){b.seen=A;const h=b.hist||(b.hist=[]),rep=h.filter(n=>n==A.n).length;h.push(A.n);if(h.length>6)h.shift();
  b.guard=odds(Math.min(.99,v(.2,.92)+rep*v(0,.05)));b.right=odds(Math.min(.98,v(.6,.97)+rep*v(0,.03)));b.pun=odds(v(.3,.98));b.dodge=odds(Math.min(.5,v(0,.35)))}
 // dash: slip out of your attack on invincible frames (back or sideways), then hit back. Better CPUs do it more often.
 if(window.Dash&&A&&!A.done&&b.dodge&&!b.atk&&!b.auto.length&&!b.y&&d<200&&A.t>=v(110,40)&&Dash.ready(b)){b.dodge=0;const back=odds(.55);
  Dash.go(b,back?-1:0,back?0:(odds(.5)?1:-1));b.dashPun=odds(Math.min(.95,v(.4,.95)));return}
 // after a dash: lunge in with a combo while the follow-up window is open
 if(b.dashFollow>0&&b.dashPun&&!b.atk&&!b.auto.length&&!b.y&&p.state!='down'){
  if(d<170){b.dashPun=0;b.blk=b.low=b.mv=0;rush();return}
  if(d<340){b.blk=b.low=0;b.mv=1;b.run=1;return}}
 // retreat: back out of range for a moment, but keep the guard up while your attack is coming (it used to just walk into jabs)
 b.rt=(b.rt||0)-dt;if(b.rt>0&&!b.atk&&!p.stun&&d<240){
  if(A&&!A.done&&d<205&&b.guard&&A.t>=v(160,40)){const low=flag[0]=='l';b.blk=1;b.low=b.right?low:!low;b.mv=b.ss=0;b.run=0;return}
  b.blk=b.low=0;b.mv=-1;b.run=d<150;return}
 const hitting=p.stun>0&&!p.blk,air=p.state=='air'&&p.y<170;
 // combo sequences: follow a real route while it connects, stop when you block it
 if(b.atk){if(p.blk&&odds(v(.3,.95))){b.auto=[];return}
  if(!b.auto.length&&b.atk.done&&b.atk.q==null&&!b.atk.fin&&(hitting||air)){const seq=b.chain.join(''),next=[...SIG[b.style].map(s=>s[1]),...newStr(b),...Object.keys(COMBOS)].filter(c=>c.length>seq.length&&c.startsWith(seq)&&(c[seq.length]!='I'||b.meter>=100));
   if(next.length&&odds(v(.35,1)))attack(b,LET.indexOf(next[R(next.length)][seq.length]))}
  return}
 if(b.auto.length){if(p.blk&&odds(dt/v(300,60)))b.auto=[];return}
 // about to be hit: it throws a quick jab first while your move is still winding up, or as you walk into range
 if(!b.y&&!b.atk&&d<150&&(A&&!A.done&&A.t<150&&!b.guard&&odds(dt/v(260,30))||!A&&(p.mv||p.run)&&odds(dt/v(700,70)))){b.blk=b.low=0;attack(b,0);return}
 // already charging in on a whiff: keep going unless you start another move
 if(A&&!A.done)b.go=0;
 if(b.go>0){b.go-=dt;b.blk=b.low=b.ss=0;if(d<135){b.go=0;rush();return}b.mv=b.run=1;return}
 // defence
 if(A&&A.n=='throw'){if(b.guard&&d<140){jump(b);return}}
 else if(A&&b.guard&&A.t>=v(220,70)&&d<195&&!b.y){const low=flag[0]=='l';b.blk=1;b.low=b.right?low:!low;b.mv=b.ss=0;b.t2=v(260,90);
  if(!(A.done&&!A.more&&b.pun))return}
 // the top level also runs in from further out to punish a whiff
 if(E&&b.pun&&A&&A.done&&!A.more&&d>=165&&d<280){b.pun=0;b.go=400;return}
 // punish: the moment your move is over, or whiffs
 if(b.pun&&A&&A.done&&!A.more&&d<165){b.pun=0;b.blk=b.low=0;if(d<135){rush();return}b.mv=b.run=1;b.t2=120;return}
 // stun lock: keep the pressure on while you are stunned or in the air
 if((hitting||air)&&p.safe<=0){b.blk=b.low=0;if(d>130){b.mv=1;b.run=d>200;return}
  if(odds(dt/v(160,12))){b.mv=0;if(air)attack(b,[0,1,3,4][R(4)]);else rush()}return}
 // anti-air
 if(p.y>30&&!p.state&&d<150&&!b.y){b.blk=0;if(odds(dt*(1+(b.jumps||0)*v(0,.25))/v(400,40)))attack(b,3);return}
 // wake-up: get into range and strike as your recovery protection ends
 if(p.state=='down'||p.safe>90){b.blk=0;b.mv=d>105?1:d<75?-1:0;b.run=d>220;return}
 if(stalk(b,p,dt,d,t))return;
 // you like to block: it walks up and grabs you
 if(!A&&d<115&&b.br>.3&&odds(b.br*v(0,.012)*dt/16)){b.blk=b.low=b.mv=0;attack(b,7);return}
 if(b.t2>0)return;b.blk=b.low=b.ss=0;b.t2=v(330,45)*(.7+Math.random()*.6);
 if(d>135){b.mv=1;b.run=d>210;
  // dash in from mid range, then follow up with a combo
  if(window.Dash&&d>230&&d<430&&Dash.ready(b)&&odds(dt/Math.max(450,v(2600,500)))){Dash.go(b,1,0);b.dashPun=1;return}
  // spacing: hang back just outside your reach while you swing, then run in
  if(A&&!A.done&&d<230){b.mv=-1;b.run=0}else if(d<230&&odds(v(.05,.2)))b.ss=odds(.5)?1:-1;else if(d>230&&odds(.06))jump(b);return}
 b.mv=0;
 // your block: throw it, or go low or overhead against it
 if(p.blk&&d<115&&odds(v(.45,.85))){attack(b,7);return}
 if(p.blk){const i=[0,1,2,3,4,5].find(i=>(FLAG[mv(b,i)]||'')[0]==(p.low?'o':'l'));if(i!=null&&odds(v(.2,.8))){attack(b,i);return}}
 if(odds(v(.5,.95)))rush();else{b.blk=1;b.low=odds(.25);b.t2=v(260,140)}
 function rush(){b.blk=b.low=b.mv=0;
  // the top level picks the best answer: grab a blocker, spend the gauge only on a sure hit, otherwise its longest combo
  if(E){if(p.blk&&d<115){attack(b,7);return}
   if(b.meter>=100&&p.stun>0){attack(b,6);return}
   const chase=!(b.rushCd>0)&&window.AirCombat?AirCombat.RUSH_KEYS:null,long=SIG[b.style].slice(3).map(s=>s[1]),pool=chase||(long.length?long:basicStr(b));
   playString(b,pool[R(pool.length)]);return}
  if(b.meter>=100&&(p.stun>0||odds(v(.1,.4))))attack(b,6);
  else if(odds(v(.35,.85)))playString(b,pickStr(b));
  else attack(b,[0,0,1,2,5][R(5)],odds(.25)?1:0)}}
// the big button on the end screen: next opponent after a win, same one after a loss
function campAgain(){if(ONL.on){ONL.again();return}if(!CAMP.on){match();return}if(!R_.win){CAMP.lvl=(CAMP.lvl+1)%LADDER.length;$('end').classList.add('hide');document.body.classList.remove('play');versus()}else match()}
function ai(b,p,dt){if(PVP)return;if(b==BOT&&(CAMP.on||smartOn())){campAi(b,p,dt);return}b.t2=(b.t2||0)-dt;if(train){b.mv=b.ss=b.blk=0;return}if(b.stun>0||b.auto.length)return;const d=Math.hypot(p.p.x-b.p.x,p.p.z-b.p.z),R=n=>Math.random()*n|0;
 if(b.atk){b.think=0;if(b.atk.done&&b.atk.q==null&&!b.atk.fin&&Math.random()<dt/220)attack(b,R(6));return}
 if(p.atk&&d<160&&!b.blk&&Math.random()<dt/420){b.blk=1;b.low=(FLAG[p.atk.n]||'')[0]=='l';b.mv=b.ss=0;b.t2=380;return}
 if(stalk(b,p,dt,d,.5))return;
 if(b.t2>0)return;b.blk=b.low=0;b.ss=0;b.t2=220+Math.random()*320;const r=Math.random();
 if(d>120){b.mv=1;b.run=d>240;if(r<.1)jump(b);else if(r<.18)b.ss=r<.14?1:-1}
 else{b.mv=0;if(p.blk&&d<100&&r<.3)attack(b,7);else if(r<.18)playString(b,SIG[b.style][R(3)][1]);else if(r<.3)attack(b,R(2),Math.random()<.6?1:-1);else if(r<.58)attack(b,b.meter>=100&&R(4)==0?6:[0,0,1,2,3,4,5][R(7)]);else if(r<.72){b.blk=1;b.t2=450}else if(r<.8)b.mv=-1;else if(r<.88)jump(b)}}
function bar(x,y,w,h,v,col,right){g.fillStyle=col;const l=w*Math.max(0,v)/100;g.fillRect(right?x+w-l:x,y,l,h)}
const FONT='Anton, Impact, sans-serif',FS=1.4;
function txt(t,x,y,size,col='#fff',al='center'){g.font=size*FS+'px '+FONT;g.textAlign=al;g.lineWidth=Math.max(3,size/4);g.strokeStyle='#000';g.lineJoin='miter';g.miterLimit=2;g.strokeText(t,x,y);g.fillStyle=col;g.fillText(t,x,y)}
// text that shrinks to fit a width
function fitTxt(t,x,y,size,max,col,al){g.font=size*FS+'px '+FONT;const w=g.measureText(t).width;txt(t,x,y,w>max?size*max/w:size,col,al)}
function slant(x,y,w,h,k,fill){g.fillStyle=fill;g.beginPath();g.moveTo(x+k,y);g.lineTo(x+w+k,y);g.lineTo(x+w-k,y+h);g.lineTo(x-k,y+h);g.closePath();g.fill()}
// ---------- in-match HUD: bevelled metal, glossy bars, burning power gauge ----------
const grad=(x0,y0,x1,y1,...stops)=>{const gr=g.createLinearGradient(x0,y0,x1,y1);stops.forEach((c,i)=>gr.addColorStop(i/(stops.length-1),c));return gr};
function gem(x,y,r,on){g.fillStyle=grad(x,y-r,x,y+r,'#fff','#7d8798','#d8dee8');g.beginPath();g.arc(x,y,r+2,0,7);g.fill();const gr=g.createRadialGradient(x-r*.35,y-r*.4,0,x,y,r);
 gr.addColorStop(0,on?'#fffbe0':'#565a78');gr.addColorStop(.45,on?'#ffc400':'#2a2c46');gr.addColorStop(1,on?'#9a4a00':'#0e0f1e');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();if(on)glowAt(x,y,r*2.4,r*2.4,'#ffb000',.5)}
// a row of fire licking up from a line
function hudFire(x,y,w,h,t,n,a=1){const C=['#ff5a0a','#ff9a14','#ffd45a'];g.save();g.globalCompositeOperation='lighter';
 glowAt(x+w/2,y,w*.62,h*.55,'#ff6a10',.45*a);
 for(let i=0;i<n;i++){const age=(t*(1.3+seeded(i)*1.2)+seeded(i+1))%1,px=x+((i+.5)/n)*w+Math.sin(t*5+i*2+age*5)*5*age+(seeded(i+2)-.5)*8,py=y-age*h*(.5+seeded(i+3)*.8),r=(5+seeded(i+4)*7)*(1-age*.65)*(h/34);
  puffAt(px,py,r*1.5,C[0],a*(1-age)*.75,i+t*2,i,1.7);puffAt(px,py+r*.25,r,C[age<.35?2:1],a*(1-age)*.8,i-t*3,i+1,1.5)}
 g.restore()}
function hpBar(f,r,x,y,bw,h,k,now){const s=r?-1:1,low=f.hp<30&&f.hp>0,pulse=.5+.5*Math.sin(now/90);
 const draw=(v,fill,yy,hh)=>{const l=bw*Math.max(0,Math.min(100,v))/100;if(l>0)slant(r?x:x+bw-l,yy,l,hh,k*hh/h,fill)};
 if(low)glowAt(x+bw/2,y+h/2,bw*.65,h*1.9,'#ff1a30',.35+.4*pulse);
 g.save();g.shadowColor='rgba(0,0,0,.65)';g.shadowBlur=8;g.shadowOffsetY=3;slant(x-5,y-5,bw+10,h+10,k*1.4,'#0b0d14');g.restore();
 slant(x-4,y-4,bw+8,h+8,k*1.3,grad(0,y-4,0,y+h+4,'#ffffff','#aab4c6','#4a5266','#e4e9f2','#6a7286'));
 slant(x-1,y-1,bw+2,h+2,k*1.05,'#07080e');slant(x,y,bw,h,k,grad(0,y,0,y+h,'#160a14','#3a1426','#24101c'));
 draw(f.lag,grad(0,y,0,y+h,'#ff9a9a','#e8203c','#7a0618'),y,h);
 draw(f.hp,low?grad(0,y,0,y+h,'#ffd08a','#ff6a10','#d81818','#6a0408'):grad(0,y,0,y+h,'#fffce0','#ffe23a','#ffa600','#a84e00'),y,h);
 draw(f.hp,grad(0,y,0,y+h*.45,'rgba(255,255,255,.85)','rgba(255,255,255,.08)'),y+1,h*.42);
 // a band of light that slides along the remaining health
 g.save();const l=bw*Math.max(0,f.hp)/100,hx=r?x:x+bw-l;if(l>2){g.beginPath();g.moveTo(hx+k,y);g.lineTo(hx+l+k,y);g.lineTo(hx+l-k,y+h);g.lineTo(hx-k,y+h);g.clip();const p=((now/1700+r*.5)%1.6)-.3,sx=x+(r?p:1-p)*bw;g.globalCompositeOperation='lighter';slant(sx-12,y,24,h,k*2,grad(sx-20,0,sx+20,0,'rgba(255,255,255,0)','rgba(255,255,255,.5)','rgba(255,255,255,0)'))}g.restore();
 g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1.2;g.beginPath();for(let i=1;i<10;i++){const xx=x+bw*i/10;g.moveTo(xx+k,y+1);g.lineTo(xx-k,y+h-1)}g.stroke();
 txt(Math.ceil(Math.max(0,f.hp))+'',r?x+bw-12:x+12,y+h-3,10,'#fff',r?'right':'left')}
function powerGauge(f,r,now){const mw=Math.max(60,Math.min(170,W/2-266)),mx=r?W-176-mw:176,y=50,h=12,ready=f.meter>=100,t=now/1000,al=r?'right':'left',tx=r?W-176:176;
 slant(mx-4,y-4,mw+8,h+8,4,grad(0,y-4,0,y+h+4,'#ffffff','#9aa4b8','#3a4256','#d8dee8'));slant(mx-1,y-1,mw+2,h+2,3,'#07080e');
 for(let i=0;i<10;i++){const n=r?9-i:i,v=Math.max(0,Math.min(1,f.meter/10-n)),sx=mx+i*mw/10+2,sw=mw/10-4;slant(sx,y+1,sw,h-2,2.5,'#1a1a30');
  if(v>0){const l=sw*v;slant(r?sx+sw-l:sx,y+1,l,h-2,2.5,ready?grad(0,y,0,y+h,'#fffbe0','#ffc21a','#ff5a08','#8a1602'):grad(0,y,0,y+h,'#eadcff','#a45cff','#5a22c8','#2a0c70'));slant(r?sx+sw-l:sx,y+2,l,4,1,'rgba(255,255,255,.45)')}}
 if(ready){hudFire(mx,y-2,mw,h+6,t*1.4+3+r,HQ?20:12,.8);txt('SIGNATURE READY (I)',tx,77,10,grad(0,66,0,78,'#fffbe0','#ffd23a','#ff6a10'),al)}
 else txt('POWER  '+Math.floor(f.meter)+'%',tx,75,8,'#e8ecff',al)}
function hud(dt){const now=performance.now(),bw=W/2-92,blink=now/160&1;
 g.fillStyle=grad(0,0,0,100,'rgba(4,4,14,.7)','rgba(4,4,14,0)');g.fillRect(0,0,W,100);
 [P1,BOT].forEach((f,r)=>{const s=r?-1:1,k=-5*s,x=r?W/2+40:W/2-40-bw,low=f.hp<30&&f.hp>0,side=r?'#ff2d46':'#27a8ff',al=r?'right':'left',tx=r?W-12:12;
  hpBar(f,r,x,16,bw,20,k,now);
  // portrait in a metal frame, burning when the gauge is full
  const px=r?W-58:10;if(f.meter>=100)hudFire(px-2,90,52,54,now/1000+r*7,HQ?16:10);
  g.fillStyle=grad(px,42,px+48,90,'#ffffff','#8a94a8','#2c3244','#d8dee8');g.beginPath();g.roundRect(px,42,48,48,7);g.fill();
  g.save();g.beginPath();g.roundRect(px+3,45,42,42,5);g.fillStyle=grad(0,45,0,87,r?'#5a1420':'#10365a','#08080f');g.fill();g.clip();g.drawImage(tint('head',f.alt?'hue-rotate(150deg)':'',f.set),px-2,40,52,52);g.restore();
  g.strokeStyle=side;g.lineWidth=2;g.beginPath();g.roundRect(px+3,45,42,42,5);g.stroke();
  fitTxt(f.name.toUpperCase(),r?W-66:66,59,12,Math.min(100,bw-76),grad(0,44,0,62,'#ffffff','#ffffff','#b8c4e0'),al);txt(ST[f.style].n.toUpperCase(),r?W-66:66,76,8,r?'#ffb0bc':'#9fd8ff',al);
  for(let w=0;w<2;w++)gem(W/2+(r?1:-1)*(54+w*18),50,6,R_.w[r]>w);
  powerGauge(f,r,now);
  if(low&&blink)txt('RAGE!',tx,108,11,'#ff2d46',al);
  if(f.cn>1){const gold=grad(0,142,0,170,'#fffbe0','#ffd400','#ff7a00');txt(f.cn+' HITS',tx,168,22,gold,al);txt(f.cdmg+' DMG',tx,188,10,'#fff',al)}
  if(f.bt>0){f.bt-=dt;fitTxt(f.banner,tx,134,14,W/2-60,'#ff7a8a',al)}});
 // timer badge
 const hex=(rx,ry,fill)=>{g.fillStyle=fill;g.beginPath();g.moveTo(W/2-rx,27);g.lineTo(W/2-rx*.6,27-ry);g.lineTo(W/2+rx*.6,27-ry);g.lineTo(W/2+rx,27);g.lineTo(W/2+rx*.6,27+ry);g.lineTo(W/2-rx*.6,27+ry);g.closePath();g.fill()};
 hex(35,25,'#0b0d14');hex(33,23,grad(0,4,0,50,'#fff4b8','#c8940c','#6a4a00','#ffe27a'));hex(28,19,grad(0,8,0,46,'#2a2c4a','#0a0a16'));
 const sec=Math.ceil(R_.time/1000);txt(train?'∞':sec,W/2,38,train?22:18,!train&&sec<=10?'#ff2d46':grad(0,14,0,40,'#ffffff','#ffd400'));txt(train?'TRAINING':'ROUND '+R_.n,W/2,70,8);txt('WIND '+'>'.repeat(1+(WIND.g*3.99|0)),W/2,86,7,'#9fd8ff');
 if(ULTBTN)ULTBTN.classList.toggle('ready',(ONL.on?ONL.me():P1).meter>=100);
 if(train&&H>360){txt('COMBOS',12,214,9,'#8ff0ff','left');SIG[P1.style].forEach((c,i)=>txt([...c[1]].join(' ')+'  '+c[0].toUpperCase(),12,232+i*17,8,'#fff','left'));txt('P THROW  Y ULT  I DASH',12,285,8,'#9a9ac8','left')}
 for(const f of [P1,BOT])if(f.state&&f.hp>0)txt(f.state=='air'?'JUGGLE':f.state=='slam'?'SLAM':f.state=='crit'||f.state=='skid'?'CRITICAL':'DOWN',f.scr.x,f.scr.gy-((f.state=='down'||f.state=='skid'?80:200)+f.y)*f.scr.sc,9,f.state=='air'?'#8ff0ff':'#ff7a8a');
 txt(ONL.on?(ONL.host?'YOU':'OPP'):'1P',P1.scr.x,P1.scr.gy+18,9,'#27a8ff');if(PVP)txt(ONL.on?(ONL.host?'OPP':'YOU'):'2P',BOT.scr.x,BOT.scr.gy+18,9,'#ff2d46')}
// a knockout drains the colour out of the scene
let KOFADE=0;
function koFilter(real){KOFADE=mode=='play'&&R_.msg=='K.O.'&&(R_.ph=='ko'||R_.ph=='end')?Math.min(1,KOFADE+real/200):0;if(!KOFADE)return;
 g.save();g.globalAlpha=KOFADE;g.globalCompositeOperation='saturation';g.fillStyle='#000';g.fillRect(0,0,W,H);
 g.globalCompositeOperation='overlay';g.globalAlpha=KOFADE*.45;g.drawImage(BLOOM_SNAP(),0,0,W,H);
 g.globalCompositeOperation='source-over';g.globalAlpha=KOFADE;const v=g.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,Math.max(W,H)*.65);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.7)');g.fillStyle=v;g.fillRect(0,0,W,H);g.restore()}
function announce(big,small){const y=H*.44,size=Math.min(54,(W-60)/Math.max(5,big.length));g.fillStyle='#000c';g.fillRect(0,y-52,W,small?118:100);g.fillStyle='#ff2d46';g.fillRect(0,y-56,W,4);g.fillRect(0,y+(small?66:48),W,4);
 txt(big,W/2+4,y+size/2+2,size,'#ff2d46');txt(big,W/2,y+size/2-2,size,'#ffd400');if(small)fitTxt(small,W/2,y+52,11,W-40,'#fff','center')}
function logic(dt){
 if(R_.ph=='intro'){R_.t-=dt;if(R_.t<=0)R_.ph='fight';P1.iv=[0,0];P1.blk=0;if(PVP){BOT.iv=[0,0];BOT.blk=0}}
 else if(R_.ph=='fight'){const k=keys,ix=PVP?(k.d?1:0)-(k.a?1:0):(k.d||k.arrowright?1:0)-(k.a||k.arrowleft?1:0),iz=PVP?(k.s?1:0)-(k.w?1:0):(k.s||k.arrowdown?1:0)-(k.w||k.arrowup?1:0),l=Math.hypot(ix,iz)||1;
  if(ONL.on){const me=ONL.me(),op=ONL.op(),rk=ONL.rk,mx=(k.d||k.arrowright?1:0)-(k.a||k.arrowleft?1:0),mz=(k.s||k.arrowdown?1:0)-(k.w||k.arrowup?1:0),ml=Math.hypot(mx,mz)||1,rx=(rk.d?1:0)-(rk.a?1:0),rz=(rk.s?1:0)-(rk.w?1:0),rl=Math.hypot(rx,rz)||1;
   me.iv=[mx/ml,mz/ml];me.run=runTap&&(mx||mz);me.blk=!!k.shift&&!me.y&&!me.atk;me.low=me.blk&&mz>0;
   op.iv=[rx/rl,rz/rl];op.run=ONL.rRun&&(rx||rz);op.blk=!!rk.shift&&!op.y&&!op.atk;op.low=op.blk&&rz>0}
  else{
  if(!WATCH){P1.iv=[ix/l,iz/l];P1.run=runTap&&(ix||iz);P1.blk=!!k.shift&&!P1.y&&!P1.atk;P1.low=P1.blk&&iz>0}else{P1.iv=BOT.iv=null;ai(P1,BOT,dt)}
  if(PVP){const qx=(k.arrowright?1:0)-(k.arrowleft?1:0),qz=(k.arrowdown?1:0)-(k.arrowup?1:0),q=Math.hypot(qx,qz)||1;BOT.iv=[qx/q,qz/q];BOT.run=runTap2&&(qx||qz);BOT.blk=!!k.shiftr&&!BOT.y&&!BOT.atk;BOT.low=BOT.blk&&qz>0}}
  ai(BOT,P1,dt)
  if(train){for(const f of [P1,BOT]){if(f.stun<=0&&!f.opp.atk)f.hp=100;f.meter=100}}else R_.time-=dt;
  if(!train&&!(ONL.on&&!ONL.host)&&(P1.hp<=0||BOT.hp<=0||R_.time<=0)){const win=P1.hp>=BOT.hp?0:1;R_.w[win]++;R_.msg=R_.time<=0?'TIME UP':'K.O.';R_.ph='ko';R_.t=2200;R_.win=win;if(R_.msg=='K.O.'){say('downcomment',1);crowd(1)}}}
 else{P1.iv=[0,0];if(PVP){BOT.iv=[0,0];BOT.blk=0}P1.blk=BOT.mv=BOT.ss=0;R_.t-=dt;if(R_.ph=='ko'&&R_.t<=0&&!(ONL.on&&!ONL.host)){if(R_.w[R_.win]>1){R_.ph='end';matchEnd();$('rematch').textContent=!CAMP.on?'Rematch':R_.win?'Retry':CAMP.lvl<LADDER.length-1?'Next fight':'Play again';$('end').classList.remove('hide')}else{R_.n++;round()}}
  else if(WATCH&&R_.ph=='end'){$('end').classList.add('hide');if(R_.t<=-4000){nextWatch();match()}}}
 areaStep(P1,dt,BOT);areaStep(BOT,dt,P1);for(const f of [P1,BOT]){const floored=f.state=='down'||f.state=='skid';if(floored&&!f.wasDown)crowd();f.wasDown=floored}}

// ---------- title screen: a live CPU-vs-CPU fight behind the menu ----------
let demoT=0,demoCd=0,demoUlt=0,demoBox=0,demoBoxT=0,demoLast=0;
function randomBots(){const a=CAST[Math.random()*CAST.length|0];let b;do b=CAST[Math.random()*CAST.length|0];while(b===a);
 const sa=castSet(a),sb=castSet(b);Object.assign(P1,{style:a[1],set:sa,name:a[0],alt:0});Object.assign(BOT,{style:b[1],set:sb,name:b[0],alt:0})}
// Watch mode: full best-of-three matches between two random CPU fighters, one after another
document.head.append(Object.assign(document.createElement('style'),{textContent:'body.watch #pad,body.watch .skills,body.watch .stickzone,body.watch .joy,body.watch .coach{display:none!important}'}));
$('goWatch').onclick=()=>{PVP=0;CAMP.on=0;openSelect(0,0,1)};
function demoStart(){PVP=0;train=0;randomBots();
 round();Object.assign(R_,{ph:'fight',t:0,time:45000,n:1,w:[0,0]});P1.iv=BOT.iv=null;P1.p.x=-170;BOT.p.x=170;demoCd=5000;demoUlt=0;demoT=0;demoLast=performance.now()}
function demoLogic(dt){P1.iv=BOT.iv=null;
 if(R_.ph=='fight'){ai(P1,BOT,dt);ai(BOT,P1,dt);R_.time-=dt;
  if(ULT&&!demoUlt){ULT.f.meter=0;demoCd=16000}demoUlt=!!ULT;if(demoCd>0){demoCd-=dt;for(const f of [P1,BOT])f.meter=Math.min(f.meter,99)}
  if(P1.hp<=0||BOT.hp<=0||R_.time<=0){R_.ph='ko';R_.t=2600}}
 else{P1.mv=BOT.mv=P1.ss=BOT.ss=0;P1.blk=BOT.blk=0;R_.t-=dt;if(R_.t<=0&&!ULT)demoStart()}
 areaStep(P1,dt,BOT);areaStep(BOT,dt,P1)}
// title screen: cinematic camera, a new shot every 6s (orbit, push-in, wide sweep)
function demoCam(now){const t=now/1000,n=(t/6|0)%3,u=t/6%1,e=u*u*(3-2*u);
 Object.assign(cam,{mx:(P1.p.x+BOT.p.x)/2,mz:(P1.p.z+BOT.p.z)/2,ox:document.body.dataset.menu!='full'&&innerWidth>=innerHeight?-W*.22:0,oy:document.body.dataset.menu!='full'&&innerWidth<innerHeight?-H*.2:0,a:n==0?-.6+e*1.2:n==1?.35-e*.15:.7-e*1.4,z:.72*(n==0?1:n==1?.9+e*.25:.85+e*.1)})}
function demoHud(){if(R_.ph=='ko'){g.setTransform(st.width/W,0,0,st.height/H,0,0);txt('K.O.',W/2+cam.ox,H*.34,40,'#ffd400')}}
let prev=performance.now();
function loop(now){if(now-prev<13){requestAnimationFrame(loop);return}const real=Math.min(33,now-prev);prev=now;stormStep(real);if(!paused&&freeze<=0)FXT+=real;const dt=paused?0:real*(R_.ph=='ko'?.4:1);
 if(mode=='select')drawSelect(now,real);
 if((mode=='edit'||mode=='play'||mode=='title')&&!(mode=='title'&&document.body.classList.contains('remote'))){const demo=mode=='title',play=mode=='play'||demo;if(mode=='edit')labTick(now);
  if((CAMP.on||smartOn())&&ULT&&ULT.f==P1&&!ULT.read){ULT.read=1;BOT.blk=Math.random()<(elite()?.9:mix(.2,.65))?1:0}
  if(freeze>0)freeze-=real;else if(dt){if(ULT){if(play)centred(ULT.f,()=>ultStep(dt));else ultStep(dt);if(demo&&ULT){ULT.f.meter=0;demoCd=16000}if(!play&&ULT)ULT.f.p={x:0,z:0}}else if(demo)demoLogic(dt);else if(play)logic(dt);else{P1.step(dt,null);P1.p={x:0,z:0};P1.fv={x:1,z:0};if(P1.pv=='jump'&&!P1.y)jump(P1)}if(play){stepWorld(dt);camUpdate(dt)}if(demo)demoCam(now)}
  if(ONL.on&&mode=='play')ONL.step(real);
  g.setTransform(st.width/W,0,0,st.height/H,0,0);g.filter='none';const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#0a0a1e');gr.addColorStop(1,'#4a1440');if(mode=='edit')g.clearRect(0,0,W,H);else{g.fillStyle=gr;g.fillRect(0,0,W,H)}
  g.save();const sk=shake>0?(Math.random()-.5)*shake:0;shake=Math.max(0,shake-real*.08);punch*=Math.pow(.99,real);g.translate(W/2+sk,H/2+sk*.6);g.scale(1+punch,1+punch);g.translate(-W/2,-H/2);
  let list;
  if(play){if(!draw3d(now))arena();for(const f of [P1,BOT]){const o=f.opp;f.scr={...proj(f.p.x,f.p.z),dir:o.p.x<f.p.x?-1:1}}list=[P1,BOT]}
  else{const L=labPos();P1.scr={x:L.x,gy:L.gy,sc:1.9,dir:1,d:0};list=[P1]}
  stepGround(paused?0:real*(R_.ph=='ko'&&play?.4:1));drawCracks();
  if(play)stormBack();
  if(ULT)ultOverlay();
  if(play)groundShadows();list.forEach(fighterShadow);SHADOWED=1;scene(clones().concat(list));SHADOWED=0;if(play&&!ULT)occlude();
  drawSpecial(paused?0:real);drawFx(paused?0:real);g.restore();speedLines(paused?0:real);
  if(play){if(STORM.k<.5)atmosphere(now);windFx(now,paused?0:real);stormFront()}
  if(flash>0){g.fillStyle=`rgba(255,255,255,${flash*.6})`;g.fillRect(0,0,W,H);flash-=real/140}
  koFilter(paused?0:real);impactFrame(paused?0:real);
  if(demo)demoHud(now);
  if(mode=='play'){hud(paused?0:real);if(R_.ph=='intro')announce(R_.t>600?'ROUND '+R_.n:'FIGHT!',CAMP.on?storyLabel()+' · '+BOT.name.toUpperCase():smartOn()?'VS CPU · '+VSNAME[VSDIF]:undefined);if(R_.ph=='ko')announce(R_.msg);
   if(R_.ph=='end')announce(ONL.on?((R_.win==(ONL.host?0:1))?'YOU WIN':'YOU LOSE'):PVP?(R_.win?'2P WINS':'1P WINS'):R_.win?'YOU LOSE':CAMP.on&&CAMP.lvl==LADDER.length-1?'CHAMPION!':'YOU WIN','ENTER: '+$('rematch').textContent.toUpperCase()+'   C: CHARACTER SELECT')}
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
 if(k=='escape'){pause(ONL.on?($('pause').classList.contains('hide')?1:0):!paused);return}if(paused||WATCH)return;if(R_.ph=='end'){if(k=='enter')campAgain();if(k=='c'){ONL.on?ONL.toSelect():openSelect(train)}return}
 if(R_.ph!='fight')return;
 if(ONL.on){const me=ONL.me();if(k==' ')jump(me);if(/^([wasd]|arrow.*)$/.test(k)){const t=performance.now();runTap=(k==lastK&&t-lastD<260)||(runTap&&t-lastD<150);lastD=t;lastK=k}if(k in KEY)attack(me,KEY[k],heldDir(me));return}
 if(PVP){const t=performance.now();if(k=='q'||k==' ')jump(P1);if(k=='enter')jump(BOT);
  if(/^[wasd]$/.test(k)){runTap=(k==lastK&&t-lastD<260)||(runTap&&t-lastD<150);lastD=t;lastK=k}
  if(k.startsWith('arrow')){runTap2=(k==lastK2&&t-lastD2<260)||(runTap2&&t-lastD2<150);lastD2=t;lastK2=k}
  if(k=='i')dashKey(P1,['d','a','s','w']);if(k=='9')dashKey(BOT,['arrowright','arrowleft','arrowdown','arrowup']);
  if(K1.hasOwnProperty(k))attack(P1,K1[k],heldDir(P1,['d','a','s','w']));if(K2.hasOwnProperty(k))attack(BOT,K2[k],heldDir(BOT,['arrowright','arrowleft','arrowdown','arrowup']));return}
 if(k==' ')jump(P1);if(/^([wasd]|arrow.*)$/.test(k)){const t=performance.now();runTap=(k==lastK&&t-lastD<260)||(runTap&&t-lastD<150);lastD=t;lastK=k}if(k=='i')dashKey(P1);if(k in KEY)attack(P1,KEY[k],heldDir())}
// dash: toward/away from the held direction, W/S for a side step (not synced online)
function dashKey(f,c){if(!window.Dash)return;const k=keys,z=c?(k[c[2]]?1:0)-(k[c[3]]?1:0):(k.s||k.arrowdown?1:0)-(k.w||k.arrowup?1:0);Dash.go(f,heldDir(f,c),z)}
// keys by position, so Shift held for blocking doesn't turn , . / ; ' [ into other characters; the two Shifts are separate in 2P
const SYM={Comma:',',Period:'.',Slash:'/',Semicolon:';',Quote:"'",BracketLeft:'[',...Object.fromEntries([1,2,3,4,5,6,7,8,9].flatMap(n=>[['Digit'+n,''+n],['Numpad'+n,''+n]]))},nk=e=>e.key=='Shift'?(PVP&&!ONL.on&&e.code=='ShiftRight'?'shiftr':'shift'):SYM[e.code]||e.key.toLowerCase();
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT')return;const k=nk(e);if((mode=='play'||mode=='select'||mode=='vs')&&(k==' '||k=='enter'||k.startsWith('arrow')||(PVP&&mode=='play'&&(K1.hasOwnProperty(k)||K2.hasOwnProperty(k)))))e.preventDefault();if(!e.repeat||mode=='select')press(k)});
addEventListener('keyup',e=>keys[nk(e)]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
for(const [box,list] of [['padm',[[' ','Jump'],['w','▲'],['shift','Block'],['a','◀'],['s','▼'],['d','▶']]],['pada',[['j','J'],['k','K'],['l','L'],['u','U ↑'],['o','O ↓'],['y','ULT'],['i','DASH'],['h','H'],['p','THR']]]])for(const [k,t] of list){const b=mkb(box,t,null);b.onpointerdown=e=>{e.preventDefault();press(k)};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>keys[k]=0}
const ULTBTN=[...$('pada').children].find(b=>b.textContent=='ULT');
// glossier touch buttons, and the ULT button catches fire when it can be used
document.head.append(Object.assign(document.createElement('style'),{textContent:'#pad button,#pbtn{background-image:linear-gradient(180deg,rgba(255,255,255,.34),rgba(255,255,255,.06) 48%,rgba(0,0,0,.28));text-shadow:0 2px 3px #000}#pad button:not(.ready),#pbtn{box-shadow:inset 0 1px 0 rgba(255,255,255,.55),inset 0 -3px 6px rgba(0,0,0,.45),0 3px 8px rgba(0,0,0,.55)}#pad button.ready{background-image:linear-gradient(0deg,#d81e05,#ff8a10 55%,#ffe27a);color:#fff;animation:ultfire .28s ease-in-out infinite alternate}@keyframes ultfire{from{box-shadow:0 -3px 9px 2px #ffb020,0 -9px 18px 3px #ff4a08}to{box-shadow:0 -6px 14px 4px #ffd45a,0 -15px 28px 6px #e81e05}}'}));
const full_=()=>{try{const p=document.documentElement.requestFullscreen();p&&p.catch(()=>{})}catch(e){}};
$('fs').onclick=full_;
$('goPlay').onclick=()=>{PVP=0;CAMP.on=1;openSelect(0)};$('goVs').onclick=()=>{PVP=0;CAMP.on=0;openSelect(0,0,0)};$('goCustom').onclick=()=>openHall();$('goTrain').onclick=()=>{PVP=0;openSelect(1)};$('go').onclick=()=>{PVP=0;openSelect(0,1)};$('back').onclick=$('quit').onclick=$('endMenu').onclick=()=>setMode('title');
$('selOk').onclick=confirmPick;$('selBack').onclick=backPick;$('pSel').onclick=$('endSel').onclick=()=>ONL.on?ONL.toSelect():openSelect(train);$('rematch').onclick=()=>{campAgain();document.activeElement.blur()};
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('roster').addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();e.currentTarget.scrollLeft+=e.deltaY}},{passive:false});
$('pbtn').onclick=()=>{pause(1);$('pbtn').blur()};$('resume').onclick=()=>{pause(0);document.activeElement.blur()};$('again').onclick=()=>{pause(0);match();document.activeElement.blur()};
$('gfx').onclick=$('gfx2').onclick=()=>{HQ=HQ?0:1;$('gfx').textContent=$('gfx2').textContent='Graphics: '+(HQ?'high':'low');fit();build()};
// impact frames flash hard, so they can be switched off (off by default if the device asks for reduced motion)
{const saved=lsGet('gb-impact');IMPON=saved!=null?+saved:matchMedia('(prefers-reduced-motion: reduce)').matches?0:1;
 const b=$('snd').cloneNode();b.id='impf';const show=()=>b.textContent='Impact frames: '+(IMPON?'on':'off');show();b.onclick=()=>{IMPON=IMPON?0:1;lsSet('gb-impact',IMPON);show();b.blur()};$('snd').after(b)}
$('snd').onclick=()=>{mute=!mute;$('snd').textContent='Sound: '+(mute?'off':'on')};
async function initHeroes(){DB=await openDB();await readAll();
 // bring over the single fighter saved by the earlier version
 let old=null;try{old=JSON.parse(lsGet(SK))}catch(e){}
 if(old&&old.parts&&!lsGet('gb-moved')){const i=firstEmpty();if(i>=0){heroes[i]=old;await loadHero(i);await saveTo(i);lsSet('gb-moved',1)}}
 const want=+lsGet('gb-slot')||0,i=heroes[want]||firstEmpty()<0?want:heroes.findIndex(Boolean);await loadHero(i>=0&&i<SLOTS?i:0)}
setStage('lote');setMode('title');requestAnimationFrame(loop);window.__boot&&__boot('stage');initHeroes().then(()=>window.__boot&&__boot('heroes'));