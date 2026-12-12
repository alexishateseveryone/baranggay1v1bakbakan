// Crowd control: critical slam and ground slide, wall bounce, ground bounce, dizzy
// ---- tuning ----
const CRIT={chance:.14,      // chance on a clean hit
 counter:.4,                 // chance when you hit someone who is attacking
 damage:1.5,                 // damage multiplier
 slide:820};                 // how hard the body is thrown along the floor
// the last hit of a signature combo is always critical

function startCrit(f,o,x,y,ang){const dx=o.p.x-f.p.x,dz=o.p.z-f.p.z,l=Math.hypot(dx,dz)||1,ux=l>1?dx/l:f.fv.x,uz=l>1?dz/l:f.fv.z;
 Object.assign(o,{state:'crit',cc:{ux,uz,v:CRIT.slide,t:0,y0:o.y,dust:0,splat:0,skid:null},stun:600,atk:null,auto:[],vx:0,vy:0,sq:0,air:0,av:null,hurt:220,blk:0,mv:0,run:0,fv:{x:-ux,z:-uz}});
 f.banner='CRITICAL!';f.bt=1100;
 burst(x,y,'#ff5a24',1,'CRITICAL!',ang,o.scr.gy,o.scr.sc,'crit');
 shake=30;freeze=170;flash=.75;punch=.12;sfx('crit')||beep(95,.35,'sawtooth');say('criticalcomment');
 if(o.hp<=0){freeze=420;flash=1;punch=.18}}

function stepCrit(o,dt){const s=dt/1000,c=o.cc;if(!c){o.state='';return}
 c.t+=dt;o.c+=s;o.hurt-=dt;o.stun=Math.max(o.stun,300);o.lag+=(o.hp-o.lag)*Math.min(1,s*3);
 if(o.state=='crit'){ // thrown up a little, then driven into the floor
  const u=Math.min(1,c.t/150);o.y=Math.max(0,c.y0*(1-u*u*u)+Math.sin(u*Math.PI*.8)*46*(1-u*.4));
  o.p.x+=c.ux*c.v*.3*s;o.p.z+=c.uz*c.v*.3*s;
  if(u>=1){o.y=0;o.state='skid';c.t=0;slamInto(o,1);c.skid=skidStart(o.p.x,o.p.z)}}
 else{ // sliding on the back
  const sp=Math.min(1,c.v/CRIT.slide);
  o.p.x+=c.ux*c.v*s;o.p.z+=c.uz*c.v*s;c.v=Math.max(0,c.v-(c.v*2+170)*s);
  if(c.hop>0){c.hop-=dt;o.y=Math.sin(Math.max(0,c.hop)/300*Math.PI)*80;if(c.hop<=0){o.y=0;puff(o,6);c.skid=skidStart(o.p.x,o.p.z)}}
  else{skidAdd(c.skid,o.p.x,o.p.z,sp);
   if((c.dust-=dt)<=0&&c.v>120){c.dust=38;skidDebris(o,c,sp)}}}
 // ring edge: bounce off it
 const r=Math.hypot(o.p.x,o.p.z);
 if(r>330){const nx=o.p.x/r,nz=o.p.z/r,out=c.ux*nx+c.uz*nz;o.p.x=nx*330;o.p.z=nz*330;
  if(out>0){c.ux-=2*out*nx;c.uz-=2*out*nz;
   if(!c.splat&&c.v>170&&o.state=='skid'){c.splat=1;c.hop=300;c.v*=.55;o.hp=Math.max(0,o.hp-4);o.hurt=200;
    const q=view(o.p.x,o.p.z);burst(q.x,q.gy-40*q.sc,'#ffa63a',1,'WALL BOUNCE!',Math.atan2(-.5,-c.ux),q.gy,q.sc,'heavy');smashGround(o.p.x,o.p.z,.55);shake=24;freeze=100;sfx('groundbreak')||beep(75,.3,'sawtooth')}
   else c.v*=.5}}
 if(o.state=='skid'&&!(c.hop>0)&&c.v<60){o.state='down';o.down=850;o.cc=null}
 spring(o,resolve(o.pose()),s)}

// the moment the body hits the floor
function slamInto(o,k){const q=view(o.p.x,o.p.z);smashGround(o.p.x,o.p.z,.8*k);
 fx.push({t:'ring',x:q.x,y:q.gy,r:170*k,col:'#fff3d6',flat:.4,l:1,life:420});
 impact(q.x,q.gy-12,-Math.PI/2,'heavy',q.gy+6,q.sc);
 shake=34;freeze=110;flash=.5;punch=.1;sfx('groundbreak')||beep(60,.45,'sawtooth')}

// dust, chips and sparks kicked up behind a sliding body
function skidDebris(o,c,sp){const x=o.p.x,z=o.p.z,px=-c.uz,pz=c.ux;
 for(const side of [-1,1])cloud(x+px*side*18+rnd(-6,6),z+pz*side*14+rnd(-4,4),{r:rnd(14,24)*(.6+sp*.6),life:900,vx:px*side*rnd(40,120)+c.ux*c.v*.18,vz:pz*side*rnd(30,90)+c.uz*c.v*.18,vh:rnd(15,60)});
 if(c.v>260){for(let i=0;i<2;i++)rock(x,z,{r:rnd(2.5,5),h:4,vx:-c.ux*rnd(30,140)+px*rnd(-120,120),vz:-c.uz*rnd(30,140)+pz*rnd(-90,90),vh:rnd(150,360),life:2200});
  const q=view(x,z),b=view(x-c.ux*40,z-c.uz*40),a=Math.atan2(b.gy-q.gy-18,b.x-q.x);
  for(let i=0;i<(HQ?7:4);i++){const t=a+gauss()*.5,v=rnd(160,460);SPARKS.push({x:q.x,y:q.gy-3,px:q.x,py:q.gy,vx:Math.cos(t)*v,vy:Math.sin(t)*v-rnd(40,180),age:0,life:rnd(160,380),w:rnd(.8,1.9),gy:q.gy+4})}}}

// a slammed fighter bounces once before lying down, which leaves room for one follow-up hit
function groundBounce(o){o.bounced=1;o.heavy=0;o.state='air';o.y=1;o.vy=640;o.stun=Math.max(o.stun,300);slamInto(o,.9)}

// heavy hits in quick succession make the defender dizzy
function addDaze(f,o,n){o.daze+=n;if(o.daze<100||o.hp<=0||o.state||o.y>0)return;o.daze=0;o.dizzy=o.stun=1700;f.banner='DIZZY!';f.bt=1200;beep(880,.5,'triangle')}
function dizzyStars(f){const S=f.scr,x=S.x+S.dir*f.X.hx*S.sc,y=S.gy+(f.X.hy-56)*S.sc;g.save();g.fillStyle='#ffe25a';g.strokeStyle='#5a3a00';g.lineWidth=1.5;
 for(let i=0;i<4;i++){const a=f.c*6+i*1.57;star(x+Math.cos(a)*32*S.sc,y+Math.sin(a)*9*S.sc,(5+Math.sin(a)*1.5)*S.sc);g.fill();g.stroke()}g.restore()}