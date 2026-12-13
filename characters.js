// Fighter art, drawing editor, pose math, fighting styles, Fighter class, preset roster, how fighters are drawn
const P={head:{w:80,h:80,n:'Head'},torso:{w:62,h:70,n:'Torso'},hand:{w:36,h:36,n:'Hand'},foot:{w:50,h:30,n:'Feet'}};
const S=4,R=Math.PI/180,$=id=>document.getElementById(id),art={};
const mk=k=>{const c=document.createElement('canvas');c.width=P[k].w*S;c.height=P[k].h*S;return c};
function defArt(k,c){const g=c.getContext('2d'),W=c.width,H=c.height;g.clearRect(0,0,W,H);g.lineWidth=10;g.strokeStyle='#1b1035';g.lineJoin='round';
 const B=(x,y,w,h,r,f)=>{g.fillStyle=f;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();g.stroke()},C=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke()};
 if(k=='head'){B(24,30,272,268,130,'#ffb36b');B(16,96,288,40,14,'#ffd23f');C(190,180,34,'#fff');C(255,174,30,'#fff');C(202,184,11,'#1b1035');C(266,178,10,'#1b1035');g.fillStyle='#fff';g.beginPath();g.moveTo(150,232);g.quadraticCurveTo(225,290,290,226);g.closePath();g.fill();g.stroke()}
 if(k=='torso'){B(16,16,W-32,H-32,90,'#ff3e8a');B(16,150,W-32,34,4,'#fff')}
 if(k=='hand'){B(8,44,34,56,10,'#fff');C(84,72,52,'#2a7fff');B(52,14,52,36,18,'#2a7fff')}
 if(k=='foot'){B(10,18,180,78,40,'#ffd23f');B(8,84,186,28,12,'#fff')}
 if(k=='arm'||k=='leg'){g.fillStyle=k=='arm'?'#ffb36b':'#5b3fd1';g.fillRect(0,0,W,H);g.fillStyle='#1b1035';g.fillRect(0,0,8,H);g.fillRect(W-8,0,8,H)}}
for(const k in P){art[k]=mk(k);defArt(k,art[k])}
// ---------- editor ----------
let dirty=0,cur='head',tool='pen',drawing=0,last,undo=[];const wrap=$('wrap');
function pick(k){cur=k;[...$('parts').children].forEach(b=>b.classList.toggle('on',b.dataset.k==k));wrap.querySelector('canvas')?.remove();wrap.append(art[k]);const l=P[k].l;$('piv').style.top=l?'0':'50%';$('piv').style.marginTop=l?'0':'-7px';
 $('hint').textContent=l?'Red dot is the joint. Draw the limb hanging down from it; it stretches to fit. Back limbs reuse this art.':'Draw this part centered on the red dot, facing right. Back hand and foot reuse this art.'}
for(const k in P){const b=document.createElement('button');b.textContent=P[k].n;b.dataset.k=k;b.onclick=()=>pick(k);$('parts').append(b)}
const pt=e=>{const c=art[cur],r=c.getBoundingClientRect();return[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};
const snap=()=>{const c=art[cur];undo.push([cur,c.getContext('2d').getImageData(0,0,c.width,c.height)]);if(undo.length>30)undo.shift()};
function stroke(a,b){const g=art[cur].getContext('2d');g.globalCompositeOperation=tool=='erase'?'destination-out':'source-over';g.strokeStyle=$('col').value;g.lineWidth=+$('sz').value;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.globalCompositeOperation='source-over'}
wrap.addEventListener('pointerdown',e=>{if(e.target!==art[cur])return;drawing=1;wrap.setPointerCapture(e.pointerId);snap();dirty=1;wrap.classList.remove('done');last=pt(e);stroke(last,last)});
wrap.addEventListener('pointermove',e=>{if(!drawing)return;const q=pt(e);stroke(last,q);last=q});
const out={tc:{}};let OL=1,HQ=0;
function tint(n,f,set=out){const key=n+'|'+f;let c=set.tc[key];if(!c){const a=set[n];c=set.tc[key]=document.createElement('canvas');c.width=a.width/2;c.height=a.height/2;const x=c.getContext('2d');if(f)x.filter=f;x.drawImage(a,0,0,c.width,c.height)}return c}
function bakeOutline(a,c,ol){const t=document.createElement('canvas'),p=12;t.width=a.width;t.height=a.height;const q=t.getContext('2d');q.drawImage(a,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#14082a';q.fillRect(0,0,a.width,a.height);
 c.width=a.width+p*2;c.height=a.height+p*2;const x=c.getContext('2d');if(ol)for(let i=0;i<16;i++)x.drawImage(t,p+Math.cos(i*Math.PI/8)*11,p+Math.sin(i*Math.PI/8)*11);x.drawImage(a,p,p);return c}
function outline(k){for(const q in out.tc)if(q.startsWith(k+'|'))delete out.tc[q];bakeOutline(art[k],out[k]||(out[k]=document.createElement('canvas')),OL);wrap.classList.toggle('done',!!OL)}
const outAll=()=>{for(const k in P)outline(k)};
pick('head');outAll();
addEventListener('pointerup',()=>{if(drawing){drawing=0;outline(cur)}});
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{tool=b.dataset.tool;document.querySelectorAll('[data-tool]').forEach(x=>x.classList.toggle('on',x==b))});
$('undoB').onclick=()=>{dirty=1;const u=undo.pop();if(u)art[u[0]].getContext('2d').putImageData(u[1],0,0);outline(u[0])};
$('clr').onclick=()=>{dirty=1;snap();const c=art[cur];c.getContext('2d').clearRect(0,0,c.width,c.height);outline(cur)};
$('rst').onclick=()=>{dirty=1;snap();defArt(cur,art[cur]);outline(cur)};
$('ol').onclick=()=>{dirty=1;OL=!OL;$('ol').textContent='Outline: '+(OL?'on':'off');$('ol').classList.toggle('on',!!OL);outAll()};
$('file').onchange=e=>{const f=e.target.files[0];if(!f)return;const im=new Image();im.onload=()=>{snap();dirty=1;const c=art[cur],g=c.getContext('2d'),s=Math.min(c.width/im.width,c.height/im.height);g.clearRect(0,0,c.width,c.height);g.drawImage(im,(c.width-im.width*s)/2,(c.height-im.height*s)/2,im.width*s,im.height*s);URL.revokeObjectURL(im.src);outline(cur)};im.src=URL.createObjectURL(f);e.target.value=''};
const rot=(x,y,d)=>{const c=Math.cos(d*R),s=Math.sin(d*R);return[x*c-y*s,x*s+y*c]};
const KEYS=['bx','by','tr','ts','fl','hx','hy','hr','h1x','h1y','h1r','h2x','h2y','h2r','f1x','f1y','f1r','f2x','f2y','f2r','rz','ly'];
const full=p=>{const o={};KEYS.forEach(k=>o[k]=p[k]??(k=='ts'||k=='fl'?1:0));return o};
function resolve(p){const ty=-66+p.by,n=rot(0,-56,p.tr);return{tx:p.bx,ty,tr:p.tr,ts:p.ts,fl:p.fl,hx:p.bx+n[0]+p.hx,hy:ty+n[1]+p.hy,hr:p.tr*.6+p.hr,
 h1x:p.bx+p.h1x,h1y:p.by+p.h1y+29,h1r:p.h1r,h2x:p.bx+p.h2x,h2y:p.by+p.h2y+29,h2r:p.h2r,f1x:p.bx+p.f1x,f1y:Math.min(0,p.f1y),f1r:p.f1r,f2x:p.bx+p.f2x,f2y:Math.min(0,p.f2y),f2r:p.f2r,rz:p.rz,ly:p.ly}}
const AK=Object.keys(resolve(full({})));
// stiffness, damping ratio: hands snap with overshoot, head lags and wobbles, torso squash jiggles
const SP=k=>k=='rz'?[1700,.9]:k=='ly'?[900,.8]:k=='fl'?[650,.62]:/^h[12]/.test(k)?[1300,.42]:k[0]=='h'?[300,.33]:k[0]=='f'?[1100,.5]:k=='ts'?[520,.28]:[900,.55];
let X,V;
function spring(f,T,dt){if(!f.X){f.X={...T};AK.forEach(k=>f.V[k]=0);return}for(let n=0;n<2;n++)for(const k of AK){const[s,z]=SP(k);let d=T[k]-f.X[k];if(k=='rz')d=((d+540)%360+360)%360-180;f.V[k]+=(d*s-2*z*Math.sqrt(s)*f.V[k])*dt/2;f.X[k]+=f.V[k]*dt/2}}
// ---------- styles ----------
const base={f1x:-36,f2x:30},STANCE=.6; // lower = feet closer together
const ST={
 brawler:{n:'Brawler',pow:4,spd:3,sp:'Wrecking Ball',sq:'backfist smash',idle:s=>{const b=Math.sin(s*4);return{...base,by:8+b*3,tr:10,hx:4,h1x:20,h1y:-125+b*2,h2x:48,h2y:-118,h2r:-10}},block:{by:12,tr:-4,hx:-6,h1x:32,h1y:-140,h1r:-80,h2x:38,h2y:-120,h2r:-80,f1x:-40,f2x:30}},
 boxer:{n:'Boxer',pow:3,spd:5,sp:'Dempsey Roll',sq:'jab cross jab cross uppercut',idle:s=>{const b=Math.abs(Math.sin(s*7)),f=Math.sin(s*7);return{bx:Math.sin(s*1.7)*20,by:4-b*14,ts:1+b*.06,tr:12,h1x:18,h1y:-128+b*4,h2x:44,h2y:-122,h2r:-10,f1x:-34,f1y:-Math.max(0,f)*14,f2x:30,f2y:-Math.max(0,-f)*14}},block:{by:18,tr:16,hx:6,h1x:34,h1y:-132,h1r:-90,h2x:42,h2y:-134,h2r:-90,f1x:-30,f2x:28}},
 karate:{n:'Karate',pow:4,spd:4,sp:'One Strike Kill',sq:'kick roundhouse backfist',idle:s=>({by:18+Math.sin(s*2),tr:0,h1x:-4,h1y:-84,h2x:62,h2y:-114,h2r:-35,f1x:-48,f2x:46}),block:{by:22,tr:-6,h1x:30,h1y:-96,h1r:30,h2x:50,h2y:-158,h2r:-100,f1x:-48,f2x:44}},
 muay:{n:'Muay Thai',pow:5,spd:3,sp:'Flying Elbow',sq:'knee knee smash',idle:s=>{const b=Math.max(0,Math.sin(s*5));return{by:2+b*4,tr:-3,h1x:26,h1y:-146,h2x:56,h2y:-148,h2r:-40,f1x:-24,f2x:26,f2y:-b*18}},block:{by:6,tr:6,h1x:30,h1y:-148,h1r:-90,h2x:34,h2y:-96,h2r:-60,f1x:-24,f2x:14,f2y:-60}},
 capoeira:{n:'Capoeira',pow:3,spd:4,sp:'Meia Lua Cyclone',sq:'sweep roundhouse backfist roundhouse',idle:s=>{const a=Math.sin(s*3.4),c=Math.abs(Math.cos(s*3.4));return{bx:a*30,by:20-c*10,tr:a*18,h1x:-40+a*40,h1y:-110-c*20,h2x:44+a*40,h2y:-100,f1x:-42+Math.max(0,a)*30,f2x:40+Math.min(0,a)*30}},block:{by:36,tr:20,h1x:-20,h1y:-10,h2x:40,h2y:-128,h2r:-90,f1x:-52,f2x:38}},
 drunken:{n:'Drunken',pow:4,spd:2,sp:'Last Call',sq:'bodyblow headbutt backfist headbutt',idle:s=>{const a=Math.sin(s*2.3),b=Math.sin(s*3.7);return{bx:a*18,by:8+b*8,tr:a*24,hr:b*28,h1x:-30+b*20,h1y:-90,h2x:46+a*18,h2y:-134+b*16,h2r:-60,f1x:-30+a*10,f2x:28+b*10}},block:{by:24,tr:-34,hx:-14,h1x:6,h1y:-100,h2x:52,h2y:-70,h2r:40,f1x:-20,f2x:46}},
 cocky:{n:'Showboat',pow:3,spd:4,sp:'Mic Drop',sq:'slash uppercut smash',idle:s=>{const w=Math.max(0,Math.sin(s*5));return{tr:-10,hr:-16,by:Math.sin(s*3)*2,h1x:-40,h1y:-70,h1r:40,h2x:52+w*6,h2y:-128-w*10,h2r:-60+w*55,f1x:-34,f2x:34}},block:{by:4,tr:-20,hx:-8,hr:-12,h1x:-36,h1y:-74,h2x:54,h2y:-124,h2r:-90,f1x:-34,f2x:30}},
 taekwondo:{n:'Taekwondo',pow:4,spd:5,sp:'Tornado 540',sq:'sidekick roundhouse flip axe',idle:s=>{const b=Math.abs(Math.sin(s*6));return{by:6-b*12,tr:-6,h1x:-20,h1y:-90,h2x:42,h2y:-100,f1x:-38,f1y:-b*6,f2x:42,f2y:-b*10}},block:{tr:-22,by:8,h1x:20,h1y:-120,h2x:44,h2y:-100,h2r:-90,f1x:-30,f2x:20,f2y:-48}},
 kungfu:{n:'Kung Fu',pow:3,spd:4,sp:'Dragon Palm',sq:'jab palm jab palm uppercut',idle:s=>{const a=Math.sin(s*2);return{by:20+a*2,h1x:-46,h1y:-150+a*10,h1r:-60,h2x:76,h2y:-112-a*8,h2r:-80,f1x:-52,f2x:48}},block:{by:24,tr:-8,h1x:34,h1y:-150,h1r:-40,h2x:50,h2y:-90,h2r:60,f1x:-50,f2x:40}},
 arnis:{n:'Arnis',pow:4,spd:4,sp:'Sinawali',sq:'slash abaniko slash abaniko smash',idle:s=>{const a=Math.sin(s*4);return{by:10+a*2,tr:6,h1x:6,h1y:-112+a*8,h1r:-40,h2x:54,h2y:-124-a*8,h2r:-60,...base}},block:{by:14,h1x:38,h1y:-150,h1r:20,h2x:50,h2y:-104,h2r:-90,...base}},
 wrestler:{n:'Wrestling',pow:5,spd:2,sp:'Barangay Bomb',sq:'clothesline headbutt uppercut elbowdrop',idle:s=>({by:22+Math.sin(s*3)*3,tr:20,h1x:44,h1y:-82,h2x:76,h2y:-90,f1x:-48,f2x:44}),block:{by:26,tr:30,h1x:30,h1y:-108,h2x:52,h2y:-112,f1x:-50,f2x:44}},
 sumo:{n:'Sumo',pow:5,spd:1,sp:'Yokozuna Cannon',sq:'palm palm palm palm headbutt',idle:s=>({by:30+Math.max(0,Math.sin(s*2.5))*6,tr:12,ts:.92,h1x:-14,h1y:-58,h2x:48,h2y:-60,f1x:-58,f2x:56}),block:{by:34,tr:18,ts:.88,h1x:44,h1y:-96,h2x:56,h2y:-120,h2r:-90,f1x:-60,f2x:54}},
 ninja:{n:'Ninjutsu',pow:3,spd:5,sp:'Shadow Reaper',sq:'chop slash hurricane flip dropkick',idle:s=>({by:30+Math.sin(s*3)*3,tr:24,hx:8,h1x:-52,h1y:-70,h1r:50,h2x:46,h2y:-92,h2r:-40,f1x:-56,f2x:46}),block:{by:34,tr:10,h1x:30,h1y:-130,h1r:-50,h2x:44,h2y:-110,h2r:-130,f1x:-50,f2x:40}},
 kickbox:{n:'Kickboxing',pow:4,spd:4,sp:'Skyline High Kick',sq:'jab cross kick knee hurricane',idle:s=>{const b=Math.abs(Math.sin(s*5.5));return{by:6-b*9,tr:6,h1x:22,h1y:-136,h2x:50,h2y:-132,h2r:-20,f1x:-36,f2x:34,f2y:-b*8}},block:{by:12,tr:8,h1x:34,h1y:-144,h1r:-90,h2x:40,h2y:-138,h2r:-90,...base}},
 wingchun:{n:'Wing Chun',pow:3,spd:5,sp:'One-Inch Punch',sq:'jab cross jab cross jab cross dpalm',idle:s=>{const a=Math.sin(s*6)*5;return{by:14,tr:-4,h1x:34+a,h1y:-112,h1r:-30,h2x:66-a,h2y:-120,h2r:-50,f1x:-28,f2x:22}},block:{by:18,tr:-8,h1x:36,h1y:-140,h1r:-70,h2x:54,h2y:-96,h2r:40,f1x:-28,f2x:22}},
 lucha:{n:'Lucha Libre',pow:4,spd:3,sp:'Plancha Fiesta',sq:'clothesline dropkick tackle hurricane elbowdrop',idle:s=>{const b=Math.abs(Math.sin(s*4));return{by:12-b*10,tr:12,h1x:-30,h1y:-138,h2x:70,h2y:-134,h2r:-60,f1x:-44,f2x:42}},block:{by:20,tr:14,h1x:36,h1y:-120,h2x:52,h2y:-140,h2r:-90,f1x:-46,f2x:40}}};
class Fighter{constructor(dir,bot){Object.assign(this,{bot,style:'brawler',set:out,alt:0,name:'',c:0,V:{},trail:{h1:[],h2:[],f1:[],f2:[]},pv:null});this.reset(0,dir)}
 reset(x,dir){Object.assign(this,{p:{x,z:0},fv:{x:dir,z:0},scr:{x:400,gy:420,sc:1.9,dir,d:0},y:0,vy:0,vx:0,air:0,sq:0,mv:0,ss:0,run:0,blk:0,low:0,stun:0,hp:100,lag:100,meter:0,atk:null,X:null,hurt:0,state:'',down:0,cc:null,daze:0,dizzy:0,bounced:0,safe:0,heavy:0,chain:[],auto:[],cn:0,cdmg:0,ct:0,opp:null})}
 pose(){let p;const S=ST[this.style];
  const flat=this.state=='down'||this.state=='skid';
  if(this.hp<=0&&this.state!='crit'&&this.state!='skid')p=MOVE.ko();else if(this.state)p={tr:flat?0:-20,hr:-25,h1x:-60,h1y:flat?-50:-170,h2x:56,h2y:flat?-60:-160,f1x:-34,f1y:flat?0:-50,f2x:40,f2y:flat?0:-30};
  else if(this.dizzy>0&&this.stun>0){const a=Math.sin(this.c*5),b=Math.cos(this.c*5);p={by:14+b*5,bx:a*16,tr:a*16,hx:a*10,hr:a*30,h1x:-26+a*8,h1y:-62,h2x:30+a*8,h2y:-58,f1x:-34,f2x:34}}else if(this.y>0)p=MOVE.jump(this);else if(this.sq>0)p=MOVE.squat();else if(this.stun>0)p={by:10,tr:-26,hx:-16,hr:-28,bx:-10,h1x:-60,h1y:-130,h2x:10,h2y:-150,...base};
  else if(this.blk)p=this.low?CROUCH:S.block;else if(this.pv)p=MOVE[this.pv](this,1);else if(this.run&&this.mv>0)p=MOVE.run(this);else if(this.mv||this.ss)p=MOVE.walk(this,this.mv||1);else p=S.idle(this.c);
  p=full(p);p={...(this.atk?atkPose(this,p):p)};
  for(const k of ['f1','f2'])if(this.y<=0&&p[k+'y']>-20&&Math.abs(p[k+'x'])<=70)p[k+'x']*=STANCE;return p}
 step(dt,o){const s=dt/1000,S=ST[this.style];
  this.dizzy=Math.max(0,this.dizzy-dt);this.daze=Math.max(0,this.daze-s*14);
  if(this.state=='crit'||this.state=='skid'){stepCrit(this,dt);return}
  this.c+=s;this.hurt-=dt;this.safe-=dt;if(this.state=='down'){this.down-=dt;this.stun=Math.max(this.stun,1);if(this.down<=0&&this.hp>0){this.state='';this.stun=0;this.bounced=0;this.safe=450;puff(this,6)}}this.stun-=dt;this.ct-=dt;if(this.stun<=0&&o&&o.stun<=0)this.cn=this.cdmg=0;
  this.lag+=(this.hp-this.lag)*Math.min(1,s*3);if(this.hp<=0){this.mv=0;this.atk=null;this.blk=0}
  if(this.auto.length){if(this.stun>0||this.state||this.hp<=0)this.auto=[];else if(!this.atk||(this.atk.q==null&&!this.atk.fin))attack(this,this.auto.shift(),0,1)}
  if(this.atk)this.atk.t+=dt*(.82+S.spd*.06);
  if(this.sq>0){this.sq-=dt;if(this.sq<=0&&this.stun<=0){this.vy=1060;this.y=1;this.air=this.mv*230;this.av=this.iv&&[...this.iv];puff(this,6)}}
  if(o&&!this.atk&&this.hp>0){const dx=o.p.x-this.p.x,dz=o.p.z-this.p.z,l=Math.hypot(dx,dz)||1;this.fv={x:dx/l,z:dz/l}}
  const V=this.iv;if(V){this.mv=V[0]||V[1]?(!this.run&&V[0]*this.fv.x+V[1]*this.fv.z<-.3?-1:1):0;this.ss=0}
  const lk=this.stun>0||this.atk||this.blk||this.sq>0,F=this.fv,sp=(this.y>0?this.air:lk?0:this.mv*(this.run&&this.mv>0?370:105+S.spd*14))+this.vx,ss=lk||this.y>0?0:this.ss*170;
  if(V){const a=this.y>0?this.av||[0,0]:lk?[0,0]:V,v=this.y>0?250:this.run?370:105+S.spd*14;this.p.x+=(a[0]*v+F.x*this.vx)*s;this.p.z+=(a[1]*v+F.z*this.vx)*s}
  else{this.p.x+=(F.x*sp-F.z*ss)*s;this.p.z+=(F.z*sp+F.x*ss)*s}this.vx*=Math.pow(.02,s);
  if(this.run&&this.mv>0&&!lk&&!this.y&&Math.random()<dt/70)puff(this,1);
  if(this.y>0||this.vy>0){this.vy-=(this.vy>0?3000:3900)*s;this.y=Math.max(0,this.y+this.vy*s);if(!this.y){this.vy=this.air=0;this.sq=0;this.land=90;puff(this,8);if(this.state=='slam'&&!this.bounced&&o){groundBounce(this)}else if(this.state=='air'||this.state=='slam'){const hard=this.state=='slam'||this.heavy;this.heavy=0;this.state='down';this.down=hard?950:600;if(hard)crater(this)}if(this.atk)this.atk=null}}
  if(o){const r=Math.hypot(this.p.x,this.p.z);if(r>340){this.p.x*=340/r;this.p.z*=340/r}const dx=o.p.x-this.p.x,dz=o.p.z-this.p.z,d=Math.hypot(dx,dz)||1;if(d<50&&this.y<60&&o.y<60){const q=(50-d)/2/d;this.p.x-=dx*q;this.p.z-=dz*q;o.p.x+=dx*q;o.p.z+=dz*q}}
  const T=resolve(this.pose());if(this.land>0){this.land-=dt;T.ty+=16;T.hy+=22;T.ts=.78}spring(this,T,s)}}
let SET=out,BIG=null;
function part(n,x,y,r,dark,sx=1,va=0,k=1){const w=P[n].w*k,h=P[n].h*k;g.save();g.translate(x,y);g.rotate(va);g.scale(sx,1/sx);g.rotate(r*R-va);g.drawImage(tint(n,(dark?'brightness(0.68) ':'')+TINT,SET),-w/2-3,-h/2-3,w+6,h+6);g.restore()}
function limb(j,n,dark){const vx=V[j+'x'],vy=V[j+'y'],sp=Math.hypot(vx,vy);part(n,X[j+'x'],X[j+'y']-(n=='foot'?P.foot.h/2:0),X[j+'r'],dark,1+Math.min(.45,sp/2600),Math.atan2(vy,vx),BIG&&BIG.j==j?BIG.k:1)}
function arm(i,dark){limb('h'+i,'hand',dark)}
function leg(i,dark){limb('f'+i,'foot',dark)}
function stick(i){g.save();g.translate(X['h'+i+'x'],X['h'+i+'y']);g.rotate((X['h'+i+'r']-35)*R);g.lineCap='round';for(const [w,c] of [[13,'#14082a'],[8,'#c8873a']]){g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(-8,6);g.lineTo(66,-20);g.stroke()}g.restore()}
function drawProp(q,style,x,y,r){if(style!='samurai'&&style!='streetball')return;q.save();q.translate(x,y);q.lineCap='round';
 const line=(w,c,f)=>{q.lineWidth=w;q.strokeStyle=c;q.beginPath();f();q.stroke()};
 if(style=='samurai'){q.rotate((r-35)*Math.PI/180);const blade=()=>{q.moveTo(12,-4);q.quadraticCurveTo(62,-18,108,-44)};
  line(11,'#14082a',blade);line(5,'#e8f1ff',blade);line(10,'#14082a',()=>{q.moveTo(-16,6);q.lineTo(12,-4)});line(5,'#8f1f2a',()=>{q.moveTo(-16,6);q.lineTo(10,-4)});line(6,'#ffd23f',()=>{q.moveTo(8,-12);q.lineTo(16,6)})}
 else{q.translate(14,4);q.fillStyle='#e8701c';q.beginPath();q.arc(0,0,18,0,7);q.fill();line(3,'#2a1004',()=>{q.arc(0,0,18,0,7);q.moveTo(-18,0);q.lineTo(18,0);q.moveTo(0,-18);q.lineTo(0,18)})}
 q.restore()}
function drawF(f){if(!f.X)return;X=f.X;V=f.V;SET=f.set;BIG=f.big;TINT=(f.ghost?'brightness(.35) ':'')+(f.alt?'hue-rotate(150deg) ':'')+(f.hurt>0?'brightness(1.8)':'');const S=f.scr;g.save();g.translate(S.x,S.gy);g.scale(S.sc*S.dir,S.sc);
 g.globalAlpha=.25;g.fillStyle='#1b1035';g.beginPath();g.ellipse(X.tx,4,46-Math.min(30,f.y*.08),6,0,0,7);g.fill();g.globalAlpha=f.ghost||f.alpha||1;
 g.translate(0,-f.y);if(f.hp>0||f.state=='crit'||f.state=='skid'){if(f.state=='down'||f.state=='skid'){g.translate(40,-26);g.rotate(-Math.PI/2)}else if(f.state){const a=f.state=='slam'||f.state=='crit'?-1.4:-Math.max(-.2,Math.min(1.3,(1000-f.vy)/1100));g.translate(0,-70);g.rotate(a);g.translate(0,70)}}if(!f.state&&f.hp>0){g.translate(0,-(X.ly||0));if(X.rz){g.translate(0,-70);g.rotate(X.rz*R);g.translate(0,70)}}trails=f.trail;ARC=ULT&&ULT.f.style==f.style&&f.atk&&f.atk.n=='special'?SPECIAL[f.style][1]:f.bot?'#ff4d7a':'#4aa8ff';ARC_ON=f.ghost?null:smearLimbs(f);
 g.save();g.translate(X.tx,0);g.scale((X.fl<0?-1:1)*Math.max(.35,Math.abs(X.fl)),1);g.translate(-X.tx,0);leg(1,1);arm(1,1);
 const tw=P.torso.w,th=P.torso.h;g.save();g.translate(X.tx,X.ty);g.rotate(X.tr*R);g.scale(2-X.ts,X.ts);g.drawImage(tint('torso',TINT,SET),-tw/2-3,-th/2-3,tw+6,th+6);g.restore();
 leg(2,0);part('head',X.hx,X.hy,X.hr,0,1,0,BIG&&BIG.j=='h'?BIG.k:1);if(f.style=='arnis')stick(1);arm(2,0);if(f.style=='arnis')stick(2);if(window.drawProp)drawProp(g,f.style,X.h2x,X.h2y,X.h2r);g.restore();['f1','h1','f2','h2'].forEach(trail);g.restore();if(f.dizzy>0&&f.stun>0&&!f.state)dizzyStars(f);TINT=''}
let myStyle='brawler';
function doll(q,style,set,x,y,sc,dir,t,filter=''){const p=resolve(full(ST[style].idle(t)));q.save();q.translate(x,y);q.scale(sc*dir,sc);
 q.fillStyle='#0007';q.beginPath();q.ellipse(0,3,48,8,0,0,7);q.fill();
 const part=(n,px,py,r,dark)=>{const d=P[n];q.save();q.translate(px,py);q.rotate(r*R);q.drawImage(tint(n,(dark?'brightness(0.68) ':'')+filter,set),-d.w/2-3,-d.h/2-3,d.w+6,d.h+6);q.restore()};
 const stick=(px,py,r)=>{if(style!='arnis')return;q.save();q.translate(px,py);q.rotate((r-35)*R);q.lineCap='round';for(const [w,c] of [[13,'#14082a'],[8,'#c8873a']]){q.lineWidth=w;q.strokeStyle=c;q.beginPath();q.moveTo(-8,6);q.lineTo(66,-20);q.stroke()}q.restore()};
 part('foot',p.f1x,p.f1y-15,p.f1r,1);part('hand',p.h1x,p.h1y,p.h1r,1);stick(p.h1x,p.h1y,p.h1r);part('torso',p.tx,p.ty,p.tr);part('foot',p.f2x,p.f2y-15,p.f2r);part('head',p.hx,p.hy,p.hr);part('hand',p.h2x,p.h2y,p.h2r);if(window.drawProp)drawProp(q,style,p.h2x,p.h2y,p.h2r);stick(p.h2x,p.h2y,p.h2r);q.restore()}
// preset fighters: name, style, skin, shirt, trim, gloves, shoes, hair color, hair style
const CAST=[['Totoy','brawler','#e8a878','#e03a3a','#fff','#7a4a2a','#333','#1b1035','spiky'],['Kid Kamao','boxer','#c98a5c','#222','#ffd400','#e03a3a','#fff','#1b1035','short'],
 ['Sensei Ben','karate','#f0bc8c','#f4f4f4','#111','#f0bc8c','#e8d8b8','#1b1035','band'],['Nok','muay','#b9784a','#2451c9','#e03a3a','#e03a3a','#b9784a','#1b1035','band'],
 ['Luz','capoeira','#a86f47','#ffd400','#2f9e4f','#a86f47','#fff','#3a1f12','afro'],['Tatay Berting','drunken','#d99a6c','#8a9aa8','#6b4a2a','#d99a6c','#6b4a2a','#b8b8b8','bald'],
 ['DJ Jepoy','cocky','#e8a878','#a45cff','#27d8ff','#fff','#ff3e8a','#ffd400','shades'],['Mika','taekwondo','#ffd0a8','#f4f4f4','#2451c9','#2451c9','#e03a3a','#5a2a1a','pony'],
 ['Master Wu','kungfu','#f0bc8c','#d9a020','#8f2a1f','#f0bc8c','#222','#e8e8e8','beard'],['Lakan','arnis','#b9784a','#8f1f2a','#ffd400','#5a3a22','#3a2412','#1b1035','pony'],
 ['Tank Rodel','wrestler','#c98a5c','#1f8f6a','#fff','#222','#222','#1b1035','bald'],['Big Boy','sumo','#ffc9a0','#2c2c55','#fff','#ffc9a0','#ffc9a0','#1b1035','bun'],
 ['Anino','ninja','#d99a6c','#23233a','#e03a3a','#23233a','#111','#23233a','ninja'],['Bruno','kickbox','#8a5636','#ff7a00','#111','#111','#8a5636','#ffd400','spiky'],
 ['Ate Joy','wingchun','#f0bc8c','#2a7f8f','#fff','#f0bc8c','#222','#1b1035','bun'],['El Kidlat','lucha','#c98a5c','#e03a3a','#ffd400','#ffd400','#2451c9','#2451c9','mask']];
function castSet([,,skin,shirt,trim,glove,shoe,hair,top]){const set={tc:{}};for(const k in P){const c=mk(k),q=c.getContext('2d'),W=c.width,H=c.height;q.lineWidth=10;q.strokeStyle='#1b1035';q.lineJoin='round';
  const fill=f=>{q.fillStyle=f;q.fill();q.stroke()},B=(x,y,w,h,r,f)=>{q.beginPath();q.roundRect(x,y,w,h,r);fill(f)},C=(x,y,r,f)=>{q.beginPath();q.arc(x,y,r,0,7);fill(f)},T=(f,...p)=>{q.beginPath();for(let i=0;i<p.length;i+=2)q.lineTo(p[i],p[i+1]);q.closePath();fill(f)};
  if(k=='head'){if(top=='afro')C(150,130,126,hair);if(top=='pony')B(6,110,90,170,44,hair);if(top=='bun')C(130,40,38,hair);
   B(40,48,244,250,100,top=='ninja'||top=='mask'?hair:skin);
   if(top=='mask'){B(132,138,160,76,30,trim);T(trim,110,60,170,130,215,52);B(168,222,100,52,20,skin)}
   if(top=='ninja'){B(120,142,176,70,24,skin);B(36,96,254,34,8,trim);T(trim,40,100,2,70,14,130)}
   if(top=='short'||top=='pony'||top=='bun'||top=='band'||top=='shades'){q.beginPath();q.moveTo(42,170);q.bezierCurveTo(20,0,300,0,282,110);q.bezierCurveTo(200,80,100,90,90,180);q.closePath();fill(hair)}
   if(top=='spiky')T(hair,42,170,20,60,86,80,96,8,150,62,206,4,222,66,296,50,270,120,150,100,92,180);
   if(top=='bald'){q.fillStyle=hair;q.beginPath();q.ellipse(62,170,20,42,0,0,7);q.fill();q.fillStyle='#fff8';q.beginPath();q.ellipse(150,84,34,16,-.4,0,7);q.fill()}
   if(top=='band'){B(36,100,256,34,8,trim);T(trim,40,104,0,76,10,140)}
   C(192,172,26,'#fff');C(256,168,22,'#fff');q.fillStyle='#1b1035';for(const [x,y] of [[202,176],[264,171]]){q.beginPath();q.arc(x,y,10,0,7);q.fill()}
   q.beginPath();q.moveTo(160,136);q.lineTo(218,150);q.moveTo(240,146);q.lineTo(286,130);q.stroke();
   if(top=='shades'){B(150,146,152,52,16,'#111');q.fillStyle='#fff9';q.fillRect(172,156,30,10);q.fillRect(244,156,22,10)}
   if(top!='ninja'){q.beginPath();q.moveTo(190,246);q.quadraticCurveTo(230,262,264,238);q.stroke()}
   if(top=='beard')T(hair,150,234,282,230,240,260,222,316,196,262)}
  if(k=='torso'){B(16,16,W-32,H-32,70,shirt);T(skin,W*.36,20,W*.64,20,W*.5,88);B(16,176,W-32,36,4,trim)}
  if(k=='hand'){B(8,44,34,56,10,trim);C(84,72,52,glove);B(52,14,52,36,18,glove)}
  if(k=='foot'){B(10,18,180,78,40,shoe);B(8,84,186,28,12,trim)}
  set[k]=bakeOutline(c,document.createElement('canvas'),1)}return set}
// head and shoulders, for the roster tiles
function face(set){const c=document.createElement('canvas');c.width=120;c.height=144;const q=c.getContext('2d');q.drawImage(set.torso,14,84,88,98);q.drawImage(set.head,2,4,116,116);return c.toDataURL()}
let castCache=null;
const castList=()=>castCache||(castCache=CAST.map(a=>{const set=castSet(a);return{name:a[0],style:a[1],set,img:face(set,a[1])}}));
const imgFrom=src=>new Promise(done=>{const im=new Image();im.onload=()=>done(im);im.onerror=()=>done(null);im.src=src});
async function heroEntry(h){const set={tc:{}},style=ST[h.style]?h.style:'brawler';
 for(const k in P){const c=mk(k),im=h.parts&&h.parts[k]?await imgFrom(h.parts[k]):null;if(im)c.getContext('2d').drawImage(im,0,0);else defArt(k,c);set[k]=bakeOutline(c,document.createElement('canvas'),h.outline!==0)}
 return{name:h.name||'Unnamed',style,set,img:face(set,style)}}