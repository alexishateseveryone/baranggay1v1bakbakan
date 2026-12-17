// Dust, rocks, ground cracks, hit effects, trails, finisher effects, wind
const OV=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],OF=[[0,2,4],[4,2,1],[1,2,5],[5,2,0],[4,3,0],[1,3,4],[5,3,1],[0,3,5]];
// ---------- ground effects: toon dust, fractured ground, scattered rubble ----------
let DUST=[],ROCKS=[],CRACKS=[];
const clearGround=()=>{DUST=[];ROCKS=[];CRACKS=[];SKIDS=[];SPARKS=[];PUFFS=[];FLASHES=[];IMP=null};
// ground position to screen, for both the match camera and the creator preview
const view=(x,z)=>{if(mode!='edit')return proj(x,z);const L=labPos();return{x:L.x+x*1.5,gy:L.gy+z*.5,sc:1.5}};
// per stage: dust shade, dust body, dust light, stone color
const SOIL={lote:['#c3a47c','#e6d1a8','#fbf0d4',[150,112,72]],court:['#c79170','#ebc4a0','#fde8cf',[170,100,66]],kalye:['#a8a39c','#d3cec4','#f3efe6',[112,114,122]],rooftop:['#8d87a6','#bab5cc','#e3dfee',[128,124,142]],beach:['#d3b071','#f0d79c','#fff1c8',[205,172,112]]};
function cloud(x,z,o){DUST.push({x,z,h:o.h||8,vx:o.vx||0,vz:o.vz||0,vh:o.vh||0,r:o.r,age:-(o.delay||0),life:o.life*rnd(.85,1.2),v:Math.random()*4|0,flip:Math.random()<.5?-1:1});if(DUST.length>30)DUST.shift()}
function puff(f,n){const x=f.p.x,z=f.p.z;
 if(n<3){cloud(x-f.fv.x*24+rnd(-8,8),z-f.fv.z*24+rnd(-5,5),{r:rnd(17,24),life:850,vh:22,vx:-f.fv.x*40,vz:-f.fv.z*40});return}
 const m=HQ?7:5,a0=rnd(0,7);for(let i=0;i<m;i++){const a=a0+i/m*6.283,v=rnd(130,200)*(n>7?1.15:.85);cloud(x+Math.cos(a)*22,z+Math.sin(a)*14,{r:rnd(18,26)*(n>7?1.15:.85),life:n>7?1700:1200,vx:Math.cos(a)*v,vz:Math.sin(a)*v*.7,vh:rnd(10,35)})}}
// effects are painted once per stage into small images, so a smash only has to stamp them
const SPR={},FRAMES=14,cv=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function bakeCloud(C){const L=[];for(let i=0;i<8;i++){const a=i/8*6.283+rnd(-.4,.4),d=i?rnd(.5,1):0;L.push({x:Math.cos(a)*d,y:Math.sin(a)*d*.55-(i?0:.15),r:i?rnd(.42,.7):.85,k:rnd(.75,1.3)})}
 const holes=Array.from({length:6},(_,i)=>({x:rnd(-1.2,1.2),y:i<3?rnd(.1,.8):rnd(-.9,.3),s:rnd(.35,.75),at:rnd(.38,.68)})),S0=40,c0=108;
 return Array.from({length:FRAMES},(_,n)=>{const t=.35+n/FRAMES*.65,c=cv(216),q=c.getContext('2d');
  const P=L.map(l=>{const shrink=Math.max(0,1-Math.max(0,t-.4)*l.k*1.15),spread=1+(t-.35)*.9;return[c0+l.x*S0*spread,c0+l.y*S0*spread-(t-.35)*S0*l.k*.7,l.r*S0*shrink]});
  const lobes=(col,dx,dy,k)=>{q.fillStyle=col;q.beginPath();for(const [x,y,r] of P){const a=x+dx*r,b=y+dy*r;q.moveTo(a+r*k,b);q.arc(a,b,r*k,0,6.283)}q.fill()};
  lobes(C[0],0,0,1);q.globalCompositeOperation='source-atop';lobes(C[1],-.08,-.2,.86);lobes(C[2],-.2,-.38,.48);
  // evaporation: soft round bites open up and widen until the cloud is gone
  q.globalCompositeOperation='destination-out';for(const h of holes){const r=S0*h.s*Math.min(1.5,(t-h.at)*3.2),x=c0+h.x*S0,y=c0+h.y*S0-(t-h.at)*S0*.6;if(r<1)continue;const gr=q.createRadialGradient(x,y,r*.7,x,y,r);gr.addColorStop(0,'#000');gr.addColorStop(1,'#0000');q.fillStyle=gr;q.beginPath();q.arc(x,y,r,0,6.283);q.fill()}
  return c})}
function sprites(){return SPR[stage]||(SPR[stage]={dust:[0,1,2,3].map(()=>bakeCloud(SOIL[stage])),stone:Array.from({length:10},()=>bakeRock(0)),slab:Array.from({length:8},()=>bakeRock(1))})}
function drawCloud(c){const t=c.age/c.life,q=view(c.x,c.z),grow=.35+.65*ease(Math.min(1,c.age/260))+t*.55,R0=c.r*grow*q.sc,fade=t<.35?1:Math.pow(1-(t-.35)/.65,1.35);if(fade<=.02)return;
 const img=sprites().dust[c.v][Math.max(0,Math.min(FRAMES-1,(t-.35)/.65*FRAMES|0))],w=R0*5.4,x=q.x,y=q.gy-c.h*q.sc-R0*.45;
 g.globalAlpha=fade*.94;if(c.flip<0){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(img,-w/2,-w/2,w,w);g.restore()}else g.drawImage(img,x-w/2,y-w/2,w,w);g.globalAlpha=1}
// rubble: lumpy stones and broken slabs that fly, bounce, tumble and settle
const PHI=1.618,IV=[[-1,PHI,0],[1,PHI,0],[-1,-PHI,0],[1,-PHI,0],[0,-1,PHI],[0,1,PHI],[0,-1,-PHI],[0,1,-PHI],[PHI,0,-1],[PHI,0,1],[-PHI,0,-1],[-PHI,0,1]].map(v=>v.map(c=>c/1.9)),
 IF=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
// a slab is an irregular five or six sided plate with thickness
function slab(){const n=5+(Math.random()*2|0),top=[],bot=[],F=[];for(let i=0;i<n;i++){const a=i/n*6.283+rnd(-.3,.3),d=rnd(.8,1.5);top.push([Math.cos(a)*d,.28+rnd(-.06,.06),Math.sin(a)*d]);bot.push([Math.cos(a)*d*.85,-.28,Math.sin(a)*d*.85])}
 const ids=[...Array(n).keys()];F.push(ids,ids.map(i=>i+n));for(const i of ids){const j=(i+1)%n;F.push([i,j,j+n,i+n])}return{V:top.concat(bot),F}}
function bakeRock(flat){const S=flat?slab():{V:IV.map(v=>{const k=rnd(.6,1.35);return v.map(c=>c*k)}),F:IF},c=cv(80),q=c.getContext('2d'),r=22,a=rnd(0,7),b=flat?rnd(-.45,.45):rnd(0,7);
 const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),P=S.V.map(([x,y,z])=>{const X=x*ca+z*sa,Z=z*ca-x*sa,Y=y*cb-Z*sb,D=y*sb+Z*cb;return[X,Y*.62-D*.78,Y*.78+D*.62]}),base=SOIL[stage][3];q.lineJoin='round';
 const faces=S.F.map(F=>{const m=[0,1,2].map(i=>F.reduce((s,v)=>s+P[v][i],0)/F.length),A=P[F[0]],B=P[F[1]],C=P[F[2]],u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],v=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0)n=n.map(c=>-c);return{F,m,n}}).filter(f=>f.n[2]>0).sort((a,b)=>a.m[2]-b.m[2]);
 for(const {F,n} of faces){const l=Math.hypot(...n)||1,lit=.48+.78*Math.max(0,(-n[0]*.45+n[1]*.75+n[2]*.4)/l);q.fillStyle=`rgb(${base.map(c=>Math.min(255,c*lit)|0)})`;q.strokeStyle='rgba(40,22,10,.45)';q.lineWidth=1;q.beginPath();for(const i of F)q.lineTo(40+P[i][0]*r,40-P[i][1]*r);q.closePath();q.fill();q.stroke()}
 return{c,low:Math.min(...P.map(p=>p[1]))}}
function rock(x,z,o){ROCKS.push({x,z,h:o.h||0,vx:o.vx||0,vz:o.vz||0,vh:o.vh||0,r:o.r,a:o.flat?0:rnd(0,7),va:o.flat?0:rnd(-9,9),age:0,life:o.life||rnd(4500,7000),flat:o.flat,v:Math.random()*80|0});if(ROCKS.length>70)ROCKS.shift()}
function drawRock(e){const q=view(e.x,e.z),al=Math.min(1,(e.life-e.age)/900),r=e.r*q.sc;if(al<=0)return;
 const set=sprites()[e.flat?'slab':'stone'],S=set[e.v%set.length],w=r*80/22,y=q.gy-e.h*q.sc+S.low*r*(e.flat?.6:.85);
 if(e.r>6){g.globalAlpha=al*.32*Math.max(.2,1-e.h/220);g.fillStyle='#1c1008';g.fillRect(q.x-r*.7,q.gy-r*.2,r*1.8,r*.6)}
 g.globalAlpha=al;if(e.h>0){g.save();g.translate(q.x,y);g.rotate(e.a);g.drawImage(S.c,-w/2,-w/2,w,w);g.restore()}else g.drawImage(S.c,q.x-w/2,y-w/2,w,w);g.globalAlpha=1}
// a fracture is stored in ground coordinates, so it stays put while fighters and camera move
function addCrack(x,z,R0){const rays=[],n=9,a0=rnd(0,7);
 const walk=(px,pz,a,len,w,steps)=>{const base=a,pts=[[px,pz]];for(let i=1;i<=steps;i++){a=a*.45+base*.55+rnd(-.75,.75);px+=Math.cos(a)*len/steps;pz+=Math.sin(a)*len/steps;pts.push([px,pz])}return{pts,w,a}};
 const lines=[];for(let i=0;i<n;i++){const a=a0+i/n*6.283+rnd(-.22,.22),m=walk(x,z,a,R0*rnd(.75,1.55),R0*rnd(.085,.13),8);rays.push(m);lines.push(m);
  for(const j of [3,5])if(Math.random()<.65){const p=m.pts[j];lines.push(walk(p[0],p[1],a+(Math.random()<.5?-1:1)*rnd(.6,1.1),R0*rnd(.22,.5),m.w*.42,4))}}
 // ring fractures joining neighbouring rays make broken plates
 const plates=[];for(let i=0;i<n;i++){const A=rays[i].pts,B=rays[(i+1)%n].pts,j=Math.random()<.5?2:3,mid=[(A[j][0]+B[j][0])/2+rnd(-5,5),(A[j][1]+B[j][1])/2+rnd(-5,5)];
  lines.push({pts:[A[j],mid,B[j]],w:R0*.05});plates.push({pts:[[x,z],...A.slice(1,j+1),mid,...B.slice(1,j+1).reverse()],s:rnd(-1,1)})}
 const hole=Array.from({length:11},(_,i)=>{const a=i/11*6.283,d=R0*(i%2?rnd(.08,.14):rnd(.18,.3));return[x+Math.cos(a)*d,z+Math.sin(a)*d]});
 CRACKS.push({x,z,img:bakeCrack({x,z,R:R0,lines,plates,hole}),age:0,life:12000});if(CRACKS.length>3)CRACKS.shift()}
const CS=1.2,CE=240; // image pixels per ground unit, and half-width covered
function bakeCrack(c){const im=cv(CE*2*CS),q=im.getContext('2d'),sand=stage=='beach';q.setTransform(CS,0,0,CS,(CE-c.x)*CS,(CE-c.z)*CS);
 const path=pts=>{q.beginPath();for(const p of pts)q.lineTo(p[0],p[1]);q.closePath()};
 // sunken bowl
 const br=c.R*(sand?1.15:.95),gr=q.createRadialGradient(c.x,c.z,0,c.x,c.z,br);gr.addColorStop(0,'rgba(30,15,6,.72)');gr.addColorStop(.5,'rgba(48,26,10,.42)');gr.addColorStop(.82,'rgba(255,240,210,.28)');gr.addColorStop(1,'rgba(40,22,10,0)');q.fillStyle=gr;q.beginPath();q.arc(c.x,c.z,br,0,6.283);q.fill();
 if(sand)return im;
 for(const p of c.plates){q.globalAlpha=.1+Math.abs(p.s)*.28;q.fillStyle=p.s>0?'#fff2d8':'#1c0e05';path(p.pts);q.fill()}
 // dark broken hole at the point of impact
 q.globalAlpha=.85;q.fillStyle='#231208';path(c.hole);q.fill();
 // each crack is a tapered gap with a sunlit lip just below it
 for(const [col,off,k,a] of [['#ffedc8',5,1.05,.75],['#5a3a22',0,1.25,.8],['#1a0b04',0,.7,1]]){q.fillStyle=col;q.globalAlpha=a;
  for(const L of c.lines){const S=L.pts,A=[],B=[];for(let i=0;i<S.length;i++){const p=S[i],u=S[Math.max(0,i-1)],v=S[Math.min(S.length-1,i+1)],dx=v[0]-u[0],dz=v[1]-u[1],l=Math.hypot(dx,dz)||1,w=L.w*k*(1-i/(S.length-.4))+.5;A.push([p[0]-dz/l*w/2,p[1]+dx/l*w/2+off]);B.unshift([p[0]+dz/l*w/2,p[1]-dx/l*w/2+off])}path(A.concat(B));q.fill()}}
 return im}
function drawCracks(){drawSkids();for(const c of CRACKS){const al=Math.min(1,(c.life-c.age)/2500),grow=Math.min(1,.35+c.age/150);if(al<=0)continue;
 const q=view(c.x,c.z),a=view(c.x-100,c.z),b=view(c.x+100,c.z),u=view(c.x,c.z-100),d=view(c.x,c.z+100),w=CE*2*grow;
 g.save();g.transform((b.x-a.x)/200,(b.gy-a.gy)/200,(d.x-u.x)/200,(d.gy-u.gy)/200,q.x,q.gy);g.globalAlpha=al;g.drawImage(c.img,-w/2,-w/2,w,w);g.restore()}}
function smashGround(x,z,k=1){worldShock(x,z,k);const R0=125*k,old=CRACKS.find(c=>Math.hypot(c.x-x,c.z-z)<70);
 if(old){old.age=Math.min(old.age,400);for(let i=0;i<6;i++){const a=rnd(0,7),v=rnd(80,240);rock(x,z,{r:rnd(2.5,6),h:4,vx:Math.cos(a)*v,vz:Math.sin(a)*v*.75,vh:rnd(200,450),life:2500})}
  for(let i=0;i<6;i++){const a=i/6*6.283,v=rnd(180,260)*k;cloud(x+Math.cos(a)*35,z+Math.sin(a)*24,{r:rnd(22,32)*k,life:1500,vx:Math.cos(a)*v,vz:Math.sin(a)*v*.7,vh:20})}return}
 addCrack(x,z,R0);
 // broken slabs heaved up around the rim
 if(stage!='beach')for(let i=0;i<8*k;i++){const a=i/(8*k)*6.283+rnd(-.2,.2),d=R0*rnd(.45,.8);rock(x+Math.cos(a)*d,z+Math.sin(a)*d,{r:rnd(7,14)*k,flat:1,life:rnd(7000,9000)})}
 // stones thrown clear that scatter and settle
 for(let i=0;i<(HQ?22:14)*k;i++){const a=rnd(0,7),v=rnd(70,330),big=i<5;rock(x+Math.cos(a)*18,z+Math.sin(a)*18,{r:big?rnd(9,15)*k:rnd(2.5,6),h:4,vx:Math.cos(a)*v,vz:Math.sin(a)*v*.75,vh:rnd(180,big?430:620)})}
 for(let i=0;i<(HQ?10:7);i++){const a=i/(HQ?10:7)*6.283+rnd(-.2,.2),v=rnd(210,300)*k;cloud(x+Math.cos(a)*40*k,z+Math.sin(a)*28*k,{r:rnd(28,42)*k,life:2600,vx:Math.cos(a)*v,vz:Math.sin(a)*v*.7,vh:rnd(10,40)})}
 for(let i=0;i<3;i++)cloud(x+rnd(-30,30),z+rnd(-25,5),{r:rnd(26,38)*k,life:2300,vh:rnd(90,200),delay:i*55,h:10})}
function stepGround(dt){const s=dt/1000,drag=Math.pow(.045,s);
 for(const k of SKIDS)k.age+=dt;SKIDS=SKIDS.filter(k=>k.age<k.life);
 for(const c of CRACKS)c.age+=dt;CRACKS=CRACKS.filter(c=>c.age<c.life);
 for(const c of DUST){c.age+=dt;if(c.age<0)continue;c.x+=(c.vx+WIND.v*.2)*s;c.z+=c.vz*s;c.h+=c.vh*s;c.vx*=drag;c.vz*=drag;c.vh=c.vh*Math.pow(.2,s)+14*s}DUST=DUST.filter(c=>c.age<c.life);
 for(const e of ROCKS){e.age+=dt;if(!e.vh&&!e.vx&&!e.vz&&!e.h)continue;e.vh-=1500*s;e.x+=e.vx*s;e.z+=e.vz*s;e.h+=e.vh*s;e.a+=e.va*s;
  if(e.h<=0){e.h=0;e.vx*=.55;e.vz*=.55;e.va*=.5;e.vh=e.vh<-130?-e.vh*.34:0;if(!e.vh&&Math.hypot(e.vx,e.vz)<35)e.vx=e.vz=e.va=0}}
 ROCKS=ROCKS.filter(e=>e.age<e.life)}
// fighters, dust and stones sorted by depth so clouds can pass in front of and behind legs
const dep=(x,z)=>x*Math.sin(cam.a||0)+z*Math.cos(cam.a||0);
const scene=fighters=>fighters.map(f=>[dep(f.p.x,f.p.z),()=>{const real=f===P1||f===BOT;if(real)drawAura(f,0);drawF(f);if(real)drawAura(f,1)}]).concat(DUST.filter(c=>c.age>=0).map(c=>[dep(c.x,c.z)+6,()=>drawCloud(c)]),ROCKS.map(e=>[dep(e.x,e.z),()=>drawRock(e)])).sort((a,b)=>a[0]-b[0]).forEach(d=>d[1]());
// ---------- realistic impacts: sparks scatter along the direction of the blow ----------
// set to true to bring back the comic words (POW! WHAM!) on normal hits
const COMIC_WORDS=false;
let SPARKS=[],PUFFS=[],FLASHES=[],FXT=0;
const gauss=()=>(Math.random()+Math.random()+Math.random()-1.5)/1.5;
// glow and smoke images are painted once and re-stamped, so hundreds of particles stay cheap
const glowCache={};
function glow(col){let c=glowCache[col];if(!c){c=glowCache[col]=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d'),r=q.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#ffffff');r.addColorStop(.07,'#fffffff0');r.addColorStop(.16,col+'e0');r.addColorStop(.34,col+'66');r.addColorStop(.62,col+'1c');r.addColorStop(1,col+'00');q.fillStyle=r;q.fillRect(0,0,128,128)}return c}
let SMOKE;
function smokeImg(){if(SMOKE)return SMOKE;SMOKE=document.createElement('canvas');SMOKE.width=SMOKE.height=128;const q=SMOKE.getContext('2d');for(let i=0;i<14;i++){const x=64+(Math.random()-.5)*56,y=64+(Math.random()-.5)*56,r=18+Math.random()*22,gr=q.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(232,224,212,.28)');gr.addColorStop(1,'rgba(232,224,212,0)');q.fillStyle=gr;q.beginPath();q.arc(x,y,r,0,7);q.fill()}return SMOKE}
// x,y screen point, ang = direction the blow travels, gy = floor height on screen, u = camera scale
function impact(x,y,ang,kind,gy,u=1){const K={hit:{n:44,sp:700,cone:.42,r:48},heavy:{n:80,sp:980,cone:.5,r:74},crit:{n:140,sp:1280,cone:.62,r:104},block:{n:26,sp:560,cone:.8,r:40}}[kind],block=kind=='block';
 const k=Math.max(.6,Math.min(1.4,u)),N=HQ?K.n:K.n*.6|0,main=block?ang+Math.PI:ang;
 for(let i=0;i<N;i++){const roll=Math.random(),a=roll<.72?main+gauss()*K.cone:roll<.86?main+Math.PI+gauss()*.7:Math.random()*6.283,
   v=K.sp*k*(.25+Math.pow(Math.random(),1.6))*(roll<.72?1:.55),life=140+Math.random()*(kind=='crit'?520:340);
  SPARKS.push({x,y,px:x,py:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,age:0,life,w:(1+Math.random()*2.6)*k,cool:block,gy:gy??y+200})}
 // slow glowing embers that hang and fall
 for(let i=0;i<(kind=='crit'?22:kind=='heavy'?12:5);i++){const a=main+gauss()*1.3,v=(70+Math.random()*230)*k;SPARKS.push({x,y,px:x,py:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-160,age:0,life:500+Math.random()*700,w:1.2+Math.random()*1.6,cool:block,ember:1,gy:gy??y+200})}
 // air and dust pushed along the blow
 for(let i=0;i<(kind=='crit'?9:kind=='heavy'?6:3);i++){const a=main+gauss()*.55,v=(60+Math.random()*240)*k;PUFFS.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:(14+Math.random()*18)*k,age:0,life:380+Math.random()*420,a:Math.random()*6})}
 if(kind=='crit')impactHit('crit',x,y);
 FLASHES.push({x,y,ang:main,r:K.r*k,age:0,life:kind=='crit'?260:170,col:block?'#46c8ff':kind=='crit'?'#ff5a24':'#ffa63a',kind,seed:Math.random()*9});
 if(SPARKS.length>640)SPARKS.splice(0,SPARKS.length-640);if(PUFFS.length>60)PUFFS.splice(0,PUFFS.length-60);if(FLASHES.length>10)FLASHES.shift()}
// a tapered needle of light: wide at the hot head, sharp at the tail
function needle(x,y,tx,ty,w){const dx=x-tx,dy=y-ty,l=Math.hypot(dx,dy)||1,nx=-dy/l*w/2,ny=dx/l*w/2;g.beginPath();g.moveTo(tx,ty);g.lineTo(x+nx,y+ny);g.lineTo(x+dx/l*w,y+dy/l*w);g.lineTo(x-nx,y-ny);g.fill()}
// four-point camera glint
function glint(x,y,r,a){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#fff';for(let i=0;i<4;i++){g.rotate(Math.PI/2);const l=i%2?r:r*.6;g.beginPath();g.moveTo(0,-r*.05);g.lineTo(l,0);g.lineTo(0,r*.05);g.fill()}g.restore()}
function drawImpacts(dt){const slow=freeze>0?.3:1,d=dt*slow,s=d/1000,drag=Math.pow(.07,s);
 g.save();
 for(const p of PUFFS){p.age+=d;p.x+=p.vx*s;p.y+=p.vy*s;p.vx*=drag;p.vy=p.vy*drag-30*s;const k=p.age/p.life;if(k>=1)continue;const r=p.r*(1+k*2.4);g.globalAlpha=.55*(1-k)*(1-k);g.translate(p.x,p.y);g.rotate(p.a);g.drawImage(smokeImg(),-r,-r,r*2,r*2);g.rotate(-p.a);g.translate(-p.x,-p.y)}
 PUFFS=PUFFS.filter(p=>p.age<p.life);
 g.globalCompositeOperation='lighter';
 for(const f of FLASHES){f.age+=d;const k=f.age/f.life;if(k>=1)continue;const fade=(1-k)*(1-k),r=f.r*(.55+ease(k)*.9),img=glow(f.col);
  g.save();g.translate(f.x,f.y);
  // soft bloom, white-hot core and a thin horizontal lens streak
  g.globalAlpha=fade*.85;g.drawImage(img,-r*2,-r*2,r*4,r*4);
  g.globalAlpha=fade;g.drawImage(img,-r*.8,-r*.8,r*1.6,r*1.6);g.drawImage(img,-r*4,-r*.1,r*8,r*.2);
  g.rotate(f.ang);g.drawImage(img,-r*1.2,-r*.3,r*3.8,r*.6);
  // fine light rays, thickest along the blow
  g.fillStyle='#fff';for(let i=0;i<22;i++){const a=(seeded(i+f.seed)-.5)*(i<12?1.3:TAU),l=r*(.8+seeded(i*3+f.seed)*2.2)*(i<12?1.35:.75),w=r*(.012+seeded(i*7+f.seed)*.03)*(1-k),r0=r*.25*k;g.beginPath();g.moveTo(Math.cos(a)*l,Math.sin(a)*l);g.lineTo(Math.cos(a)*r0-Math.sin(a)*w,Math.sin(a)*r0+Math.cos(a)*w);g.lineTo(Math.cos(a)*r0+Math.sin(a)*w,Math.sin(a)*r0-Math.cos(a)*w);g.fill()}
  // shockwave: a wide soft edge with a crisp thin line inside it
  if(f.kind!='hit'||k<.7){const rr=f.r*(.4+ease(k)*(f.kind=='crit'?2.8:1.8));for(const [w,al,c] of [[.3,.16,f.col],[.1,.4,f.col],[.025,.9,'#ffffff']]){g.strokeStyle=c;g.lineWidth=Math.max(.4,f.r*w*(1-k));g.globalAlpha=fade*al;g.beginPath();g.ellipse(r*.15,0,rr*.42,rr,0,0,TAU);g.stroke()}}
  g.restore();
  if(k<.55){g.globalAlpha=1-k/.55;glint(f.x,f.y,f.r*(1.2+k),f.seed)}}
 FLASHES=FLASHES.filter(f=>f.age<f.life);
 for(const p of SPARKS){p.age+=d;if(p.age>=p.life)continue;p.vy+=(p.ember?520:1500)*s;p.vx*=Math.pow(p.ember?.2:.12,s);p.vy*=Math.pow(.3,s);p.x+=p.vx*s;p.y+=p.vy*s;
  if(p.y>p.gy&&p.vy>0){p.y=p.gy;p.vy*=-.42;p.vx*=.7}
  const k=p.age/p.life,fade=1-k*k*k,len=p.ember?.014:.044*(1-k*.6),w=p.w*(1-k*.55),tx=p.x-p.vx*len,ty=p.y-p.vy*len,
   hue=p.c||(p.cool?'#2f9dff':'#ff8a1e'),col=p.c?(k<.2?'#ffffff':p.c):p.cool?(k<.25?'#ffffff':k<.6?'#9fe6ff':'#2f7dff'):(k<.2?'#fffbe8':k<.45?'#ffd45a':k<.75?'#ff8a1e':'#c22a0c');
  g.fillStyle=hue;g.globalAlpha=fade*.22;needle(p.x,p.y,tx,ty,w*4.5);
  g.fillStyle=col;g.globalAlpha=fade;needle(p.x,p.y,tx,ty,w*1.5);
  if(k<.4){g.fillStyle='#ffffff';needle(p.x,p.y,p.x-p.vx*len*.45,p.y-p.vy*len*.45,w*.7)}
  if(p.ember||p.w>2.6){const r=w*(p.ember?4+Math.sin(p.age*.04+p.w*9)*1.5:3.4);g.globalAlpha=fade*.8;g.drawImage(glow(hue),p.x-r,p.y-r,r*2,r*2)}}
 SPARKS=SPARKS.filter(p=>p.age<p.life);
 g.restore()}
function burst(x,y,col,big,word,ang,gy,u,kind){if(fx.length>90)fx.splice(0,fx.length-90);const block=word=='BLOCK';
 impact(x,y,ang??-.3+Math.random()*.6,kind||(block?'block':big?'heavy':'hit'),gy,u);
 if(word&&(block||big||COMIC_WORDS||kind=='crit'))fx.push({t:'w',x,y,w:word,col:block?'#7fe0ff':kind=='crit'?'#ff5a3a':'#ffd23f',a:(Math.random()-.5)*.18,big,l:1,life:kind=='crit'?800:500})}
// ---------- ground trail left by a fighter sliding across the floor ----------
let SKIDS=[];
function skidStart(x,z){const s={pts:[],age:0,life:9000};SKIDS.push(s);if(SKIDS.length>4)SKIDS.shift();skidAdd(s,x,z,1);return s}
function skidAdd(s,x,z,k){const q=s.pts[s.pts.length-1];if(q&&Math.hypot(x-q.x,z-q.z)<9)return;s.age=0;s.pts.push({x,z,k,j:rnd(.75,1.25),o:rnd(-3,3)});if(s.pts.length>60)s.pts.shift()}
function drawSkids(){const sand=stage=='beach';
 for(const s of SKIDS){const P0=s.pts,n=P0.length;if(n<2)continue;const al=Math.min(1,(s.life-s.age)/2500);
  const side=P0.map((p,i)=>{const a=P0[Math.max(0,i-1)],b=P0[Math.min(n-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,taper=Math.min(1,.25+i*.3)*(.35+.65*p.k);return{nx:-dz/l,nz:dx/l,w:19*taper*p.j}});
  const band=(wk,off,col,a)=>{g.fillStyle=col;g.globalAlpha=al*a;g.beginPath();for(let i=0;i<n;i++){const p=P0[i],d=side[i],q=view(p.x+d.nx*(d.w*wk+off),p.z+d.nz*(d.w*wk+off)+p.o*.4);g.lineTo(q.x,q.gy)}for(let i=n-1;i>=0;i--){const p=P0[i],d=side[i],q=view(p.x-d.nx*(d.w*wk-off),p.z-d.nz*(d.w*wk-off)+p.o*.4);g.lineTo(q.x,q.gy)}g.fill()};
  g.save();band(1.9,0,'#2a1608',.2);band(1.25,0,sand?'#fff0c4':'#e8cfa6',.55);band(.82,0,sand?'#a8884e':'#3a2212',.8);band(.3,1,'#140903',sand?.35:.85);
  // scratches running along the gouge
  g.strokeStyle='#1c0e05';g.lineWidth=1.4;g.globalAlpha=al*.7;for(const off of [-1.45,1.55]){g.beginPath();for(let i=0;i<n;i++){const p=P0[i],d=side[i],q=view(p.x+d.nx*d.w*off*p.j,p.z+d.nz*d.w*off*p.j);if(i%7==5)g.moveTo(q.x,q.gy);else g.lineTo(q.x,q.gy)}g.stroke()}
  g.restore()}}
// the crack goes on the floor under the body that landed
function crater(f){const x=f.p.x-f.scr.dir*45,z=f.p.z;smashGround(x,z);const q=view(x,z);fx.push({t:'ring',x:q.x,y:q.gy,r:130,col:'#fff3d6',flat:.45,l:1,life:340});shake=30;freeze=90;punch=.1;sfx('groundbreak')||beep(80,.4,'sawtooth')}
function drawFx(dt){drawImpacts(dt);fx=fx.filter(e=>(e.l-=dt/e.life)>0);const s=dt/1000;for(const e of fx){const k=1-e.l;g.save();g.globalAlpha=Math.min(1,e.l*1.8);
 if(e.vx!==undefined){e.x+=e.vx*s;e.y+=e.vy*s}
 if(e.t=='up'){g.strokeStyle='#5ef2ff';g.lineWidth=6*e.l;for(let i=-2;i<3;i++){const yy=e.y-k*150-Math.abs(i)*14;g.beginPath();g.moveTo(e.x+i*22,yy);g.lineTo(e.x+i*22,yy+60*e.l);g.stroke()}}
 else if(e.t=='s'){g.globalCompositeOperation='lighter';e.vy+=900*s;e.vx*=.95;e.vy*=.95;const m=Math.hypot(e.vx,e.vy)||1,w=4*e.l;g.fillStyle=e.col;g.beginPath();g.moveTo(e.x,e.y);g.lineTo(e.x-e.vx*.07-e.vy/m*w,e.y-e.vy*.07+e.vx/m*w);g.lineTo(e.x-e.vx*.07+e.vy/m*w,e.y-e.vy*.07-e.vx/m*w);g.fill()}
 else if(e.t=='ring'){g.strokeStyle=e.col;g.lineWidth=14*e.l;g.beginPath();g.ellipse(e.x,e.y,10+e.r*ease(k),(10+e.r*ease(k))*(e.flat||1),0,0,7);g.stroke()}
 
 else if(e.t=='w'){g.translate(e.x,e.y-65-k*25);g.rotate(e.a);const z=1+Math.max(0,.25-k)*3;g.scale(z,z);g.font=(e.big?44:27)+'px Anton, Impact, sans-serif';g.textAlign='center';g.lineWidth=6;g.strokeStyle='#000';g.strokeText(e.w,0,0);g.fillStyle=e.col;g.fillText(e.w,0,0)}
 g.restore()}}
function star(x,y,r){g.beginPath();for(let i=0;i<20;i++){const a=i*Math.PI/10,rr=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath()}
let ARC='#4aa8ff',ARCF='#4aa8ff',TRAIL_DARK=0,ARC_ON=0;
// motion smear: a ribbon swept between the striking fist or foot and a point closer to the body
const TRAIL_MS=200; // how long a smear lingers, fading from the tail
function smearLimbs(f){if(ULT&&ULT.f===f){const b=ULT.beats[ULT.i];return b&&b.j?[b.j]:[]}
 const A=f.atk;if(!A||!A.smear)return[];const L=A.def.filter(d=>d[2]).map(d=>d[2]),m=A.def.find(d=>d[3])?.[3];
 if(/^(smash|dpalm|clothesline)$/.test(m))L.push('h1','h2');if(m=='dropkick')L.push('f1','f2');return L}
function trail(j){const tr=trails[j];if(!tr)return;const LIFE=TRAIL_MS*(TRAIL_DARK?1.3:1);while(tr.length&&FXT-tr[0].t>LIFE)tr.shift();
 const foot=j[0]=='f',AC=foot?ARCF:ARC,flip=(X.fl<0?-1:1)*Math.max(.35,Math.abs(X.fl));
 if(ARC_ON&&ARC_ON.includes(j)){const x=X.tx+(X[j+'x']-X.tx)*flip,y=X[j+'y']-(foot?15:0),ax=X.tx,ay=X.ty+(foot?26:-18),q=tr[tr.length-1],
   dx=x-ax,dy=y-ay,l=Math.hypot(dx,dy)||1,ext=foot?20:17,speed=q?Math.hypot(x-q.cx,y-q.cy):0;
  // only fast limbs smear, so a guard hand or planted foot stays clean
  if(!q||speed>.5)tr.push({cx:x,cy:y,x:x+dx/l*ext,y:y+dy/l*ext,ix:x+(ax-x)*.34,iy:y+(ay-y)*.34,t:FXT,p:Math.min(1,speed/34)});if(tr.length>12)tr.shift()}
 const n=tr.length;if(n<3)return;
 let power=0;for(const p of tr)power=Math.max(power,p.p);if(power<.22)return;
 const C=[],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
 for(let i=0;i<n-1;i++){const a=tr[i-1]||tr[i],b=tr[i],c=tr[i+1],d=tr[i+2]||c;for(let t=0;t<1;t+=.34){const o={};for(const k of ['x','y','ix','iy','t'])o[k]=cr(a[k],b[k],c[k],d[k],t);C.push(o)}}C.push(tr[n-1]);
 const N=C.length,base=g.globalAlpha,A=C.map((c,i)=>Math.pow(i/(N-1),1.5)*Math.pow(Math.max(0,1-(FXT-c.t)/LIFE),.75)*Math.min(1,power*1.4));
 const at=(c,u)=>[c.x+(c.ix-c.x)*u,c.y+(c.iy-c.y)*u];
 const sheet=(u0,u1,col,al)=>{g.fillStyle=col;for(let i=1;i<N;i++){const a=C[i-1],b=C[i],w=.15+.85*(i/(N-1));if(A[i]<.02)continue;g.globalAlpha=base*A[i]*al;g.beginPath();g.moveTo(...at(a,u0));g.lineTo(...at(b,u0));g.lineTo(...at(b,u1*w));g.lineTo(...at(a,u1*w));g.fill()}};
 const line=(u,col,width,al)=>{g.strokeStyle=col;for(let i=1;i<N;i++){if(A[i]<.02)continue;g.globalAlpha=base*A[i]*al;g.lineWidth=width*(i/(N-1));g.beginPath();g.moveTo(...at(C[i-1],u));g.lineTo(...at(C[i],u));g.stroke()}};
 g.save();g.lineCap='butt';
 // coloured air, then the dense bright band near the leading edge
 // full power gauge: a dark ribbon trails behind, wider than the light and lingering
 if(TRAIL_DARK)sheet(-.3,1.4,'#07010f',.6);
 sheet(0,1,AC,.3);sheet(0,.62,AC,.3);sheet(0,.34,'#eaf6ff',.5);
 line(.5,'#ffffff',2.2,.35);line(.78,'#ffffff',1.2,.28);
 g.globalCompositeOperation='lighter';line(-.02,AC,9,.45);line(0,'#ffffff',3.2,.95);
 if(TRAIL_DARK){ // boosted: the leading edge flares, the ribbon glows, and sparks fly off it
  g.globalCompositeOperation='lighter';line(0,AC,17,.2);const h=C[N-1],fl=FXT/45|0;glowAt(h.x,h.y,30,30,AC,.85);glowAt(h.x,h.y,11,11,'#ffffff',.8);
  for(let k=0;k<5;k++){const i=Math.max(1,N-1-((seeded(k+fl*3)*N*.85)|0)),c=C[i],al=A[i];if(al<.05)continue;const an=seeded(k*7+fl)*6.283,L=9+seeded(k+fl*5)*24,x=c.x+(c.ix-c.x)*seeded(k+fl*9),y=c.y+(c.iy-c.y)*seeded(k+fl*9);
   g.globalAlpha=base*al;g.fillStyle=k%2?'#ffffff':AC;needle(x,y,x+Math.cos(an)*L,y+Math.sin(an)*L,1.8)}
 }
 g.restore();g.globalAlpha=base}
let SFX=null;const SFXT=1500;
const TAU=6.283,seeded=i=>{const v=Math.sin(i*91.7+13.1)*43758.5;return v-Math.floor(v)};
// ---------- finisher toolkit: textured smoke and fire, water, lightning, debris, air distortion ----------
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
// ragged puffs built from layered noise, tinted once per colour and then only stamped
let NOISE;const PUFFC={};
function noisePuffs(){if(NOISE)return NOISE;const S=128,hash=(x,y,s)=>seeded(x*17.3+y*63.1+s*5.7);
 const val=(x,y,s)=>{const i=Math.floor(x),j=Math.floor(y),fx0=x-i,fy=y-j,a=fx0*fx0*(3-2*fx0),b=fy*fy*(3-2*fy);return(hash(i,j,s)*(1-a)+hash(i+1,j,s)*a)*(1-b)+(hash(i,j+1,s)*(1-a)+hash(i+1,j+1,s)*a)*b};
 return NOISE=[1,2,3,4].map(s=>{const c=cv(S),q=c.getContext('2d'),im=q.createImageData(S,S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const n=val(x/22,y/22,s)*.55+val(x/10,y/10,s+9)*.3+val(x/4.5,y/4.5,s+19)*.15,d=Math.hypot(x-S/2,y-S/2)/(S/2),a=clamp((1-d*d-(1-n)*.9)*2.1),p=(y*S+x)*4;im.data[p]=im.data[p+1]=im.data[p+2]=255;im.data[p+3]=a*255}q.putImageData(im,0,0);return c})}
function tinted(col,v){const key=col+v;let c=PUFFC[key];if(!c){c=PUFFC[key]=cv(128);const q=c.getContext('2d');q.drawImage(noisePuffs()[v],0,0);q.globalCompositeOperation='source-in';q.fillStyle=col;q.fillRect(0,0,128,128)}return c}
function puffAt(x,y,r,col,a,rot,v=0,sy=1){if(a<=.01||r<1)return;const b=g.globalAlpha;g.save();g.translate(x,y);g.scale(1,sy);g.rotate(rot);g.globalAlpha=b*clamp(a);g.drawImage(tinted(col,v&3),-r,-r,r*2,r*2);g.restore()}
function glowAt(x,y,rx,ry,col,a){if(a<=.01||rx<1||ry<1)return;const b=g.globalAlpha;g.globalAlpha=b*clamp(a);g.drawImage(glow(col),x-rx,y-ry,rx*2,ry*2);g.globalAlpha=b}
const add=()=>g.globalCompositeOperation='lighter',norm=()=>g.globalCompositeOperation='source-over';
// flame that cools from white-yellow to deep red as it ages
const FIRE=['#ffd870','#ff9a14','#e84e06','#a01a04','#3a0c04'];
function flame(x,y,r,age,a,i){const n=clamp(age)*3.999,j=n|0,f=n-j;puffAt(x,y,r,FIRE[j],a*(1-f),i*2.4+age*2,i);puffAt(x,y,r,FIRE[j+1],a*f,i*2.4+age*2,i)}
// bent air: the frame behind a pressure wave is magnified inside a thin ring
function warp(x,y,r,w,z,flat=1){if(!HQ||r<8||w<2)return;const T=g.getTransform();g.save();g.beginPath();g.ellipse(x,y,r+w/2,(r+w/2)*flat,0,0,TAU);g.ellipse(x,y,Math.max(1,r-w/2),Math.max(1,r-w/2)*flat,0,0,TAU);g.clip('evenodd');
 const px=T.a*x+T.c*y+T.e,py=T.b*x+T.d*y+T.f;g.setTransform(1,0,0,1,0,0);const R=(r+w/2)*Math.hypot(T.a,T.b),S=R/z;g.drawImage(g.canvas,px-S,py-S*flat,S*2,S*2*flat,px-R,py-R*flat,R*2,R*2*flat);g.restore()}
function wave(x,y,q,R,u,flat=1,col='#ffffff'){if(q<=0||q>=1)return;const r=ease(q)*R,a=(1-q)*(1-q);warp(x,y,r,60*u*(1-q*.5),1+.09*(1-q),flat);g.save();add();g.strokeStyle=col;for(const [w,al] of [[30,.07],[10,.16],[2,.75]]){g.globalAlpha=a*al;g.lineWidth=w*u*(1-q*.6);g.beginPath();g.ellipse(x,y,r,r*flat,0,0,TAU);g.stroke()}g.restore()}
// a motion-blurred particle thrown from a point, with drag and gravity; returns head and tail
function fly(x,y,a,v,grav,t,tail=.035,drag=2){const at=s=>{const d=(1-Math.exp(-drag*s))/drag;return[x+Math.cos(a)*v*d,y+Math.sin(a)*v*d+grav*s*s*.5]};return[at(t),at(Math.max(0,t-tail))]}
function streak(P,Q,w,col,a){if(a<=.01)return;const b=g.globalAlpha;g.globalAlpha=b*clamp(a);g.fillStyle=col;needle(P[0],P[1],Q[0],Q[1],w);g.globalAlpha=b}
function sparkSpray(x,y,u,t,{n=60,dir=0,cone=TAU,v=900,grav=900,life=.9,col='#ffb340',core='#fff6d8',seed=0,floor=1e9}){for(let i=0;i<n;i++){const l=life*(.35+seeded(i+seed+1)*.65);if(t>=l)continue;const a=dir+(seeded(i+seed)-.5)*cone,sp=v*u*(.2+seeded(i+seed+2)),[P,Q]=fly(x,y,a,sp,grav*u,t);P[1]=Math.min(P[1],floor);Q[1]=Math.min(Q[1],floor);const f=1-t/l;streak(P,Q,(2+seeded(i+seed+3)*3)*u,col,f);streak(P,Q,(.8+seeded(i+seed+3))*u,core,f)}}
// real stage stones, launched, tumbling and landing
function debris(x,y,gy,u,t,n,power,seed=0){const set=sprites().stone;for(let i=0;i<n;i++){const vx=(seeded(i+seed)-.5)*power*1.4*u,vy=-(.35+seeded(i+seed+7)*.65)*power*u,G=1700*u,floor=gy+(seeded(i+seed+3)-.3)*30*u;
  const land=(-vy+Math.sqrt(Math.max(0,vy*vy+2*G*(floor-y))))/G,s=Math.min(t,land),px=x+vx*s,py=y+vy*s+G*s*s/2,w=(14+Math.pow(seeded(i+seed+5),2)*50)*u;
  g.save();g.translate(px,py);g.rotate((seeded(i+2)-.5)*16*s);g.drawImage(set[(i+seed)%set.length].c,-w/2,-w/2,w,w);g.restore()}}
// ground dust rolling outward from a heavy blow
function dustRing(x,gy,u,t,R,n=26,col=SOIL[stage][1],seed=0){if(t<=0)return;const out=1-Math.exp(-3.2*t);for(let i=0;i<n;i++){const a=i/n*TAU+seeded(i+seed)*.5,d=R*u*out*(.7+seeded(i+seed+1)*.5),x2=x+Math.cos(a)*d,y2=gy+Math.sin(a)*d*.26-t*(20+seeded(i+4)*50)*u;
  puffAt(x2,y2,(30+seeded(i+2)*36)*u*(.5+out),Math.sin(a)<-.3?SOIL[stage][0]:col,.75*clamp(1.5-t)*clamp(t*14),a+t*(seeded(i)-.5),i,.75)}}
// rising smoke column
function smokeColumn(x,y,u,t,n=18,col='#3b3440',rise=190,spread=120,seed=0){for(let i=0;i<n;i++){const s=t-seeded(i+seed)*.3;if(s<=0)continue;puffAt(x+(seeded(i+seed+1)-.5)*spread*u*(.4+s),y-s*rise*u*(.4+seeded(i+seed+2)),(28+s*60)*u*(.6+seeded(i+3)*.6),col,.6*clamp(s*6)*clamp(1.35-s),i+s*(seeded(i)-.5)*2,i)}}
// jagged bolt by repeated midpoint displacement
function boltPath(x0,y0,x1,y1,rough,seed){let P=[[x0,y0],[x1,y1]],off=rough;for(let n=0;n<6;n++){const N=[P[0]];for(let i=1;i<P.length;i++){const [ax,ay]=P[i-1],[bx,by]=P[i],l=Math.hypot(bx-ax,by-ay)||1,d=(seeded(seed+n*97+i*13)-.5)*off;N.push([(ax+bx)/2-(by-ay)/l*d,(ay+by)/2+(bx-ax)/l*d],P[i])}P=N;off*=.55}return P}
function bolt(P,w,u,a,col='#3f8cff'){g.lineJoin=g.lineCap='round';for(const [k,c,al] of [[16,col,.1],[6,col,.3],[2.4,'#bfe4ff',.85],[1,'#ffffff',1]]){g.strokeStyle=c;g.globalAlpha=clamp(a*al);g.lineWidth=k*w*u;g.beginPath();for(const p of P)g.lineTo(...p);g.stroke()}g.globalAlpha=1}
const fadeOut=(k,from=.7)=>clamp((1-k)/(1-from));
// ---------- the sixteen finishers: k runs 0 to 1, t is the same in seconds ----------
const FINISH={
 // a jeepney tears through: headlight beam, shaded chrome, blurred wheels, tyre smoke and glass
 brawler(k,e,t){const u=e.u,d=e.d,x0=d>0?-280*u:W+280*u,x=x0+(e.x-x0)*(t/.16),y=e.gy+6*u;
  for(let i=0;i<22;i++){const s=t-i*.022;if(s<=0)continue;const px=x0+(e.x-x0)*(s/.16)-d*130*u;if(px<-200||px>W+200)continue;puffAt(px,y-22*u,(26+i*4)*u,SOIL[stage][1],.6*clamp(1-(t-s)*2)*fadeOut(k,.5),i,i,.8)}
  g.save();g.translate(x,y);g.scale(d*u*1.15,u*1.15);
  add();const beam=g.createLinearGradient(130,0,520,0);beam.addColorStop(0,'rgba(255,240,190,.55)');beam.addColorStop(1,'rgba(255,240,190,0)');g.fillStyle=beam;g.beginPath();g.moveTo(132,-48);g.lineTo(520,-130);g.lineTo(520,6);g.fill();norm();
  const metal=(y0,y1,a,b,c)=>{const gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,a);gr.addColorStop(.45,b);gr.addColorStop(1,c);return gr};
  const box=(a,b,c,h,r,f)=>{g.fillStyle=f;g.beginPath();g.roundRect(a,b,c,h,r);g.fill()};
  for(let i=3;i>=0;i--){g.save();g.translate(-i*48,0);g.globalAlpha=i?.16-i*.035:1;
   box(-158,-118,228,20,9,metal(-118,-98,'#ff6a5a','#b3141c','#4a0509'));box(-152,-104,214,74,5,metal(-104,-30,'#ffffff','#aab6c4','#3d4652'));box(56,-78,78,52,12,metal(-78,-26,'#ff5a4a','#c01822','#4a060a'));
   for(let w=0;w<5;w++)box(-140+w*39,-95,31,29,4,metal(-95,-66,'#cfe8ff','#24406e','#0a1024'));box(-152,-58,212,9,2,'#f0b400');box(-152,-44,212,7,2,'#127a3a');box(126,-52,16,30,4,metal(-52,-22,'#ffffff','#8c97a3','#2c323a'));g.restore()}
  g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-148,-101,200,3);
  for(const wx of [-102,88]){g.fillStyle='#0b0a0c';g.beginPath();g.arc(wx,-22,26,0,TAU);g.fill();g.fillStyle='#98a2ae';g.beginPath();g.arc(wx,-22,12,0,TAU);g.fill();g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=2;for(let i=0;i<3;i++){g.beginPath();g.arc(wx,-22,16+i*3,t*40+i*2,t*40+i*2+2.2);g.stroke()}}
  add();glowAt(138,-46,46,46,'#ffdf8a',1);g.restore();
  add();sparkSpray(x-d*110*u,e.gy,u,(t*3)%.25,{n:18,dir:d>0?3.5:-.36,cone:.7,v:700,life:.25,seed:4,floor:e.gy});
  if(t>.16){const s=t-.16;sparkSpray(e.x,e.y,u,s,{n:70,dir:d>0?-.3:Math.PI+.3,cone:2.2,v:1300,grav:1500,col:'#9fd4ff',core:'#ffffff',seed:11,floor:e.gy});norm();debris(e.x,e.y,e.gy,u,s,9,800,2)}},
 // one punch: compressed air cone, pressure rings and a spray of sweat
 boxer(k,e,t){const u=e.u,d=e.d,a0=d>0?0:Math.PI;
  for(let i=0;i<4;i++){const q=(t-i*.07)/.55;if(q<=0||q>=1)continue;const x=e.x+d*ease(q)*(150+i*70)*u,r=(30+ease(q)*(170-i*20))*u;warp(x,e.y,r*.72,50*u*(1-q),1+.12*(1-q),1.35);
   g.save();add();g.strokeStyle='#e8f4ff';for(const [w,al] of [[26,.08],[8,.2],[2,.7]]){g.globalAlpha=al*(1-q);g.lineWidth=w*u*(1-q);g.beginPath();g.ellipse(x,e.y,r*.36,r,0,-1.57,1.57,d<0);g.stroke()}g.restore()}
  for(let i=0;i<26;i++){const q=clamp(t/.8),a=a0+(seeded(i)-.5)*.9,dist=ease(q)*(80+seeded(i+1)*300)*u;puffAt(e.x+Math.cos(a)*dist,e.y+Math.sin(a)*dist,(14+seeded(i+2)*26)*u*(.5+q),'#e6edf5',.4*(1-q),a+i,i,.7)}
  for(let i=0;i<110;i++){const a=a0+(seeded(i+20)-.5)*1.5,[P,Q]=fly(e.x,e.y,a,(200+Math.pow(seeded(i+21),2)*1300)*u,1200*u,t,.028,2.4),f=clamp(1.2-t);P[1]=Math.min(P[1],e.gy);Q[1]=Math.min(Q[1],e.gy);
   streak(P,Q,(2+seeded(i+22)*4)*u,'#bfe0ff',f*.9);streak(P,Q,1.3*u,'#ffffff',f)}
  add();sparkSpray(e.x,e.y,u,t,{n:24,dir:a0,cone:1.2,v:1500,life:.35,col:'#ff5040',seed:5})},
 // a breaking wave: translucent water body, foam crest, heavy spray and mist
 karate(k,e,t){const u=e.u,d=e.d,rise=Math.sin(clamp(k*1.15)*Math.PI),front=-260+ease(clamp(k*1.5))*400,H0=250*u*rise,X0=s=>e.x+d*(front+s)*u,base=e.gy+10;
  g.save();const gr=g.createLinearGradient(0,base-H0,0,base);gr.addColorStop(0,'rgba(190,240,255,.9)');gr.addColorStop(.3,'rgba(40,150,200,.78)');gr.addColorStop(1,'rgba(5,45,90,.85)');g.fillStyle=gr;g.globalAlpha=fadeOut(k,.55);
  g.beginPath();g.moveTo(X0(-330),base);g.bezierCurveTo(X0(-170),base-H0*.2,X0(-100),base-H0*1.02,X0(10),base-H0);g.bezierCurveTo(X0(110),base-H0*1.02,X0(130),base-H0*.66,X0(96),base-H0*.46);g.bezierCurveTo(X0(94),base-H0*.72,X0(40),base-H0*.74,X0(18),base-H0*.54);g.bezierCurveTo(X0(8),base-H0*.24,X0(70),base-H0*.06,X0(150),base);g.fill();
  add();g.strokeStyle='#bff2ff';for(let i=0;i<16;i++){const s=seeded(i);g.globalAlpha=.3*fadeOut(k,.5);g.lineWidth=(1+seeded(i+3)*3)*u;g.beginPath();g.moveTo(X0(-280+s*170),base-4);g.quadraticCurveTo(X0(-90+s*70),base-H0*(.3+s*.55),X0(10+s*80),base-H0*(.62+s*.34));g.stroke()}g.restore();
  for(let i=0;i<34;i++){const s=(seeded(i)+t*1.4)%1;puffAt(X0(-40+s*170+(seeded(i+1)-.5)*40),base-H0*(1.04-Math.pow(s,2.2)*.62)+(seeded(i+2)-.5)*24*u,(12+seeded(i+3)*26)*u,'#f4fcff',.85*rise*fadeOut(k,.6),i+t*3,i)}
  for(let i=0;i<150;i++){const born=.05+seeded(i+40)*.5,s=t-born;if(s<=0)continue;const a=-1.57+d*.55+(seeded(i+41)-.5)*2.1,[P,Q]=fly(e.x+d*(seeded(i+42)-.4)*140*u,e.y,a,(180+seeded(i+43)*780)*u,1300*u,s,.026,1.6),f=clamp(1.3-s*1.2);if(P[1]>e.gy)continue;streak(P,Q,(2+seeded(i+44)*4.5)*u,'#9fe2ff',f*.85);streak(P,Q,1.4*u,'#ffffff',f)}
  for(let i=0;i<22;i++){const q=clamp((t-.15)/1.1);puffAt(e.x+(seeded(i+60)-.5)*520*u*(.5+q),e.gy-seeded(i+61)*70*u-q*40*u,(36+seeded(i+62)*40)*u*(.6+q),'#cfeeff',.34*Math.sin(q*Math.PI),i,i,.6)}
  for(let i=0;i<3;i++)wave(e.x,e.gy,(t-.1-i*.14)/.8,330*u,u,.24,'#bfeaff')},
 // a roaring column of fire with smoke, embers and shimmering heat
 muay(k,e,t){const u=e.u,fade=fadeOut(k,.55),burn=clamp(t*7);
  g.save();smokeColumn(e.x,e.y-60*u,u,t-.18,26,'#241c22',260,170,3);
  add();glowAt(e.x,e.gy,330*u,80*u,'#ff6a10',fade*.9);glowAt(e.x,e.y-20*u,190*u,230*u,'#ff5008',fade*.45);
  for(let i=0;i<92;i++){const age=(t*(1.3+seeded(i+9)*.8)+seeded(i))%1,side=seeded(i+3)-.5,x=e.x+side*190*u*(1-age*.7)+Math.sin(age*8+i)*20*u,y=e.gy-10*u-Math.pow(age,.85)*(200+seeded(i+1)*220)*u;
   flame(x,y,(52-age*30)*u*(.55+seeded(i+2)*.7)*burn,age,(1-age*.8)*fade*.4,i)}
  glowAt(e.x,e.gy-35*u,85*u,70*u,'#ffd060',fade*.8);
  sparkSpray(e.x,e.gy-60*u,u,t,{n:70,dir:-1.57,cone:2,v:1000,grav:-60,life:1.3,col:'#ff7a18',seed:2});
  g.restore();for(let i=0;i<3;i++){const q=(t*1.1+i/3)%1;warp(e.x,e.y-q*190*u,(60+q*50)*u,44*u,1+.05*(1-q)*fade,.5)}},
 // a spinning dust devil that lifts grit off the floor
 capoeira(k,e,t){const u=e.u,fade=fadeOut(k,.6),grow=ease(clamp(t*3.5)),C=['#3ddc84','#ffd400','#2a7fff'];
  const item=(i,front)=>{const h=(seeded(i)+t*(.25+seeded(i+1)*.3))%1,a=i*2.4+t*(13-h*5),depth=Math.sin(a);if((depth>0)!=front)return;const r=(26+Math.pow(h,1.3)*150)*u*grow,x=e.x+Math.cos(a)*r+Math.sin(h*5+t*6)*18*u*h,y=e.gy-h*330*u*grow+depth*r*.24;
   puffAt(x,y,(18+h*34)*u,depth>0?SOIL[stage][1]:SOIL[stage][0],(.3+depth*.16)*fade*(1-h*.35),a,i,.62);
   if(i%3==0){const a2=a-.5,x2=e.x+Math.cos(a2)*r,y2=y-Math.sin(a)*r*.24+Math.sin(a2)*r*.24;streak([x,y],[x2,y2],(2.5+seeded(i+4)*3)*u,i%9==0?C[(i/9|0)%3]:'#4a3018',fade*.9)}};
  for(let i=0;i<130;i++)item(i,false);
  g.save();add();g.strokeStyle='#eafff4';for(let i=0;i<14;i++){const h=i/14,r=(34+Math.pow(h,1.3)*155)*u*grow,a=t*(17-h*6)+i*1.7;g.globalAlpha=.34*fade*(1-h*.5);g.lineWidth=(1+seeded(i)*2.5)*u;g.beginPath();g.ellipse(e.x+Math.sin(h*5+t*6)*18*u*h,e.gy-h*330*u*grow,r,r*.24,0,a,a+2);g.stroke()}g.restore();
  for(let i=0;i<130;i++)item(i,true);
  dustRing(e.x,e.gy,u,t,220,18,SOIL[stage][1],8);wave(e.x,e.gy,t/.7,300*u,u,.24)},
 // aerial firework shells: trailing stars, crackle and drifting smoke
 drunken(k,e,t){const u=e.u,C=['#ff4fc0','#ffc21a','#35b8ff','#4ce08a'];g.save();
  [[0,-70,0],[-150,-170,.14],[140,-190,.3],[-30,-240,.48]].forEach(([dx,dy,delay],b)=>{const s=t-delay;if(s<=0)return;const cx=e.x+dx*u,cy=Math.max(40,e.y+dy*u),col=C[b];
   for(let i=0;i<9;i++)puffAt(cx+(seeded(i+b*9)-.5)*150*u*(.4+s)+s*26,cy+(seeded(i+b*9+1)-.5)*120*u*(.4+s),(24+s*40)*u,'#4a3c58',.34*clamp(s*3)*clamp(1.2-s),i,i);
   add();glowAt(cx,cy,230*u,230*u,col,clamp(1-s*3.2)*.9);glowAt(cx,cy,60*u,60*u,'#ffffff',clamp(1-s*6));
   for(let i=0;i<90;i++){const life=.7+seeded(i+b)*.5;if(s>=life)continue;const a=i/90*TAU+seeded(i+b*7)*.25,v=Math.sqrt(1-Math.pow(seeded(i*3+b)*2-1,2))*(480+seeded(i)*90)*u,f=1-s/life,[P,Q]=fly(cx,cy,a,v,330*u,s,.11,3);
    streak(P,Q,4.5*u,col,f);streak(P,Q,1.5*u,'#fff4d8',f*f);if(f<.55&&seeded(i+(t*40|0)*3)>.8){glowAt(P[0],P[1],9*u,9*u,'#ffe9a8',1)}}norm()});
  g.restore()},
 // stadium entrance: smoky spotlights, spark fountains and camera flashes
 cocky(k,e,t){const u=e.u,fade=fadeOut(k,.65);g.save();g.globalAlpha=.45*fade;g.fillStyle='#05000c';g.fillRect(-2*W,-2*H,5*W,5*H);g.globalAlpha=1;add();
  for(const [dx,col,ph] of [[-190,'#ff3e8a',0],[0,'#fff0d0',2],[190,'#39c6ff',4]]){const tx=e.x+dx*.3*u+Math.sin(t*4+ph)*60*u,sx=e.x+dx*2*u,w=75*u;for(const [wk,al] of [[1.5,.1],[1,.16],[.5,.2]]){const gr=g.createLinearGradient(sx,-30,tx,e.gy);gr.addColorStop(0,col+'ff');gr.addColorStop(1,col+'55');g.fillStyle=gr;g.globalAlpha=al*fade;g.beginPath();g.moveTo(sx-6,-30);g.lineTo(tx-w*wk,e.gy);g.lineTo(tx+w*wk,e.gy);g.lineTo(sx+6,-30);g.fill()}g.globalAlpha=1;glowAt(tx,e.gy,w*2,w*.45,col,fade*.8);glowAt(sx,0,50,50,col,fade)}
  for(const side of [-1,1]){const x=e.x+side*170*u;glowAt(x,e.gy,70*u,30*u,'#ffc860',fade);for(let i=0;i<110;i++){const s=(t+seeded(i+side*3+5)*.55)%.55;if(t-s<0||t-s>1)continue;const [P,Q]=fly(x,e.gy,-1.57+(seeded(i+side)-.5)*.5,(420+seeded(i+1)*560)*u,1500*u,s,.03,1.4);if(P[1]>e.gy)continue;const f=1-s/.55;streak(P,Q,3*u,'#ffb340',f);streak(P,Q,1.2*u,'#fff6dc',f)}}
  for(let i=0;i<28;i++){const s=(t-seeded(i+70)*1.2)/.09;if(s<0||s>1)continue;const x=seeded(i+71)*W,y=H*(.12+seeded(i+72)*.45);glowAt(x,y,26,26,'#dfeaff',1-s);glint(x,y,30*(1-s),.2)}
  for(let i=0;i<60;i++){g.globalAlpha=.5*fade*Math.sin(t*6+i)**2;g.fillStyle='#fff2d0';g.beginPath();g.arc(e.x+(seeded(i+80)-.5)*560*u,(seeded(i+81)*e.gy+t*26)%e.gy,(1+seeded(i+82)*2)*u,0,TAU);g.fill()}g.restore()},
 // forked lightning with a return stroke, ground arcs and smoke
 taekwondo(k,e,t){const u=e.u,flick=t<.08?1:t<.13?.15:t<.24?1:t<.3?.3:clamp(1-(t-.3)/.55)*(.45+seeded(t*26|0)*.55),fr=t*22|0;
  g.save();g.globalAlpha=.55*fadeOut(k,.5);g.fillStyle='#02061a';g.fillRect(-2*W,-2*H,5*W,5*H);g.globalAlpha=1;
  smokeColumn(e.x,e.gy-10,u,t-.25,16,'#2a2a36',150,150,9);add();
  if(flick>.02){const main=boltPath(e.x+(seeded(fr)-.5)*220*u,e.gy-700*u,e.x,e.gy,150*u,fr*7+1);bolt(main,1.25,u,flick);
   for(let i=0;i<6;i++){const p=main[10+i*8],side=i%2?1:-1;bolt(boltPath(p[0],p[1],p[0]+side*(60+seeded(i+fr)*170)*u,p[1]+(40+seeded(i+fr+3)*120)*u,70*u,fr+i*31),.45,u,flick*.8)}
   for(let i=0;i<7;i++){const a=i/7*TAU+seeded(i+fr),r=(90+seeded(i*3+fr)*170)*u;bolt(boltPath(e.x,e.gy,e.x+Math.cos(a)*r,e.gy+Math.sin(a)*r*.24,40*u,fr*3+i*17),.4,u,flick)}
   glowAt(e.x,e.gy,300*u,90*u,'#3f8cff',flick);glowAt(e.x,e.y,110*u,150*u,'#8fd0ff',flick*.8)}
  sparkSpray(e.x,e.gy,u,t,{n:80,dir:-1.57,cone:2.8,v:1000,grav:1600,col:'#5aa8ff',core:'#ffffff',seed:13,floor:e.gy});g.restore();
  wave(e.x,e.gy,t/.6,340*u,u,.26,'#9fd0ff')},
 // a dragon made of living fire coils through the target
 kungfu(k,e,t){const u=e.u,d=e.d,head=-300+ease(clamp(k*1.05))*900,at=s=>[e.x+d*s*u,e.y+Math.sin(s*.017+1)*70*u-Math.max(0,s)*.22*u],fade=fadeOut(k,.7);
  g.save();for(let i=26;i>=0;i--){const [x,y]=at(head-90-i*24);puffAt(x,y+Math.sin(i*3+t*5)*10*u,(30+i*1.5)*u,'#2a1812',.3*fade*(i/26),i+t,i)}
  add();for(let i=74;i>=0;i--){const s=head-i*9,[x,y]=at(s),r=(46-i*.45)*u,age=i/90;glowAt(x,y,r*1.4,r*1.4,'#ff5a0a',.22*fade);flame(x+(seeded(i+(t*30|0))-.5)*12*u,y+(seeded(i+2+(t*30|0))-.5)*12*u,r,age,.6*fade,i);
   if(i%4==1){const l=(30+seeded(i)*34)*u*(1-i/90);streak([x-d*l*.8,y-r*.7-l],[x,y-r*.4],12*u*(1-i/90),'#ffb020',fade)}}
  const [hx,hy]=at(head+26),[px,py]=at(head),ang=Math.atan2(hy-py,(hx-px)*d),open=.3+Math.sin(t*9)*.14;g.translate(hx,hy);g.scale(d*u*1.2,u*1.2);g.rotate(ang);norm();g.globalAlpha=fade;
  const skin=g.createLinearGradient(0,-34,0,30);skin.addColorStop(0,'#fff0b0');skin.addColorStop(.35,'#ff9a14');skin.addColorStop(1,'#7a1404');g.fillStyle=skin;
  g.beginPath();g.moveTo(-42,-22);g.bezierCurveTo(-14,-40,8,-36,20,-24);g.bezierCurveTo(40,-24,66,-20,84,-8);g.lineTo(78,3);g.bezierCurveTo(52,-2,26,0,4,6);g.lineTo(-36,20);g.fill();
  g.save();g.rotate(open);g.beginPath();g.moveTo(-30,8);g.bezierCurveTo(6,8,40,12,70,10);g.bezierCurveTo(46,30,2,36,-34,24);g.fill();g.fillStyle='#fff8e8';for(let i=0;i<5;i++){g.beginPath();g.moveTo(20+i*10,9);g.lineTo(24+i*10,-3);g.lineTo(28+i*10,10);g.fill()}g.restore();
  g.fillStyle='#fff8e8';for(let i=0;i<5;i++){g.beginPath();g.moveTo(30+i*10,-3+i*.6);g.lineTo(34+i*10,10);g.lineTo(38+i*10,-2+i*.6);g.fill()}
  g.lineCap='round';for(const [w,c] of [[9,'#5a1c04'],[4,'#ffd880']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(-10,-30);g.quadraticCurveTo(-40,-66,-92,-66);g.moveTo(4,-30);g.quadraticCurveTo(-12,-72,-52,-92);g.stroke()}
  g.strokeStyle='#ffc850';g.lineWidth=2.5;g.beginPath();for(const s of [-1,1]){g.moveTo(80,-6);g.bezierCurveTo(116,-22*s,60,-44*s+10,-20+Math.sin(t*12+s)*14,-30*s+10)}g.stroke();
  add();glowAt(16,-18,17,17,'#fff2a0',fade);g.fillStyle='#fff';g.beginPath();g.ellipse(16,-18,6,3.2,.25,0,TAU);g.fill();glowAt(70,6,54,30,'#ff8a14',fade*.8);g.restore();
  add();sparkSpray(e.x,e.y,u,t-.2,{n:70,v:1100,col:'#ff8a1e',seed:31,floor:e.gy});norm();wave(e.x,e.y,(t-.2)/.6,300*u,u)},
 // crossed stick strikes: blurred arcs, splintered wood and clash sparks
 arnis(k,e,t){const u=e.u;g.save();
  for(let i=0;i<6;i++){const s=t-i*.085;if(s<=0)continue;const p=ease(clamp(s/.09)),an=(i%2?-1:1)*(.62+seeded(i)*.35)+(i%4>1?Math.PI:0),R=240*u,ox=e.x+(seeded(i+4)-.5)*60*u,oy=e.y+(seeded(i+8)-.5)*60*u,f=clamp(1-(s-.08)/.34);
   const c=Math.cos(an),sn=Math.sin(an),at=(q,b)=>{const l=(q*2-1)*R,bow=Math.sin(q*Math.PI)*(70*u+b);return[ox+c*l-sn*bow,oy+sn*l+c*bow]};
   add();for(const [w,col,al] of [[46,'#ff7a20',.14],[20,'#ffc060',.3],[7,'#ffe9c0',.75],[2,'#ffffff',1]]){g.fillStyle=col;g.globalAlpha=al*f;g.beginPath();for(let j=0;j<=14;j++)g.lineTo(...at(j/14*p,w*u/2));for(let j=14;j>=0;j--)g.lineTo(...at(j/14*p,-w*u/2*(j/14)));g.fill()}g.globalAlpha=1;
   // the rattan stick at the leading edge
   norm();if(s<.16){const [x1,y1]=at(p,0),[x0,y0]=at(Math.max(0,p-.2),0);g.lineCap='round';for(const [w,col] of [[11,'#4a2a08'],[7,'#c8913c'],[2,'#ffe2a8']]){g.strokeStyle=col;g.lineWidth=w*u;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()}}
   const h=s-.05;if(h>0){const [mx,my]=at(.5,0);add();glowAt(mx,my,90*u,90*u,'#ffb050',clamp(1-h*7));sparkSpray(mx,my,u,h,{n:22,v:900,life:.5,seed:i*40,floor:e.gy});norm();
    for(let j=0;j<6;j++){const l=.4+seeded(j+i*6)*.4;if(h>=l)continue;const a=seeded(j+i*9)*TAU,[P]=fly(mx,my,a,(150+seeded(j+i)*420)*u,1300*u,h,0,1.5);g.save();g.translate(P[0],Math.min(P[1],e.gy));g.rotate(a+h*(seeded(j)-.5)*26);g.fillStyle=j%2?'#c8913c':'#8a5a1c';g.beginPath();g.moveTo(-10*u,-2*u);g.lineTo(12*u,0);g.lineTo(-10*u,3*u);g.fill();g.restore()}}}
  g.restore()},
 // the floor erupts: glowing fissures, thrown boulders and a dust column
 wrestler(k,e,t){const u=e.u,fade=fadeOut(k,.6);g.save();
  smokeColumn(e.x,e.gy-20*u,u,t,26,SOIL[stage][0],270,200,1);
  add();glowAt(e.x,e.gy,320*u,85*u,'#ff5a14',fade*.9);g.lineCap='round';
  for(let i=0;i<9;i++){const a=i/9*TAU+seeded(i),r=(130+seeded(i+1)*150)*u*ease(clamp(t*5)),P=boltPath(e.x,e.gy,e.x+Math.cos(a)*r,e.gy+Math.sin(a)*r*.26,34*u,i*19+3);for(const [w,c,al] of [[12,'#ff3c00',.3],[5,'#ff9020',.8],[1.6,'#fff0b0',1]]){g.strokeStyle=c;g.lineWidth=w*u;g.globalAlpha=al*fade;g.beginPath();for(const p of P)g.lineTo(...p);g.stroke()}}g.globalAlpha=1;
  for(let i=0;i<46;i++){const s=t-seeded(i)*.18;if(s<=0||s>.7)continue;const q=s/.7;flame(e.x+(seeded(i+1)-.5)*180*u*(.5+q),e.gy-ease(q)*(70+seeded(i+2)*240)*u,(48-q*22)*u,q,(1-q)*.75,i)}
  norm();debris(e.x,e.gy-10*u,e.gy,u,t,26,980,17);
  add();sparkSpray(e.x,e.gy,u,t,{n:70,dir:-1.57,cone:1.7,v:1150,grav:1400,col:'#ff7a18',seed:8,floor:e.gy});g.restore();
  dustRing(e.x,e.gy,u,t-.05,300,26);wave(e.x,e.gy,t/.65,360*u,u,.26,'#ffd0a0')},
 // a colossal palm comes down and flattens the air around it
 sumo(k,e,t){const u=e.u,drop=clamp(t/.13),y=e.y-40*u-(1-drop*drop)*440,fade=clamp(1-(t-.3)/.5),S=u*2.3;
  g.save();if(fade>0){g.translate(e.x,y);g.scale(S,S);add();
   const palm=a=>{const cap=(x,yy,w,h,r)=>{g.save();g.translate(x,yy);g.rotate(r);const gr=g.createLinearGradient(0,-h/2,0,h/2);gr.addColorStop(0,'rgba(255,170,60,.02)');gr.addColorStop(1,'rgba(255,214,140,.3)');g.fillStyle=gr;g.globalAlpha=a;g.beginPath();g.roundRect(-w/2,-h/2,w,h,w/2);g.fill();g.strokeStyle='rgba(255,240,210,.55)';g.lineWidth=1.4;g.stroke();g.restore()};cap(-33,-40,19,62,-.22);cap(-11,-52,20,72,-.06);cap(12,-50,20,70,.08);cap(34,-38,18,58,.24);cap(-48,8,20,52,-1);cap(0,6,84,76,0)};
   glowAt(0,0,90,90,'#ffb850',fade*.35);if(drop<1)for(let i=3;i>0;i--){g.save();g.translate(0,-i*36);palm(.2);g.restore()}palm(fade)}g.restore();
  const s=t-.13;if(s>0){g.save();add();glowAt(e.x,e.gy,380*u,100*u,'#ffd890',clamp(1-s*2.4));g.restore();
   smokeColumn(e.x,e.gy-10,u,s,14,SOIL[stage][0],170,260,21);debris(e.x,e.gy-8*u,e.gy,u,s,20,720,41);dustRing(e.x,e.gy,u,s,420,34);
   for(let i=0;i<3;i++)wave(e.x,e.gy,(s-i*.09)/.7,(420-i*60)*u,u,.26,'#ffe9c0');wave(e.x,e.y,s/.45,300*u,u)}},
 // one clean cut: the whole picture slips along the blade line, petals and smoke follow
 ninja(k,e,t){const u=e.u,an=-.55*e.d,c=Math.cos(an),s=Math.sin(an),L=460*u,slip=t<.1?0:Math.sin(clamp((t-.1)/.75)*Math.PI)*26*u,T=g.getTransform();
  if(0){const snap=BLOOM_SNAP(),d=T.a*slip;for(const side of [-1,1]){g.save();g.beginPath();g.moveTo(e.x-c*L,e.y-s*L);g.lineTo(e.x+c*L,e.y+s*L);g.lineTo(e.x+c*L-s*L*side,e.y+s*L+c*L*side);g.lineTo(e.x-c*L-s*L*side,e.y-s*L+c*L*side);g.clip();g.setTransform(1,0,0,1,c*d*side,s*d*side);g.drawImage(snap,0,0);g.restore()}}
  const fade=fadeOut(k,.6);g.save();g.globalAlpha=.55*fade*clamp(t*12);g.fillStyle='#08000c';g.fillRect(-2*W,-2*H,5*W,5*H);g.globalAlpha=1;
  add();glowAt(e.x,e.y,240*u,240*u,'#d4103a',fade*.55);const p=ease(clamp(t/.07)),len=L*p,th=(2+22*Math.exp(-t*9))*u,line=(w,col,a)=>{g.globalAlpha=clamp(a);g.fillStyle=col;g.beginPath();g.moveTo(e.x-c*len,e.y-s*len);g.lineTo(e.x-s*w,e.y+c*w);g.lineTo(e.x+c*len,e.y+s*len);g.lineTo(e.x+s*w,e.y-c*w);g.fill();g.globalAlpha=1};
  line(th*4,'#ff1a4a',.3*fade);line(th*1.8,'#ff8aa4',.6*fade);line(th*.7,'#ffffff',fade);
  sparkSpray(e.x,e.y,u,t-.08,{n:36,dir:an,cone:.5,v:1700,grav:500,col:'#ff5a78',seed:3});sparkSpray(e.x,e.y,u,t-.08,{n:36,dir:an+Math.PI,cone:.5,v:1700,grav:500,col:'#ff5a78',seed:53});norm();
  for(let i=0;i<20;i++){const q=(t-.08)/1.2;if(q<=0)break;const dd=(seeded(i)-.5)*520*u;puffAt(e.x+c*dd-s*(seeded(i+1)-.5)*90*u*q,e.y+s*dd+c*(seeded(i+1)-.5)*90*u*q-q*50*u,(22+seeded(i+2)*40)*u*(.6+q),'#3a1a2a',.5*(1-q),i,i)}
  for(let i=0;i<60;i++){const x=e.x+(seeded(i+5)-.5)*620*u+Math.sin(t*3+i)*24+t*40,y=((seeded(i)*H+t*(60+seeded(i+1)*110))%H),flip=Math.cos(t*(4+seeded(i+2)*5)+i);g.save();g.translate(x,y);g.rotate(t*2+i);g.scale(1,flip);g.globalAlpha=fade*clamp(t*5);g.fillStyle=flip>0?'#ffb3c4':'#c8506e';g.beginPath();g.moveTo(-8*u,0);g.quadraticCurveTo(0,-8*u,8*u,-2*u);g.lineTo(6*u,0);g.lineTo(8*u,2*u);g.quadraticCurveTo(0,8*u,-8*u,0);g.fill();g.restore()}
  g.restore()},
 // a burning meteor slams in and detonates
 kickbox(k,e,t){const u=e.u,T0=.16,q=clamp(t/T0),sx=e.x-e.d*360*u,sy=e.y-360*u,x=sx+(e.x-sx)*q,y=sy+(e.y-sy)*q,s=t-T0;g.save();
  for(let i=30;i>=0;i--){const p=q-i*.028;if(p<0)continue;const px=sx+(e.x-sx)*p,py=sy+(e.y-sy)*p,old=Math.max(0,s)+i*.012;puffAt(px+(seeded(i)-.5)*30*u,py-old*50*u,(20+i*1.6+old*60)*u,'#2e2428',.55*clamp(1.2-old*1.5),i+t,i)}
  if(s<0){add();for(let i=24;i>=0;i--){const p=Math.max(0,q-i*.022),px=sx+(e.x-sx)*p,py=sy+(e.y-sy)*p;flame(px+(seeded(i+(t*40|0))-.5)*16*u,py+(seeded(i+9+(t*40|0))-.5)*16*u,(46-i*1.3)*u,i/26,.8,i)}glowAt(x,y,80*u,80*u,'#ffd070',1);norm();g.translate(x,y);g.rotate(t*14);g.drawImage(sprites().stone[3].c,-44*u,-44*u,88*u,88*u)}
  else{smokeColumn(e.x,e.y,u,s,22,'#2a2126',150,220,61);add();glowAt(e.x,e.y,330*u,330*u,'#ff7a14',clamp(1-s*1.7));glowAt(e.x,e.y,150*u,150*u,'#fff0c0',clamp(1-s*5));
   for(let i=0;i<56;i++){const l=.45+seeded(i)*.4;if(s>=l)continue;const a=seeded(i+1)*TAU,d=(1-Math.exp(-5*s))*(30+seeded(i+2)*170)*u;flame(e.x+Math.cos(a)*d,e.y+Math.sin(a)*d*.8-s*90*u,(38+s*55)*u*(.5+seeded(i+3)*.7),s/l,(1-s/l)*.85,i)}
   sparkSpray(e.x,e.y,u,s,{n:110,v:1400,grav:1200,life:1.1,col:'#ff8a1e',seed:71,floor:e.gy});norm();debris(e.x,e.y,e.gy,u,s,18,850,23)}
  g.restore();if(s>0){dustRing(e.x,e.gy,u,s,320,24);wave(e.x,e.y,s/.55,360*u,u);wave(e.x,e.gy,s/.7,420*u,u,.26,'#ffd0a0')}},
 // chain punches, then the air itself fractures like glass
 wingchun(k,e,t){const u=e.u,d=e.d;g.save();
  for(let i=0;i<9;i++){const s=t-i*.035;if(s<=0||s>.3)continue;const x=e.x+(seeded(i)-.5)*90*u,y=e.y+(seeded(i+1)-.5)*110*u;wave(x,y,s/.3,110*u,u*.7);add();glowAt(x,y,60*u,60*u,'#bfefff',clamp(1-s*9));
   for(let j=5;j>=0;j--)puffAt(x-d*(30+j*22)*u,y,(20-j*2)*u,'#dff4ff',.3*clamp(1-s*6)*(1-j/6),j,j,.5);sparkSpray(x,y,u,s,{n:10,dir:d>0?0:Math.PI,cone:1.6,v:700,life:.3,col:'#8fdcff',core:'#ffffff',seed:i*20});norm()}
  const s=t-.33;if(s>0){const grow=ease(clamp(s/.09)),a=fadeOut(k,.6),rays=[];for(let i=0;i<13;i++){const an=i/13*TAU+(seeded(i)-.5)*.34,r=(190+seeded(i+1)*230)*u*grow;rays.push(boltPath(e.x,e.y,e.x+Math.cos(an)*r,e.y+Math.sin(an)*r,26*u,i*23+5))}
   const rings=[.22,.45,.72].map((f,j)=>rays.map((p,i)=>p[Math.round((p.length-1)*f*(.55+seeded(i+j*13)*.8))]));
   for(let i=0;i<13;i+=1){const A=rings[0][i],B=rings[1][i],C=rings[1][(i+1)%13],D=rings[0][(i+1)%13];g.globalAlpha=a*(seeded(i+40)>.6?.24:0);g.fillStyle='#dff6ff';g.beginPath();g.moveTo(...A);g.lineTo(...B);g.lineTo(...C);g.lineTo(...D);g.fill()}
   g.lineJoin='bevel';for(const [w,col,al,off] of [[3.4,'#06131f',.75,2.5],[1.8,'#aee8ff',.9,0],[.7,'#ffffff',1,-1]]){g.strokeStyle=col;g.lineWidth=w*u;g.globalAlpha=a*al;g.beginPath();for(const p of rays)p.forEach((v,i)=>g[i?'lineTo':'moveTo'](v[0]+off,v[1]+off));for(const r of rings){for(let i=0;i<13;i++){if(seeded(i*5+r[0][0]*.37+r[0][1])<.5)continue;g.moveTo(r[i][0]+off,r[i][1]+off);g.lineTo(r[(i+1)%13][0]+off,r[(i+1)%13][1]+off)}}g.stroke()}g.globalAlpha=1;
   for(let i=0;i<40;i++){const l=.5+seeded(i)*.4;if(s>=l)continue;const an=seeded(i+90)*TAU,[P]=fly(e.x,e.y,an,(120+seeded(i+91)*600)*u,900*u,s,0,2),sz=(4+seeded(i+92)*13)*u;g.save();g.translate(...P);g.rotate(s*(seeded(i)-.5)*20);g.globalAlpha=(1-s/l)*(.35+.65*Math.abs(Math.sin(s*18+i)));g.fillStyle='#d8f4ff';g.beginPath();g.moveTo(-sz,-sz*.3);g.lineTo(sz*.8,-sz*.6);g.lineTo(0,sz);g.fill();g.restore()}
   wave(e.x,e.y,s/.55,380*u,u)}
  g.restore()},
 // pyro jets, a mat-shaking slam and foil confetti that flutters down
 lucha(k,e,t){const u=e.u,fade=fadeOut(k,.7),C=['#ffd400','#e03a3a','#2a7fff','#3ddc84','#ff5fd2','#f4f4ff'];g.save();
  for(const dx of [-260,-130,130,260]){const x=e.x+dx*u;smokeColumn(x,e.gy-60*u,u,t-.3,5,'#5a4a58',120,50,dx);add();glowAt(x,e.gy,80*u,32*u,'#ffa030',fade);
   for(let i=0;i<22;i++){const age=(t*2.6+seeded(i+dx))%1;if(t<age/2.6||t>1)continue;flame(x+(seeded(i+1+dx)-.5)*30*u*age,e.gy-age*(230+Math.abs(dx)*.3)*u,(30-age*12)*u,age,(1-age)*.85,i)}
   sparkSpray(x,e.gy,u,t,{n:26,dir:-1.57,cone:.45,v:1150,grav:1300,seed:dx+400,floor:e.gy});norm()}
  for(let i=0;i<120;i++){const a=seeded(i)*TAU,[P]=fly(e.x,e.y-20*u,a,(150+seeded(i+1)*1000)*u,0,t,0,3.2),x=P[0]+Math.sin(t*5+i)*16*u*clamp(t),y=P[1]+t*t*(90+seeded(i+2)*90)*u,flip=Math.sin(t*(9+seeded(i+3)*9)+i),w=(8+seeded(i+4)*7)*u;if(y>e.gy+14)continue;
   g.save();g.translate(x,y);g.rotate(i+t*(seeded(i+5)-.5)*8);g.globalAlpha=fade;g.fillStyle=C[i%6];g.fillRect(-w/2,-w*.3*flip,w,w*.6*flip);if(Math.abs(flip)>.9){g.fillStyle='#fff';g.fillRect(-w/2,-w*.15,w,w*.3)}g.restore()}
  g.restore();dustRing(e.x,e.gy,u,t,330,26);for(let i=0;i<2;i++)wave(e.x,e.gy,(t-i*.12)/.7,380*u,u,.26,'#fff0b0')}};
// ---------- energy projectiles: gathered in the hands, thrown across the stage, then they land ----------
// movesets.js starts a projectile with projBeat(); it is drawn every frame by drawProj() just before the finisher impact.
// beat flags: pc = charging beat, proj = release beat (b.d is the flight time, b.hold = extra time the projectile stays on the target)
let PROJ=null;
const PAL={qigong:['#1f6bff','#6fc8ff','#eaffff'],solar:['#ff9a14','#ffd870','#fffbe8'],storm:['#6a58ff','#b9a8ff','#ffffff'],ember:['#a01a04','#ff7a14','#ffe9a0'],void:['#7a30ff','#c9a0ff','#ffffff']};
// live position of a hand ('h1', 'h2' or 'mid' between both) and of the opponent's chest, in screen space
const pHand=(f,j)=>{const S=f.scr,X=f.X;if(!S||!X)return[W/2,H*.6];const p=k=>[S.x+S.dir*X[k+'x']*S.sc,S.gy+(X[k+'y']-f.y)*S.sc];if(j!='mid')return p(j);const a=p('h1'),b=p('h2');return[(a[0]+b[0])/2,(a[1]+b[1])/2]};
const pTarget=(o,f)=>{if(!o||!o.scr){const S=f.scr;return[S.x+S.dir*480,S.gy-90*S.sc]}return[o.scr.x-f.scr.dir*14*o.scr.sc,o.scr.gy-(80+o.y)*o.scr.sc]};
function pGeo(P,hand){const f=P.f,H0=pHand(f,hand),T0=pTarget(P.o,f),dx=T0[0]-H0[0],dy=T0[1]-H0[1];return{H:H0,T:T0,L:Math.hypot(dx,dy)||1,a:Math.atan2(dy,dx),u:f.scr.sc}}
// a glowing strip on the floor between the two fighters
function floorLight(P,col,a){const f=P.f,o=P.o;if(!o||!o.scr||a<=.01)return;const x0=f.scr.x,x1=o.scr.x,y=(f.scr.gy+o.scr.gy)/2,u=f.scr.sc;g.save();add();g.globalAlpha=clamp(a);g.drawImage(glow(col),Math.min(x0,x1),y-26*u,Math.max(8,Math.abs(x1-x0)),52*u);g.restore()}
const strokePath=(B,m)=>{g.beginPath();for(let i=0;i<(m||B.length);i++)g[i?'lineTo':'moveTo'](B[i][0],B[i][1]);g.stroke()};

// called from ultStep on every frame of a charging or releasing beat
function projBeat(U,b,u){const f=U.f,o=f.opp;
 if(b.pc){if(!PROJ||PROJ.U!==U||PROJ.i!==U.i)PROJ={U,i:U.i,style:f.style,f,o,t:0,mode:'charge',cu:0,life:1e9};PROJ.cu=u}
 if(b.proj&&(!PROJ||PROJ.U!==U||PROJ.fire!==U.i)){const P=PROJ&&PROJ.U===U?PROJ:(PROJ={U,style:f.style,f,o});
  Object.assign(P,{i:U.i,fire:U.i,mode:'fire',t:0,travel:b.d,hold:b.hold||0,cu:1});P.life=b.d+(b.hold||0)+({qigong:1000,solar:900,storm:600,ember:700,void:150}[f.style]||800);projFire(P)}}
// the moment of release: dust kicked back, camera punch, a low thump
function projFire(P){const f=P.f,d=P.U.dir;
 for(const side of [-1,1])cloud(f.p.x-d*24,f.p.z+side*14,{r:rnd(18,28),life:900,vx:-d*rnd(100,260),vz:side*rnd(40,120),vh:rnd(20,60)});
 rock(f.p.x-d*20,f.p.z,{r:rnd(2.5,5),h:4,vx:-d*rnd(60,180),vz:rnd(-90,90),vh:rnd(150,300),life:1800});
 shake=Math.max(shake,28);punch=Math.max(punch,.05);sfx('heavyhit',.7,.55)||beep(110,.4,'sawtooth')}
function drawProj(real){const P=PROJ;if(!P)return;
 if(P.U!==ULT){if(P.mode=='charge'){PROJ=null;return}if(freeze<=0&&!IMP)P.t+=real}
 if(!P.f.scr||!PFX[P.style]){PROJ=null;return}
 g.save();try{PFX[P.style](P)}finally{g.restore()}
 if(PROJ&&P.t>P.life)PROJ=null}

// ================= QIGONG: a real energy beam =================
function qiCharge(P){const c=PAL.qigong,f=P.f,S=f.scr,u=S.sc,cu=P.cu,t=P.t/1000,fl=P.t/60|0,[x,y]=pHand(f,'mid'),r=(8+Math.pow(cu,1.35)*54)*u;
 shake=Math.max(shake,1.5+cu*5);g.save();add();
 // light pooling at the feet, rings spreading out across the floor
 glowAt(S.x,S.gy,(70+170*cu)*u,(16+34*cu)*u,c[0],.7*cu+.1);
 for(let i=0;i<3;i++){const q=(t*.8+i/3)%1;g.strokeStyle=c[1];g.globalAlpha=(1-q)*.5*cu;g.lineWidth=2.5*u;g.beginPath();g.ellipse(S.x,S.gy,ease(q)*230*u,ease(q)*230*u*.24,0,0,TAU);g.stroke()}
 g.globalAlpha=1;
 // energy drawn in from all around
 for(let i=0;i<(HQ?40:26);i++){const ph=(t*1.1+seeded(i))%1,ph2=Math.max(0,ph-.07),sp=i%2?1:-1,R0=(40+seeded(i+1)*250)*u,an0=seeded(i+2)*TAU,
   R=R0*Math.pow(1-ph,1.4)+r*.6,an=an0+ph*2.4*sp,R2=R0*Math.pow(1-ph2,1.4)+r*.6,an2=an0+ph2*2.4*sp;
  streak([x+Math.cos(an)*R,y+Math.sin(an)*R*.78],[x+Math.cos(an2)*R2,y+Math.sin(an2)*R2*.78],(1.4+seeded(i+3)*2.2)*u,i%3?c[1]:c[2],Math.min(1,ph*4)*(.3+cu*.7))}
 // the sphere: layered plasma, hot core, spinning rings
 glowAt(x,y,r*3.4,r*3.4,c[0],.55);glowAt(x,y,r*2.1,r*2.1,c[1],.8);
 for(let i=0;i<5;i++){const a=t*(3+i*.7)*(i%2?1:-1)+i*1.3;puffAt(x+Math.cos(a)*r*.38,y+Math.sin(a)*r*.3,r*(.75+seeded(i)*.3),i%2?c[0]:c[1],.45,a*.7,i)}
 glowAt(x,y,r*.8,r*.8,'#ffffff',.7);
 g.strokeStyle=c[2];g.lineWidth=2.2*u;g.globalAlpha=.7;g.beginPath();g.ellipse(x,y,r*1.35,r*.42,t*3,0,TAU);g.stroke();g.beginPath();g.ellipse(x,y,r*1.25,r*.38,-t*2.2+1,0,TAU);g.stroke();g.globalAlpha=1;
 if(cu>.2){g.lineJoin='round';for(let i=0;i<5;i++){const an=seeded(i+fl*7)*TAU,Ls=r*(1.5+seeded(i+fl)*1.6),Bt=boltPath(x,y,x+Math.cos(an)*Ls,y+Math.sin(an)*Ls*.8,14*u,fl*11+i);
  for(const [w,col,al] of [[6,c[0],.35],[2,c[2],.95]]){g.strokeStyle=col;g.globalAlpha=al;g.lineWidth=w*u;strokePath(Bt)}}g.globalAlpha=1}
 g.restore()}
function qiBeam(P){const c=PAL.qigong,{H:H0,L,a,u}=pGeo(P,'mid'),t=P.t,Tt=P.travel,cut=Tt+520,grow=clamp(t/90),wm=t<cut?1:Math.pow(clamp(1-(t-cut)/420),.8),
  th=88*u*grow*wm*(1+.05*Math.sin(t*.07)),far=L+W*1.1,head=t<Tt?L*clamp(t/Tt):Math.min(far,L+(t-Tt)*4.2),tail=t<cut?0:Math.min(head,(t-cut)*4.6);
 if(t<cut)shake=Math.max(shake,12);
 g.save();floorLight(P,c[0],.5*wm*grow);g.translate(H0[0],H0[1]);g.rotate(a);add();
 const prof=x=>{const s=x/u,cap=th*.55;let p=.55+.45*clamp(s/130);const d=head-x;if(d<cap)p*=Math.sqrt(Math.max(0,1-Math.pow(1-d/cap,2)));if(tail>0){const e=x-tail;if(e<cap)p*=Math.sqrt(Math.max(0,1-Math.pow(1-e/cap,2)))}return p};
 if(head-tail>4&&th>2){const N=56,seg=i=>tail+(head-tail)*i/N;
  g.globalAlpha=.55*wm;g.drawImage(glow(c[0]),tail-th*.8,-th*1.7,head-tail+th*1.6,th*3.4);g.globalAlpha=1;
  for(const [k,col,al,ph] of [[1,c[0],.3,0],[.74,c[1],.5,1.7],[.5,c[1],.8,3.1],[.28,c[2],.95,4.3],[.12,'#ffffff',1,5.2]]){
   g.fillStyle=col;g.globalAlpha=al*wm;g.beginPath();
   for(let i=0;i<=N;i++){const x=seg(i),w=th*k*.5*prof(x)*(1+.07*Math.sin(x/u*.06-t*.05+ph)+.04*Math.sin(x/u*.17-t*.1+ph*2));i?g.lineTo(x,-w):g.moveTo(x,-w)}
   for(let i=N;i>=0;i--){const x=seg(i),w=th*k*.5*prof(x)*(1+.07*Math.sin(x/u*.06-t*.05+ph+2)+.04*Math.sin(x/u*.17-t*.1+ph*2+1));g.lineTo(x,w)}
   g.closePath();g.fill()}
  // twisting energy strands
  g.lineWidth=2.2*u;g.lineJoin='round';for(let s=0;s<3;s++){g.strokeStyle=s?c[2]:'#ffffff';g.globalAlpha=.75*wm;g.beginPath();for(let i=0;i<=N;i++){const x=seg(i),y=Math.sin(x/u*.05-t*.028+s*2.09)*th*.26*prof(x);i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
  // streaks of light racing down its length
  g.lineCap='round';for(let i=0;i<16;i++){const lane=(seeded(i)-.5)*th*.6*prof(tail+(head-tail)*.5),len=(70+seeded(i+9)*160)*u,x0=tail+((seeded(i+3)+t*.0024*(1+seeded(i)))%1)*(head-tail),xa=Math.max(tail,x0-len),xb=Math.min(head-th*.2,x0);
   if(xb<=xa)continue;g.strokeStyle=i%2?'#ffffff':c[2];g.globalAlpha=.55*wm;g.lineWidth=(1+seeded(i+5)*1.8)*u;g.beginPath();g.moveTo(xa,lane);g.lineTo(xb,lane);g.stroke()}
  g.globalAlpha=1;
  for(let i=0;i<(HQ?36:20);i++){const s=(seeded(i+40)+t*.0016*(1+seeded(i+41)*.8))%1,x=tail+(head-tail)*s,y=(seeded(i+42)-.5)*th*(.85+s*.5);puffAt(x,y,(14+seeded(i+43)*24)*u,c[1],.32*wm*(1-Math.min(1,Math.abs(y)/(th*.75))),i+t*.004,i)}
  g.strokeStyle=c[2];g.lineWidth=2*u;for(let i=0;i<8;i++){const s=(t*.0026+i/8)%1,x=tail+(head-tail)*s;if(x>head-th*.5)continue;g.globalAlpha=.5*wm*Math.sin(s*Math.PI);g.beginPath();g.ellipse(x,0,th*.09,th*.62*prof(x),0,0,TAU);g.stroke()}
  g.globalAlpha=1;glowAt(head-th*.1,0,th*1.25,th*1.25,c[1],wm*.8);glowAt(head-th*.1,0,th*.5,th*.5,'#ffffff',wm*.85);
  if(head<far-1)for(let i=0;i<3;i++){g.strokeStyle=c[2];g.globalAlpha=(.55-i*.15)*wm;g.lineWidth=(3-i)*u;g.beginPath();g.ellipse(head+(8+i*16)*u,0,th*(.18+i*.1),th*(.55+i*.2),0,-1.25,1.25);g.stroke()}
  g.globalAlpha=1}
 // flare at the palms
 const fl=grow*(t<cut?1:wm);glowAt(0,0,th*1.1,th*1.1,c[1],fl*.8);glowAt(0,0,th*.5,th*.5,'#ffffff',fl*.8);glowAt(0,0,th*.1,th*2.2,c[2],fl*.6);
 // the beam grinding into the target, throwing energy forward and back
 if(t>Tt&&wm>.02){const s=t/1000;glowAt(L,0,th*1.7,th*1.7,c[1],.6*wm*(.8+.2*Math.sin(t*.09)));glowAt(L,0,th*.7,th*.7,'#ffffff',.7*wm);
  for(let j=0;j<3;j++){const age=(s+j*.17)%.5;sparkSpray(L,0,u,age,{n:26,dir:0,cone:1.5,v:1250,grav:0,life:.5,col:c[1],core:'#ffffff',seed:j*31+3});sparkSpray(L,0,u,age,{n:14,dir:Math.PI,cone:1.8,v:800,grav:0,life:.4,col:c[2],core:'#ffffff',seed:j*17+9})}}
 g.restore()}

// ================= SOLAR: a sun gathered overhead, then thrown like a spear =================
function sunCharge(P){const c=PAL.solar,f=P.f,S=f.scr,u=S.sc,cu=P.cu,t=P.t/1000,hp=pHand(f,'mid'),r=(10+Math.pow(cu,1.3)*60)*u,x=hp[0],y=hp[1]-r*.75;
 shake=Math.max(shake,1+cu*4);g.save();add();
 g.globalAlpha=.42*cu;g.drawImage(glow(c[1]),x-r*.55,y-600*u,r*1.1,600*u);g.globalAlpha=1;
 glowAt(S.x,S.gy,(80+150*cu)*u,(18+30*cu)*u,c[0],.7*cu+.1);
 g.save();g.translate(x,y);g.rotate(t*.55);
 for(let i=0;i<16;i++){const a=i/16*TAU,l=r*(1.6+.9*seeded(i)+.25*Math.sin(t*7+i*2)),w=.07;g.globalAlpha=(.3+.3*seeded(i+5))*cu*(i%2?.7:1);g.fillStyle=i%2?c[1]:c[2];
  g.beginPath();g.moveTo(Math.cos(a-w)*r*.9,Math.sin(a-w)*r*.9);g.lineTo(Math.cos(a)*l,Math.sin(a)*l);g.lineTo(Math.cos(a+w)*r*.9,Math.sin(a+w)*r*.9);g.fill()}
 g.restore();g.globalAlpha=1;
 glowAt(x,y,r*3.2,r*3.2,c[0],.6);glowAt(x,y,r*1.9,r*1.9,c[1],.85);
 for(let i=0;i<6;i++){const a=t*(1.2+i*.3)*(i%2?-1:1)+i;puffAt(x+Math.cos(a)*r*.4,y+Math.sin(a)*r*.4,r*(.7+seeded(i)*.35),i%2?c[0]:c[1],.7,a,i)}
 glowAt(x,y,r*1.15,r*1.15,'#ffffff',1);
 g.strokeStyle=c[1];g.lineWidth=3*u;for(let i=0;i<3;i++){const a0=t*1.3+i*2.1;g.globalAlpha=.7;g.beginPath();g.arc(x,y,r*(1.05+.1*Math.sin(t*5+i)),a0,a0+.7);g.stroke()}
 g.globalAlpha=1;
 for(let i=0;i<18;i++){const ph=(t*.7+seeded(i))%1,px=x+(seeded(i+1)-.5)*r*3*(.4+ph),py=y+r*.4-ph*170*u;streak([px,py],[px,py+16*u],(1.5+seeded(i+2)*2)*u,c[2],Math.sin(ph*Math.PI)*cu)}
 g.restore()}
function sunSpear(P){const c=PAL.solar,{H:H0,L,a,u}=pGeo(P,'h2'),t=P.t,Tt=P.travel,p=clamp(t/Tt),pos=L*Math.pow(p,1.5),A=t<Tt?1:clamp(1-(t-Tt)/450),tl=Math.min(pos+40*u,520*u);
 if(A<=.01)return;
 g.save();floorLight(P,c[0],.4*A);g.translate(H0[0],H0[1]);g.rotate(a);add();
 // light left hanging along the path it flew
 if(pos>4){g.globalAlpha=.4*A;g.drawImage(glow(c[0]),0,-26*u,pos,52*u);const gr=g.createLinearGradient(0,0,pos,0);gr.addColorStop(0,'rgba(255,216,112,0)');gr.addColorStop(1,'rgba(255,230,160,.9)');g.globalAlpha=A;g.fillStyle=gr;g.fillRect(0,-3*u,pos,6*u)}
 // the spear: a tapering needle of white-gold with a bright head
 const Wd=30*u;g.globalAlpha=1;
 for(const [k,col,al] of [[2.1,c[0],.3],[1.2,c[1],.7],[.6,c[2],.95],[.22,'#ffffff',1]]){g.fillStyle=col;g.globalAlpha=al*A;g.beginPath();g.moveTo(pos+26*u,0);g.lineTo(pos-6*u,-Wd*k*.5);g.lineTo(pos-tl,0);g.lineTo(pos-6*u,Wd*k*.5);g.closePath();g.fill()}
 g.globalAlpha=1;glowAt(pos,0,78*u,78*u,c[1],A);glowAt(pos,0,34*u,34*u,'#ffffff',A);glowAt(pos,0,6*u,120*u,c[2],.85*A);glowAt(pos,0,170*u,6*u,c[2],.7*A);
 for(let i=0;i<3;i++){g.strokeStyle=c[2];g.globalAlpha=(.6-i*.15)*A;g.lineWidth=(3-i)*u;g.beginPath();g.ellipse(pos+(30+i*14)*u,0,14*u+i*7*u,30*u+i*12*u,0,-1.2,1.2);g.stroke()}
 g.globalAlpha=1;if(t<Tt)sparkSpray(pos,0,u,(t/1000)%.3,{n:30,dir:Math.PI,cone:1,v:900,grav:0,life:.3,col:c[1],core:'#ffffff',seed:7});
 if(t<120){glowAt(0,0,60*u,60*u,c[1],1-t/120);glowAt(0,0,26*u,26*u,'#ffffff',1-t/120)}
 g.restore()}

// ================= STORM: static gathers in the raised hand, a leader crosses the stage, then the stroke connects =================
function stormCharge(P){const c=PAL.storm,f=P.f,S=f.scr,u=S.sc,cu=P.cu,t=P.t/1000,hp=pHand(f,'h2'),r=(5+Math.pow(cu,1.2)*30)*u,x=hp[0],y=hp[1]-18*u,fl=P.t/48|0;
 shake=Math.max(shake,1+cu*5);g.save();add();g.lineJoin='round';g.lineCap='round';
 if(seeded(fl*3+1)<.18+cu*.5){const sx=x+(seeded(fl)-.5)*180*u,Bt=boltPath(sx,y-600*u,x,y,80*u,fl*17);
  for(const [w,col,al] of [[18,c[0],.3],[7,c[1],.7],[2.4,'#ffffff',1]]){g.strokeStyle=col;g.globalAlpha=al;g.lineWidth=w*u;strokePath(Bt)}
  }
 g.globalAlpha=1;
 for(let i=0;i<5;i++){const an=seeded(i+fl)*TAU,len=(60+seeded(i+9)*170)*u*cu,Bt=boltPath(S.x,S.gy-4*u,S.x+Math.cos(an)*len,S.gy-4*u+Math.sin(an)*len*.24,14*u,i*5+fl);
  g.strokeStyle=i%2?c[1]:'#ffffff';g.globalAlpha=.8;g.lineWidth=2*u;strokePath(Bt)}
 g.globalAlpha=1;glowAt(x,y,r*3.4,r*3.4,c[0],.6);glowAt(x,y,r*1.9,r*1.9,c[1],.9);glowAt(x,y,r*.9,r*.9,'#ffffff',1);
 for(let i=0;i<7;i++){const an=seeded(i+fl*5)*TAU,Ls=r*(1.4+seeded(i+fl)*2.2),Bt=boltPath(x,y,x+Math.cos(an)*Ls,y+Math.sin(an)*Ls,12*u,fl*13+i);
  for(const [w,col,al] of [[5,c[0],.4],[1.8,'#ffffff',1]]){g.strokeStyle=col;g.globalAlpha=al;g.lineWidth=w*u;strokePath(Bt)}}
 g.globalAlpha=1;for(let i=0;i<14;i++){const a=t*(4+seeded(i)*3)+i,rr=r*(1.2+seeded(i+2)),px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr*.8;streak([px,py],[px-Math.cos(a-.4)*14*u*0,py+8*u],2*u,c[2],.8)}
 g.restore()}
function stormFire(P){const c=PAL.storm,{H:H0,T:T0,u}=pGeo(P,'h2'),t=P.t,Tt=P.travel,fl=t/42|0,p=clamp(t/Tt),A=t<Tt?1:clamp(1-(t-Tt-160)/260);
 if(A<=.01)return;
 g.save();add();g.lineJoin='round';g.lineCap='round';
 const rg=Math.min(110*u,Math.hypot(T0[0]-H0[0],T0[1]-H0[1])*.28),path=n=>boltPath(H0[0],H0[1],T0[0],T0[1],rg,n),base=path(901),live=path(901+(fl%5)*7),
  draw=(Bt,upto,ws,al)=>{const m=Math.max(2,Math.floor((Bt.length-1)*upto)+1);for(const [w,col,a0] of ws){g.strokeStyle=col;g.globalAlpha=a0*al;g.lineWidth=w*u;strokePath(Bt,m)}return Bt[m-1]};
 if(t<Tt){const tip=draw(live,p,[[10,c[0],.35],[3.4,c[1],.9],[1.2,'#ffffff',1]],1);glowAt(tip[0],tip[1],40*u,40*u,c[1],.9);
  for(let i=1;i<4;i++){const k=Math.floor(live.length*p*i/4),q=live[Math.min(live.length-1,k)],d=i%2?-1:1,br=boltPath(q[0],q[1],q[0]+(H0[0]<T0[0]?1:-1)*60*u,q[1]+d*70*u,24*u,fl*5+i);g.strokeStyle=c[1];g.globalAlpha=.8;g.lineWidth=1.8*u;strokePath(br)}}
 else{const f2=seeded(fl)>.2?1:.45;
  draw(base,1,[[30,c[0],.3],[12,c[1],.7],[5,c[2],.95],[2,'#ffffff',1]],A*f2);draw(live,1,[[10,c[1],.5],[2,'#ffffff',.9]],A*f2);
  for(let i=6;i<base.length-6;i+=7){if(seeded(i+fl)<.5)continue;const q=base[i],d=seeded(i)<.5?-1:1,br=boltPath(q[0],q[1],q[0]+d*(20+seeded(i+1)*50)*u,q[1]+d*(60+seeded(i+2)*90)*u,22*u,i+fl);g.strokeStyle=c[1];g.globalAlpha=.7*A;g.lineWidth=2*u;strokePath(br)}
  if(t-Tt<120){g.globalAlpha=.25*(1-(t-Tt)/120)*A;g.fillStyle='#e4deff';g.fillRect(0,0,W,H)}}
 g.globalAlpha=1;glowAt(H0[0],H0[1],60*u,60*u,c[1],A);glowAt(H0[0],H0[1],26*u,26*u,'#ffffff',A);glowAt(T0[0],T0[1],(t<Tt?30+60*p:110)*u,(t<Tt?30+60*p:110)*u,c[1],A*(t<Tt?p:1));
 g.restore()}

// ================= EMBER: fire gathered in the hand, then a phoenix of flame flies across =================
function emberCharge(P){const c=PAL.ember,f=P.f,S=f.scr,u=S.sc,cu=P.cu,t=P.t/1000,hp=pHand(f,'h2'),r=(10+Math.pow(cu,1.2)*48)*u,x=hp[0],y=hp[1];
 shake=Math.max(shake,1+cu*4);g.save();add();
 glowAt(S.x,S.gy,(70+130*cu)*u,(16+26*cu)*u,'#ff7a14',.6*cu+.1);glowAt(x,y,r*3,r*3,'#ff5a10',.5);
 for(let i=0;i<(HQ?34:20);i++){const age=(t*1.5+seeded(i))%1,a=seeded(i+1)*TAU+t*(3+seeded(i+2)*3),rr=r*(.2+seeded(i+3)*.55);
  flame(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.9-age*r*.9,r*(.55+seeded(i+4)*.45)*(1-age*.4),age,.85*Math.min(1,(1-age)*2.2),i)}
 glowAt(x,y,r*1.2,r*1.2,'#fff0c0',.9*cu+.1);
 for(let i=0;i<16;i++){const ph=(t*.8+seeded(i))%1,px=x+(seeded(i+1)-.5)*r*2.4,py=y-ph*150*u;streak([px,py],[px,py+14*u],(1.4+seeded(i+2)*2)*u,'#ffd070',Math.sin(ph*Math.PI)*cu)}
 g.restore()}
function emberFire(P){const c=PAL.ember,{H:H0,L,a,u}=pGeo(P,'h2'),t=P.t,Tt=P.travel,p=clamp(t/Tt),pos=L*Math.pow(p,1.25),A=t<Tt?1:clamp(1-(t-Tt)/260);
 if(A<=.01)return;
 const ca=Math.cos(a),sa=Math.sin(a),hx=H0[0]+ca*pos,hy=H0[1]+sa*pos,nx=-sa,ny=ca;
 g.save();floorLight(P,'#ff7a14',.5*A);add();
 for(let i=0;i<(HQ?60:36);i++){const s=i/60,d=s*Math.min(pos+30*u,420*u),wob=Math.sin(t*.02+i*.9)*14*u*s;flame(hx-ca*d+nx*wob,hy-sa*d+ny*wob-s*20*u,(48-s*18)*u,.04+s*.5,(1-s*.7)*.95*A,i)}
 const flap=.75+.25*Math.sin(t*.03);
 for(const side of [-1,1])for(let i=0;i<20;i++){const s=i/20,back=s*230*u*Math.min(1,pos/(120*u)),out=side*70*u*Math.sin(s*Math.PI*.9)*flap*Math.min(1,pos/(80*u));
  flame(hx-ca*back+nx*out,hy-sa*back+ny*out,(28-s*12)*u,.03+s*.45,.9*(1-s*.5)*A,i+side*30)}
 glowAt(hx,hy,100*u,100*u,'#ff5a10',A*.8);
 for(let i=0;i<14;i++){const an=seeded(i)*TAU+t*.01,rr=seeded(i+1)*24*u;flame(hx+Math.cos(an)*rr,hy+Math.sin(an)*rr,(30+seeded(i+2)*16)*u,seeded(i+3)*.35,.95*A,i)}
 glowAt(hx,hy,34*u,34*u,'#fff0c0',A*.9);norm();
 for(let i=0;i<10;i++)puffAt(hx-ca*(90+i*34)*u,hy-sa*(90+i*34)*u-i*5*u,(22+i*3)*u,'#1a1418',.3*(1-i/10)*A,i,i);
 g.restore()}

// ================= VOID: a dark sphere that drags the stage into itself =================
function voidOrb(x,y,R,u,t,warpOn){const c=PAL.void;
 if(warpOn&&HQ)warp(x,y,R*1.9,R*.7,1.1);
 g.save();add();glowAt(x,y,R*3,R*3,c[0],.5);g.restore();
 const gr=g.createRadialGradient(x,y,0,x,y,R*1.5);gr.addColorStop(0,'rgba(2,0,6,1)');gr.addColorStop(.62,'rgba(8,0,18,.97)');gr.addColorStop(1,'rgba(90,30,170,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,R*1.5,0,TAU);g.fill();
 g.save();add();g.lineWidth=3*u;for(let i=0;i<4;i++){g.strokeStyle=i%2?c[0]:c[2];g.globalAlpha=.85*(1-i*.15);g.beginPath();g.ellipse(x,y,R*(1.15+i*.26),R*(.34+i*.08),-.4+t*(i%2?2.4:-2),0,TAU);g.stroke()}g.restore()}
function voidPull(x,y,R,u,t,q,seed,n){g.save();add();for(let i=0;i<n;i++){const ph=clamp(q*1.1+seeded(i+seed)*.3-.1),a0=seeded(i+seed+1)*TAU,r0=(160+seeded(i+seed+2)*240)*u,r=r0*(1-ph*ph)+R*.5,a=a0+ph*3.2,sz=(1.2+seeded(i+seed+3)*2.6)*u;
  g.globalAlpha=Math.min(1,ph*3)*(1-ph*.4)*.7;g.fillStyle=i%3?'#d9c2ff':'#ffffff';g.save();g.translate(x+Math.cos(a)*r,y+Math.sin(a)*r*.62);g.rotate(a*2+i);g.fillRect(-sz,-sz*.6,sz*2,sz*1.2);g.restore()}g.restore()}
function voidCharge(P){const c=PAL.void,f=P.f,S=f.scr,u=S.sc,cu=P.cu,t=P.t/1000,[x,y]=pHand(f,'mid'),r=(6+Math.pow(cu,1.3)*38)*u;
 shake=Math.max(shake,1+cu*4);
 g.save();g.translate(S.x,S.gy);g.scale(1,.26);const fg=g.createRadialGradient(0,0,0,0,0,(60+160*cu)*u);fg.addColorStop(0,'rgba(8,0,20,'+(.75*cu)+')');fg.addColorStop(1,'rgba(8,0,20,0)');g.fillStyle=fg;g.beginPath();g.arc(0,0,(60+160*cu)*u,0,TAU);g.fill();g.restore();
 voidPull(x,y,r,u,t,(t*.8)%1,0,HQ?30:20);voidOrb(x,y,r,u,t,1)}
function voidFire(P){const c=PAL.void,{H:H0,L,a,u}=pGeo(P,'mid'),t=P.t,Tt=P.travel,hold=Math.max(1,P.hold),p=clamp(t/Tt),pos=L*Math.pow(p,1.25),q=t<Tt?0:clamp((t-Tt)/hold),
  hx=H0[0]+Math.cos(a)*pos,hy=H0[1]+Math.sin(a)*pos,R=(34+24*p)*u*(1-.6*q*q);
 g.save();floorLight(P,'#7a30ff',.25);
 for(let i=0;i<14;i++){const d=(10+i*30)*u;if(d>pos+10)break;{g.save();add();puffAt(hx-Math.cos(a)*d+Math.sin(a)*Math.sin(t*.01+i)*10*u,hy-Math.sin(a)*d,R*(.85-i*.04),'#7a30ff',.3*(1-i/14),i,i);g.restore()}}
 voidPull(hx,hy,R,u,t/1000,t<Tt?(t/1000*.9)%1:.25+q*.75,50,HQ?34:22);
 voidOrb(hx,hy,R,u,t/1000,1);
 if(q>0){g.save();add();glowAt(hx,hy,R*2.4,R*2.4,'#ffffff',Math.pow(q,4)*.9);g.restore()}
 g.restore()}

const PFX={
 qigong:P=>P.mode=='charge'?qiCharge(P):qiBeam(P),solar:P=>P.mode=='charge'?sunCharge(P):sunSpear(P),storm:P=>P.mode=='charge'?stormCharge(P):stormFire(P),
 ember:P=>P.mode=='charge'?emberCharge(P):emberFire(P),void:P=>P.mode=='charge'?voidCharge(P):voidFire(P)};
{const ds=drawSpecial;drawSpecial=function(real){drawProj(real);ds(real)}}

// ================= finisher impacts: what happens where the projectile lands =================
// blue plasma bursts outward along the line of fire with a shockwave of compressed air
FINISH.qigong=function(k,e,t){const u=e.u;g.save();add();const R=300*u*(1+t*.6);glowAt(e.x,e.y,R,R,'#2f7bff',clamp(1-t*1.3));glowAt(e.x,e.y,150*u,150*u,'#eaffff',clamp(1-t*3.2));
 sparkSpray(e.x,e.y,u,t,{n:90,v:1300,col:'#6fc8ff',core:'#ffffff',seed:5,floor:e.gy,dir:e.d>0?0:Math.PI,cone:2.4});norm();
 smokeColumn(e.x,e.y,u,t,14,'#34405a',120,160,9);
 wave(e.x,e.y,t/.5,380*u,u,1,'#aee0ff');wave(e.x,e.y,(t-.1)/.6,460*u,u,.3,'#6fc8ff');dustRing(e.x,e.gy,u,t,340,26);debris(e.x,e.y,e.gy,u,t,14,800,11);g.restore()};
// a pillar of sunlight drops on the spot where the spear lands, with a flare of rotating rays
FINISH.solar=function(k,e,t){const u=e.u,f=clamp(1-t*.9);g.save();add();
 const pw=(70+ease(clamp(t*4))*60)*u*clamp(1-t*.7);g.globalAlpha=.9*f;g.drawImage(glow('#ffd870'),e.x-pw,-60,pw*2,e.gy+60);g.globalAlpha=.8*f;g.drawImage(glow('#fffbe8'),e.x-pw*.4,-60,pw*.8,e.gy+60);g.globalAlpha=1;
 g.save();g.translate(e.x,e.y);g.rotate(t*.6);
 for(let i=0;i<14;i++){const a=i/14*TAU,l=(220+seeded(i)*260)*u*(.4+ease(clamp(t*4))*.6),w=.05;g.globalAlpha=.55*f*(i%2?.6:1);g.fillStyle=i%2?'#ffd870':'#fffbe8';
  g.beginPath();g.moveTo(Math.cos(a-w)*30*u,Math.sin(a-w)*30*u);g.lineTo(Math.cos(a)*l,Math.sin(a)*l);g.lineTo(Math.cos(a+w)*30*u,Math.sin(a+w)*30*u);g.fill()}
 g.restore();g.globalAlpha=1;
 glowAt(e.x,e.y,300*u,300*u,'#ff9a14',f);glowAt(e.x,e.y,150*u,150*u,'#fffbe8',clamp(1-t*2.4));glowAt(e.x,e.y,700*u*(.6+t),20*u,'#fff4c0',clamp(1-t*1.6));
 for(let i=0;i<14;i++){const a=i/14*TAU+seeded(i),d=(1-Math.exp(-4*t))*(60+seeded(i+3)*140)*u;flame(e.x+Math.cos(a)*d,e.y+Math.sin(a)*d*.8-t*40*u,(30+t*30)*u,clamp(t/.9),(1-clamp(t/.9))*.7,i)}
 sparkSpray(e.x,e.y,u,t,{n:70,v:1300,col:'#ffd870',core:'#ffffff',seed:17,floor:e.gy});norm();
 wave(e.x,e.y,t/.5,360*u,u,1,'#ffe9a0');wave(e.x,e.gy,t/.7,420*u,u,.26,'#ffd0a0');dustRing(e.x,e.gy,u,t,320,24);g.restore()};
// a second, heavier bolt falls from the sky onto the target, with arcs crawling over the ground
FINISH.storm=function(k,e,t){const u=e.u,fade=fadeOut(k,.6),fl=(t*34)|0;g.save();
 add();glowAt(e.x,e.y-260*u,260*u,520*u,'#5a48ff',.3*fade);
 if(t<1){g.lineJoin='round';g.lineCap='round';
  for(let b=0;b<3;b++){const on=b==1||seeded(fl+b*5)>.35;if(!on)continue;
   const sx=e.x+(b-1)*(60+seeded(fl)*40)*u,P=boltPath(sx,e.y-720*u,e.x+(seeded(b+fl)-.5)*16*u,e.y,70*u,fl*7+b*31),a=b==1?1:.6;
   for(const [w,col,al] of [[22,'#6a58ff',.25],[9,'#b9a8ff',.6],[3.2,'#ffffff',1]]){g.strokeStyle=col;g.globalAlpha=al*a*fade;g.lineWidth=w*u*(b==1?1:.6);strokePath(P)}
   for(let j=3;j<P.length-3;j+=5){if(seeded(j+fl*3+b)<.55)continue;const q=P[j],d=seeded(j+b)<.5?-1:1,br=boltPath(q[0],q[1],q[0]+d*(60+seeded(j)*110)*u,q[1]+(50+seeded(j+1)*90)*u,24*u,j+fl);
    g.strokeStyle='#d8ccff';g.globalAlpha=.7*fade*a;g.lineWidth=2*u;strokePath(br)}}
  g.globalAlpha=1}
 for(let i=0;i<9;i++){const an=seeded(i+fl)*TAU,len=(90+seeded(i+2)*200)*u*clamp(t*5),P=boltPath(e.x,e.gy-6*u,e.x+Math.cos(an)*len,e.gy-6*u+Math.sin(an)*len*.22,18*u,i*13+fl);
  g.strokeStyle=i%2?'#b9a8ff':'#ffffff';g.globalAlpha=.8*fade;g.lineWidth=2.2*u;strokePath(P)}
 g.globalAlpha=1;glowAt(e.x,e.y,200*u,200*u,'#b9a8ff',fade);glowAt(e.x,e.y,90*u,90*u,'#ffffff',clamp(1-t*2.2));
 sparkSpray(e.x,e.y,u,t,{n:90,v:1300,col:'#b9a8ff',core:'#ffffff',seed:23,floor:e.gy});norm();
 wave(e.x,e.y,t/.5,380*u,u,1,'#d8ccff');wave(e.x,e.gy,t/.7,420*u,u,.26,'#b9a8ff');dustRing(e.x,e.gy,u,t,320,24);g.restore()};
// the fireball detonates: flames, a smoke column, thrown embers and rock
FINISH.ember=function(k,e,t){const u=e.u;g.save();
 smokeColumn(e.x,e.y,u,t,22,'#2a2126',150,220,61);add();glowAt(e.x,e.y,330*u,330*u,'#ff7a14',clamp(1-t*1.7));glowAt(e.x,e.y,150*u,150*u,'#fff0c0',clamp(1-t*5));
 for(let i=0;i<56;i++){const l=.45+seeded(i)*.4;if(t>=l)continue;const a=seeded(i+1)*TAU,d=(1-Math.exp(-5*t))*(30+seeded(i+2)*170)*u;
  flame(e.x+Math.cos(a)*d,e.y+Math.sin(a)*d*.8-t*90*u,(38+t*55)*u*(.5+seeded(i+3)*.7),t/l,(1-t/l)*.85,i)}
 sparkSpray(e.x,e.y,u,t,{n:110,v:1400,grav:1200,life:1.1,col:'#ff8a1e',seed:71,floor:e.gy});norm();
 debris(e.x,e.y,e.gy,u,t,18,850,23);dustRing(e.x,e.gy,u,t,320,24);wave(e.x,e.y,t/.55,360*u,u);wave(e.x,e.gy,t/.7,420*u,u,.26,'#ffd0a0');g.restore()};
// the held sphere lets go: a violet shockwave and a burst of light
FINISH.void=function(k,e,t){g.save();const u=e.u;add();const f=clamp(1-t*1.1);glowAt(e.x,e.y,360*u,360*u,'#a45cff',f);glowAt(e.x,e.y,160*u,160*u,'#ffffff',clamp(1-t*3));
 sparkSpray(e.x,e.y,u,t,{n:100,v:1300,col:'#c9a0ff',core:'#ffffff',seed:41,floor:e.gy});norm();
 wave(e.x,e.y,t/.45,420*u,u,1,'#d8b8ff');wave(e.x,e.y,(t-.1)/.5,520*u,u,.7,'#a45cff');wave(e.x,e.gy,t/.7,440*u,u,.26,'#a45cff');dustRing(e.x,e.gy,u,t,340,26);debris(e.x,e.y,e.gy,u,t,16,800,29);g.restore()};

// snapshot of the current frame, used when a finisher moves the picture itself
const SNAP=cv(1);
function BLOOM_SNAP(){const s=g.canvas;if(SNAP.width!=s.width||SNAP.height!=s.height){SNAP.width=s.width;SNAP.height=s.height}const q=SNAP.getContext('2d');q.drawImage(s,0,0);return SNAP}
// ---------- impact frames: a few held frames of harsh black and white on crits, downs and finisher hits ----------
let IMP=null,IMPON=1,IMPLAST=-1e9;
const IMPK={crit:{rank:1,ms:105,seq:['neg','pos']},down:{rank:2,ms:135,seq:['pos','neg']},finisher:{rank:3,ms:300,seq:['neg','pos','col','neg','col']}};
function impactHit(kind,x,y,col){if(!IMPON||mode!='play')return;const K=IMPK[kind],now=performance.now();
 if(IMP&&IMPK[IMP.kind].rank>=K.rank)return;
 // hits in quick succession get the gentler single frame so the screen never strobes
 const soft=kind!='finisher'&&now-IMPLAST<450;IMPLAST=now;IMP={kind,x,y,col:col||'#ff2d46',t:0,ms:soft?70:K.ms,seq:soft?['pos']:K.seq,seed:Math.random()*99};freeze=Math.max(freeze,IMP.ms)}
function impactFrame(real){const I=IMP;if(!I)return;const k=I.t/I.ms;if(k>=1){IMP=null;return}
 const n=I.seq.length,step=Math.min(n-1,k*n|0),tone=I.seq[step],snap=BLOOM_SNAP(),cw=snap.width,ch=snap.height,sc=cw/W,px=I.x*sc,py=I.y*(ch/H),big=I.kind=='finisher',z=1+(big?.14:.07)*(1-k);
 g.save();g.setTransform(z,0,0,z,px*(1-z),py*(1-z));g.drawImage(snap,0,0);g.setTransform(1,0,0,1,0,0);
 const all=(op,col)=>{g.globalCompositeOperation=op;g.fillStyle=col;g.fillRect(0,0,cw,ch)};
 all('saturation','#000');all('multiply','#b4b4b4');all('color-burn','#dedede');all('color-dodge','#7c7c7c');
 // the struck spot blows out to white
 g.globalCompositeOperation='lighter';const R=(big?125:78)*sc,gr=g.createRadialGradient(px,py,0,px,py,R);gr.addColorStop(0,'#fff');gr.addColorStop(.35,'rgba(255,255,255,.75)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(px-R,py-R,R*2,R*2);
 if(tone=='neg')all('difference','#fff');
 if(tone=='col')all('multiply',I.col);
 g.globalCompositeOperation='source-over';
 const ink=tone=='neg'?'#000':'#fff',far=Math.hypot(cw,ch),N=big?92:I.kind=='down'?64:54,s0=I.seed+step*31;
 // speed lines rushing in toward the point of contact
 g.fillStyle=ink;for(let i=0;i<N;i++){const a=i/N*TAU+(seeded(i+s0)-.5)*.12,r=(70+seeded(i*3+s0)*190)*sc*(big?1.15:1),w=(.004+seeded(i*7+s0)*.02)*(big?1.3:1);g.beginPath();g.moveTo(px+Math.cos(a)*r,py+Math.sin(a)*r);g.lineTo(px+Math.cos(a-w)*far,py+Math.sin(a-w)*far);g.lineTo(px+Math.cos(a+w)*far,py+Math.sin(a+w)*far);g.fill()}
 // jagged burst and flying ink at the contact
 const spikes=big?18:12,R1=(big?120:72)*sc*(.75+k*.6);g.beginPath();for(let i=0;i<spikes*2;i++){const a=i/(spikes*2)*TAU+s0,r=i%2?R1*.18:R1*(.45+seeded(i+s0)*.85);g.lineTo(px+Math.cos(a)*r,py+Math.sin(a)*r)}g.closePath();g.fillStyle=tone=='neg'?'#fff':'#000';g.strokeStyle=ink;g.lineWidth=5*sc;g.lineJoin='miter';g.fill();g.stroke();
 g.fillStyle=ink;for(let i=0;i<(big?70:30);i++){const a=seeded(i+s0+200)*TAU,r=R1*(.8+seeded(i+s0+201)*1.6),l=(8+seeded(i+s0+202)*34)*sc;needle(px+Math.cos(a)*(r+l),py+Math.sin(a)*(r+l),px+Math.cos(a)*r,py+Math.sin(a)*r,(1.5+seeded(i+s0+203)*4)*sc)}
 // the ground line for a body hitting the floor
 if(I.kind=='down'){g.beginPath();g.ellipse(px,py+8*sc,(60+k*260)*sc,(10+k*40)*sc,0,0,TAU);g.lineWidth=7*sc*(1-k)+2;g.stroke()}
 g.restore();I.t+=real}
// bloom: a small blurred copy of the frame added back, so bright areas bleed light like a camera
const BLOOM=[cv(1),cv(1)];
function bloom(a){const src=g.canvas;let from=src;for(let i=0;i<2;i++){const c=BLOOM[i],div=i?12:5,w=Math.max(1,src.width/div|0),h=Math.max(1,src.height/div|0);if(c.width!=w||c.height!=h){c.width=w;c.height=h}c.getContext('2d').drawImage(from,0,0,w,h);from=c}
 g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='lighter';g.imageSmoothingQuality='high';for(const c of BLOOM){g.globalAlpha=a;g.drawImage(c,0,0,src.width,src.height)}g.restore()}
// sparks, embers and smoke in the move's colour, fired once on the frame it lands
function specialBurst(e,col){const u=e.u;
 for(let i=0;i<(HQ?70:45);i++){const a=Math.random()*TAU,v=(250+Math.pow(Math.random(),1.5)*1150)*u,ember=i%4==0;SPARKS.push({x:e.x,y:e.y,vx:Math.cos(a)*v*(ember?.3:1),vy:Math.sin(a)*v*(ember?.3:1)-(ember?220:120),age:0,life:ember?800+Math.random()*900:260+Math.random()*500,w:(1+Math.random()*3)*u,c:i%3?col:null,ember,gy:e.gy})}
 for(let i=0;i<6;i++){const a=i/6*TAU,v=(160+Math.random()*260)*u;PUFFS.push({x:e.x+Math.cos(a)*55*u,y:e.gy-8,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.18,r:(22+Math.random()*22)*u,age:0,life:700+Math.random()*600,a:Math.random()*6})}}
function drawSpecial(real){const e=SFX;if(!e)return;const col=SPECIAL[e.style][1];
 if(!e.init){e.init=1;if(!e.own)specialBurst(e,col);if(!e.own&&!REAL.includes(e.style))impactHit('finisher',e.x,e.y,col);shake=Math.max(shake,34);punch=Math.max(punch,.07);const v=ULT&&ULT.f.opp;if(v&&mode!='edit')smashGround(v.p.x,v.p.z,1.15);const q=view(v.p.x,v.p.z);e.ref={x:v.p.x,z:v.p.z,sx:q.x,gy:q.gy,sc:q.sc}}
 // the move holds still while its impact frames play
 if(!IMP)e.t+=real;const k=e.t/SFXT;if(k>=1){SFX=null;return}
 const u=e.u,t=e.t/1000,fade=(1-k)*(1-k);
 g.save();if(e.ref){const r=e.ref,q=view(r.x,r.z),m=q.sc/r.sc;g.translate(q.x,q.gy);g.scale(m,m);g.translate(-r.sx,-r.gy)}
 // coloured light spilling on the floor
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha=e.own?0:fade*.5;g.drawImage(glow(col),e.x-340*u,e.gy-75*u,680*u,150*u);g.restore();
 g.save();(FINISH[e.style]||FINISH.brawler)(k,e,t);g.restore();
 // white-hot core and lens streak at the moment of contact
 g.save();g.globalCompositeOperation='lighter';
 const hot=Math.max(0,1-k*4),R=(56+ease(k)*90)*u;if(hot&&!e.own){const img=glow(col);g.globalAlpha=hot*.5;g.drawImage(img,e.x-R*2,e.y-R*2,R*4,R*4);g.drawImage(img,e.x-R*6,e.y-R*.12,R*12,R*.24)}
 g.restore();
  g.restore();
 if(k<.5&&!e.own)bloom((1-k/.5)*(HQ?.13:.09))}
// while the move runs, the user burns with fire in its theme colour
function aura(f,n){f.auraT=FXT+Math.max(450,n*45)}
const AURA_HOLD=700,AURA_FADE=500; // ms at full strength, then ms to fade out
// front=0 draws the body of the fire behind the fighter, front=1 the licks that wrap over the legs and shoulders
function drawAura(f,front){const on=ULT&&ULT.f===f;if(!f.scr||!(on||f.auraT>FXT))return;
 // the fire flares when the special starts, then burns out, even though the move keeps going
 if(on&&f.auraU!==ULT){f.auraU=ULT;f.auraS=FXT}
 const fade=1-clamp((FXT-(f.auraS||0)-AURA_HOLD)/AURA_FADE);if(fade<=0)return;
 const col=SPECIAL[f.style][1],S=f.scr,u=S.sc,t=FXT/1000,x=S.x,gy=S.gy-(f.y||0)*u; // gy follows the feet, S.gy is the floor
 const tongue=(i,age,px,py,r,a)=>{const hot=clamp(1-age*3),b=g.globalAlpha;puffAt(px,py,r,col,a*(1-age),Math.sin(t*7+i)*.5,i,1.75);
  g.globalCompositeOperation='lighter';puffAt(px,py+r*.3,r*.62,col,a*(1-age)*.7,i+t*3,i+1,1.6);if(hot)puffAt(px,py+r*.5,r*.4,'#ffe9b0',a*hot*.75,i,i+2,1.5);g.globalCompositeOperation='source-over'};
 g.save();
 if(!front){g.globalCompositeOperation='lighter';glowAt(x,S.gy,95*u,24*u,col,fade*.9);glowAt(x,gy-75*u,70*u,120*u,col,fade*.4);g.globalCompositeOperation='source-over'}
 const n=front?20:HQ?70:44;
 for(let i=front?100:0;i<(front?100:0)+n;i++){const age=(t*(1.15+seeded(i)*.9)+seeded(i+1))%1,side=seeded(i+2)*2-1,wide=(front?40:56)*u*(1-age*.6);
  const px=x+side*wide+Math.sin(age*9+i+t*4)*9*u*age,py=gy-(front?(i%2?8:95):4)*u-age*(front?80:200)*u*(.6+seeded(i+3)*.6);
  tongue(i,age,px,py,(front?16:34)*u*(1-age*.55)*(.65+seeded(i+4)*.7),fade*(front?.65:.85))}
 // embers torn off the top
 if(front){g.globalCompositeOperation='lighter';for(let i=0;i<18;i++){const age=(t*(.8+seeded(i+9))+seeded(i+10))%1,px=x+(seeded(i+11)-.5)*90*u+Math.sin(age*7+i)*14*u,py=gy-30*u-age*210*u;glowAt(px,py,7*u*(1-age),9*u*(1-age),col,fade);glowAt(px,py,2.5*u,3.5*u,'#fff4d0',fade*(1-age))}}
 g.restore()}
function ultOverlay(){const U=ULT;g.fillStyle=U.t<STOP?'rgba(20,0,6,.68)':'rgba(20,0,6,.36)';g.fillRect(0,0,W,H)}
function speedLines(real){if(LINES<=0)return;LINES-=real;g.save();g.globalAlpha=Math.min(1,LINES/300);for(let i=0;i<44;i++){const a=i/44*6.283+Math.random()*.1,R0=Math.hypot(W,H)/2,r=R0*(.38+Math.random()*.3);g.fillStyle=i%3?'#fff':'#d4202b';g.beginPath();g.moveTo(W/2+Math.cos(a)*r,H/2+Math.sin(a)*r);g.lineTo(W/2+Math.cos(a-.025)*R0*1.2,H/2+Math.sin(a-.025)*R0*1.2);g.lineTo(W/2+Math.cos(a+.025)*R0*1.2,H/2+Math.sin(a+.025)*R0*1.2);g.fill()}g.restore()}
function ultBanner(){const U=ULT;if(!U||U.t>=STOP)return;const k=ease(Math.min(1,U.t/300)),y=H*.74;g.save();g.translate(-W*(1-k),0);g.fillStyle='#14080a';slant(-20,y-50,W+40,100,18,'#14080a');g.fillStyle='#d4202b';g.fillRect(-20,y-58,W+40,8);g.fillStyle='#fff1d6';g.fillRect(-20,y+50,W+40,6);g.drawImage(tint('head',U.f.alt?'hue-rotate(150deg)':'',U.f.set),W*.05,y-84,146,146);fitTxt(ST[U.f.style].sp.toUpperCase(),W*.6,y+10,36,W*.6,SPECIAL[U.f.style][1],'center');txt('SIGNATURE MOVE',W*.6,y+38,12,'#fff1d6');g.restore()}
// ---------- wind: gusts that come and go, blowing streaks and debris, swaying trees and flags, drifting dust ----------
const WIND={t:0,g:.4,v:120};let WP=[];
function windFx(now,real){const s=real/1000,t=(WIND.t+=s);WIND.g=Math.max(0,Math.min(1,.4+.35*Math.sin(t*.45)+.3*Math.sin(t*1.27+2)));WIND.v=60+WIND.g*340;
 const n=HQ?80:34;while(WP.length<n)WP.push({x:Math.random()*W,y:Math.random()*H,sp:.6+Math.random()*.8,l:30+Math.random()*60,d:Math.random()<.4,r:Math.random()*7,c:Math.random()*5|0});WP.length=n;
 const col={lote:'#7fae3f',kalye:'#7fae3f',beach:'#f0d79c',rooftop:'#c9d2ff'}[stage];g.save();g.lineCap='round';
 WP.forEach((p,i)=>{p.x+=(80+WIND.v*2.2)*p.sp*s;p.y+=(Math.sin(t*3+i)*20+(p.d?25:0))*s;p.r+=s*(3+WIND.g*10);
  if(p.x>W+80){p.x=-80-Math.random()*80;p.y=Math.random()*H}if(p.y>H+10)p.y=-10;
  if(p.d){g.globalAlpha=.55+.4*WIND.g;g.fillStyle=col||COL[p.c%5];g.beginPath();g.ellipse(p.x,p.y,4+p.sp*3,2+p.sp,p.r,0,7);g.fill()}
  else{const len=p.l*(.5+WIND.g*1.6);g.globalAlpha=.06+.22*WIND.g;g.strokeStyle=stage=='rooftop'?'#bcd0ff':'#fff';g.lineWidth=1.5;g.beginPath();g.moveTo(p.x,p.y);g.quadraticCurveTo(p.x-len*.5,p.y-3-Math.sin(t*2+i)*4,p.x-len,p.y-1);g.stroke()}});
 g.restore()}
const motes=Array.from({length:45},()=>({x:Math.random(),y:Math.random(),v:Math.random()}));
function atmosphere(now){const leaf=stage=='lote'||stage=='kalye';motes.slice(0,HQ?45:12).forEach((m,i)=>{const x=((m.x+now*(.000008+m.v*.00002))%1)*W,y=((m.y+(leaf&&i<10?now*.00006:-now*.000012)*(.5+m.v))%1+1)%1*H;g.fillStyle=leaf&&i<10?'#7fae3f':`rgba(255,235,170,${.25+.35*Math.sin(now/500+i)**2})`;g.beginPath();g.ellipse(x,y,leaf&&i<10?6:1.5+m.v*2,leaf&&i<10?3:1.5+m.v*2,now/600+i,0,7);g.fill()});
 if(!HQ)return;const v=g.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,Math.max(W,H)*.7);v.addColorStop(0,'#0000');v.addColorStop(1,'rgba(20,5,40,.55)');g.fillStyle=v;g.fillRect(0,0,W,H)}
// ---------- realistic finishers: light, smoke, sparks and rubble. t is seconds since impact ----------
const REAL=['samurai','jiujitsu','jujutsu','streetball'];
const rnd01=i=>{const v=Math.sin(i*127.1+9.7)*43758.5453;return v-Math.floor(v)};
// hot sparks as motion-blur streaks: air drag, gravity, one floor bounce
function fxSparks(e,t,n,col,speed,seed=0){const u=e.u;g.save();add();g.lineCap='round';for(let i=0;i<n;i++){const s=i+seed,life=.3+rnd01(s+2)*.9;if(t>life)continue;const a=rnd01(s)*TAU,v=(.25+rnd01(s+1)*rnd01(s+1))*speed*u,
 at=q=>{const d=(1-Math.exp(-4*q))/4,y=e.y+Math.sin(a)*v*d+620*q*q*u;return[e.x+Math.cos(a)*v*d,y>e.gy?e.gy-(y-e.gy)*.35:y]},p=at(t),o=at(Math.max(0,t-.025)),al=1-t/life;
 for(const [w,c,k] of [[5,col,.3],[1.3,'#fff4e0',1]]){g.strokeStyle=c;g.globalAlpha=al*k;g.lineWidth=w*u;g.beginPath();g.moveTo(...o);g.lineTo(...p);g.stroke()}}g.restore()}
// soft layered smoke that billows outward, slows and lifts
function fxSmoke(e,t,n,col,spread,rise,al=.3){const u=e.u;for(let i=0;i<n;i++){const d=(rnd01(i+11)-.5)*2,q=1-Math.exp(-t*3.2);puffAt(e.x+d*spread*u*q,e.gy-(10+rnd01(i+12)*rise*(q+t*.4))*u,(24+rnd01(i+13)*40+t*55)*u,col,al*clamp(t*14)*clamp(1-t/1.5),rnd01(i)*6+t*d,i&3,.8)}}
// broken floor: irregular chunks with a lit top face, tumbling under gravity
function fxRubble(e,t,n){const u=e.u;for(let i=0;i<n;i++){const vx=(rnd01(i+21)-.5)*820,vy=180+rnd01(i+22)*620,h=Math.max(0,vy*t-900*t*t),tt=Math.min(t,vy/900),r=(2+Math.pow(rnd01(i+23),3)*13)*u;g.save();g.translate(e.x+vx*tt*u,e.gy+(rnd01(i+24)-.5)*40*u-h*u);g.rotate(tt*(rnd01(i)*18-9));g.globalAlpha=clamp((1.5-t)*3);
 for(const [c,m] of [['#1d1712',5],['#8a755e',3]]){g.fillStyle=c;g.beginPath();for(let j=0;j<m;j++){const a=j/m*TAU,R=r*(.6+rnd01(i*7+j)*.6)*(m==3?.8:1);g.lineTo(Math.cos(a)*R,Math.sin(a)*R-(m==3?r*.25:0))}g.fill()}g.restore()}}
// flash, floor light and an air-distortion shock front
function fxBlast(e,t,col,size){const u=e.u;if(t<.45)warp(e.x,e.y,(40+ease(t/.45)*size)*u,44*u*(1-t/.45),1.07,1);g.save();add();
 glowAt(e.x,e.y,110*u,110*u,'#ffffff',clamp(1-t*7));glowAt(e.x,e.y,size*.8*u,size*.8*u,col,.8*clamp(1-t*2.6));glowAt(e.x,e.gy,size*u,size*.22*u,col,.7*clamp(1-t*1.4));g.restore()}
FINISH.samurai=function(k,e,t){const u=e.u;fxSmoke(e,t,10,'#8d96a8',190,90,.18);fxBlast(e,t,'#9fc4ff',270);
 // hairline steel cuts: each draws across in an instant, then thins away
 g.save();add();for(let i=0;i<6;i++){const s=t-i*.055;if(s<=0||s>.5)continue;const a=rnd01(i)*3.14,L=(230+rnd01(i+9)*180)*u,x=e.x+(rnd01(i+1)-.5)*90*u,y=e.y+(rnd01(i+2)-.5)*120*u,c=Math.cos(a),q=Math.sin(a),h=clamp(s*22),f=1-s/.5;
  for(const [w,col,al] of [[13,'#3f6fd0',.3],[4,'#b8d4ff',.8],[1.4,'#ffffff',1]]){g.fillStyle=col;g.globalAlpha=al*f;needle(x-c*L,y-q*L,x-c*L+c*L*2*h,y-q*L+q*L*2*h,w*u*f)}}g.restore();
 fxSparks(e,t,70,'#8fb8ff',1500);fxSparks(e,t-.12,40,'#ffb060',900,300)};
FINISH.jiujitsu=function(k,e,t){const f={...e,y:e.gy-14*e.u};fxSmoke(f,t,26,'#8f7a62',300,80,.42);fxBlast(f,t,'#ffd2a0',330);fxRubble(e,t,46);fxSmoke(f,t,9,'#c9b79c',120,190,.25);fxSparks(f,t,30,'#ffb060',800)};
FINISH.jujutsu=function(k,e,t){const u=e.u,a=clamp(1.4-t*1.3),fr=t*30|0;fxSmoke(e,t,16,'#14060a',210,190,.5);fxBlast(e,t,'#d8001c',340);
 if(t>.05&&t<.5)warp(e.x,e.y,(180-t*300)*u,30*u,.92,1);
 g.save();g.lineCap=g.lineJoin='round';for(let i=0;i<11;i++){if(rnd01(i*3+fr)<.3)continue;const d=rnd01(i)*TAU,L=(90+rnd01(i+fr)*230)*u*clamp(t*10),P=boltPath(e.x,e.y,e.x+Math.cos(d)*L,e.y+Math.sin(d)*L,34*u,i*19+fr*7);
  for(const [m,c,al,op] of [[11,'#ff0a2a',.18,'lighter'],[3.6,'#ff2440',.9,'lighter'],[1.5,'#000000',1,'source-over']]){g.globalCompositeOperation=op;g.strokeStyle=c;g.globalAlpha=a*al;g.lineWidth=m*u;strokePath(P)}}g.restore();
 fxSparks(e,t,60,'#ff1438',1300);fxRubble(e,t,18)};
FINISH.streetball=function(k,e,t){const f={...e,y:e.gy-24*e.u};fxSmoke(f,t,22,'#9a7a58',270,100,.36);fxBlast(f,t,'#ff7a14',320);fxRubble(e,t,30);
 const u=e.u;g.save();add();for(let i=0;i<14;i++){const s=rnd01(i+40),h=clamp(t*7)*(120+s*300)*u,x=e.x+(rnd01(i+41)-.5)*230*u;g.globalAlpha=clamp(.8-t*1.3);g.fillStyle=i%3?'#ff8a2a':'#ffe0b0';needle(x,e.gy,x+(x-e.x)*.25,e.gy-h,(2+s*6)*u)}g.restore();
 fxSparks(f,t,55,'#ff8a1f',1250)};
// particles live in screen pixels: carry them with the camera so they stay on the battleground
{const ds=drawSpecial;let last=null;drawSpecial=function(real){const q=view(0,0);
 if(last&&last.m==mode&&last.sc){const k=q.sc/last.sc,X=v=>q.x+(v-last.x)*k,Y=v=>q.gy+(v-last.gy)*k;for(const L of [SPARKS,PUFFS,FLASHES,fx])for(const p of L){if(p.x!=null&&p.y!=null){p.x=X(p.x);p.y=Y(p.y)}if(p.px!=null){p.px=X(p.px);p.py=Y(p.py)}if(p.gy!=null)p.gy=Y(p.gy)}}
 last={x:q.x,gy:q.gy,sc:q.sc,m:mode};ds(real)}}
// ---------- specials 2 and 3: one effect per move, nothing shared between them ----------
// every one is built the same way as the first specials: a graded backdrop, additive light, heat-warp shock rings,
// textured smoke, hot-metal sparks with drag and a floor bounce, real stage stones, and a bloom pass at the end
const FX2={};
(()=>{
// painting helpers
const A=a=>{g.globalAlpha=clamp(a)},R=seeded;
const poly=(pts,fill,line,w=2)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke()}};
const oval=(x,y,rx,ry,col,w,fill)=>{g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);if(fill){g.fillStyle=col;g.fill()}else{g.strokeStyle=col;g.lineWidth=w;g.stroke()}};
const at=(x,y,a,fn)=>{g.save();g.translate(x,y);g.rotate(a);fn();g.restore()};
const add2=(k,n,paint)=>{(FX2[k]=FX2[k]||[])[n]=(q,e,t)=>{g.save();g.lineCap=g.lineJoin='round';paint(e,t,e.u,clamp(1.5-t));g.restore()}};
const path=P=>{g.beginPath();P.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]))};
const stroke=(p,w,c,a)=>{A(a);g.strokeStyle=c;g.lineWidth=w;path(p);g.stroke()};
const shade=(x0,y0,x1,y1,stops)=>{const gr=g.createLinearGradient(x0,y0,x1,y1);stops.forEach(([o,c])=>gr.addColorStop(o,c));return gr};
// hot metal: drag, gravity, one bounce, cooling from white to the trail colour
const embers=(e,t,x,y,n,v,seed,hot,cool,grav=900)=>{if(t<0)return;n=Math.round(n*(HQ?1:.45));const u=e.u;for(let i=0;i<n;i++){const s=seed+i,life=.35+R(s)*.9;if(t>life)continue;const a=R(s+1)*TAU,sp=(.15+R(s+2)**2)*v*u,
   at=q=>{const d=(1-Math.exp(-3.5*q))/3.5,py=y+Math.sin(a)*sp*d+grav*q*q*u;return[x+Math.cos(a)*sp*d,py>e.gy?e.gy-(py-e.gy)*.3:py]},k=1-t/life,p=[at(Math.max(0,t-.035)),at(t)];
   stroke(p,5*u*k,cool,k*.35);stroke(p,1.6*u*k+.4,t<life*.4?hot:cool,k)}};
// the whole stage dips to a tint so the light reads
const night=(c,a)=>{norm();A(a);g.fillStyle=c;g.fillRect(-2*W,-2*H,5*W,5*H)};
// layered light along a polyline: halo, body, tint, white-hot core
const beam=(P,w,col,lite,a)=>{if(a<=.01)return;g.save();add();g.lineJoin=g.lineCap='round';for(const[m,c,al]of[[5,col,.16],[2.5,col,.42],[1.1,lite,.9],[.4,'#fff',1]]){g.strokeStyle=c;g.globalAlpha=clamp(a*al);g.lineWidth=Math.max(.5,w*m);path(P);g.stroke()}g.restore()};
// the same, as a closed or open ellipse
const halo=(x,y,rx,ry,w,col,a,a0=0,a1=TAU)=>{if(a<=.01||rx<1)return;g.save();add();for(const[m,c,al]of[[5,col,.14],[2.2,col,.4],[.7,'#fff',.95]]){g.strokeStyle=c;g.globalAlpha=clamp(a*al);g.lineWidth=Math.max(.5,w*m);g.beginPath();g.ellipse(x,y,rx,Math.max(.5,ry),0,a0,a1);g.stroke()}g.restore()};
// a lit sphere: soft glow, churning colour, hot core
const orb=(x,y,r,col,lite,a,t)=>{if(a<=.01||r<2)return;g.save();add();glowAt(x,y,r*3.4,r*3.4,col,a*.7);glowAt(x,y,r*1.7,r*1.7,col,a);norm();for(let i=0;i<5;i++)puffAt(x+Math.cos(t*6+i*1.3)*r*.28,y+Math.sin(t*5+i*1.7)*r*.28,r*(.95-i*.09),i%2?col:lite,a*.5,t*3+i,i,1);add();glowAt(x,y,r*.95,r*.95,lite,a);glowAt(x,y,r*.5,r*.5,'#ffffff',a);g.restore()};
// the universal contact: white-hot core, anamorphic streak, lens glint, air-bending shock front
const flare=(e,t,col,lite,S=1)=>{const u=e.u*S;g.save();add();glowAt(e.x,e.y,(210+t*520)*u,(190+t*440)*u,col,clamp(1-t*2.2)*.9);glowAt(e.x,e.y,120*u,120*u,'#ffffff',clamp(1-t*7));glowAt(e.x,e.y,(1000-t*200)*u,24*u*clamp(1-t*2),lite,clamp(1-t*3)*.9);
 if(t<.3){g.globalAlpha=1-t/.3;glint(e.x,e.y,(190+t*320)*u,t*2.4)}g.restore();if(t<.5)warp(e.x,e.y,(50+ease(t/.5)*360)*u,52*u*(1-t/.5),1.13,1)};
// floor: coloured light on the ground, rolling dust, thrown stage stones
const floor=(e,t,col,n=14,seed=0,R0=330,lit=.7)=>{const u=e.u;n=Math.round(n*(HQ?1:.5));g.save();add();glowAt(e.x,e.gy,R0*u*(.7+t*.6),R0*.2*u,col,lit*clamp(1-t*1.1));g.restore();dustRing(e.x,e.gy,u,t,R0,22,SOIL[stage][1],seed);if(n)debris(e.x,e.gy-6*u,e.gy,u,t,n,900,seed)};
// hot sparks
const QL=()=>HQ?1:.45;
const sp=(e,t,n,col,v,seed,o={})=>{if(t<=0)return;n=Math.max(8,Math.round(n*QL()));g.save();add();sparkSpray(o.x??e.x,o.y??e.y,e.u,t,{n,dir:o.dir??0,cone:o.cone??TAU,v,grav:o.grav??900,life:o.life??1,col,core:o.core??'#fff6d8',seed,floor:e.gy});g.restore()};
// smoke, as a cloud of textured puffs
const smoke=(e,t,n,col,spread,rise,a=.4,y0=e.gy)=>{const u=e.u;n=Math.ceil(n*(HQ?1:.5));for(let i=0;i<n;i++){const q=clamp(t*1.2-R(i+3)*.3);if(q<=0)continue;puffAt(e.x+(R(i+5)-.5)*spread*u*(.3+q),y0-q*rise*u*(.4+R(i+6)),(26+q*60+R(i+7)*40)*u,col,a*clamp(q*8)*clamp(1.15-q),i+q*(R(i)-.5)*3,i&3,.8)}};
// a slash of light, thin at both ends: halo, body, white edge
const blade=(x0,y0,x1,y1,w,col,lite,a)=>{if(a<=.01||w<.3)return;const mx=(x0+x1)/2,my=(y0+y1)/2;g.save();add();for(const[m,c,al]of[[4.2,col,.22],[2,col,.6],[1,lite,.95],[.38,'#ffffff',1]]){g.fillStyle=c;g.globalAlpha=clamp(a*al);needle(mx,my,x0,y0,w*m);needle(mx,my,x1,y1,w*m)}g.restore()};
// a bolt, drawn in the same layers as the storm finishers
const zap=(P,w,col,a)=>{g.save();add();g.lineJoin=g.lineCap='round';for(const[k,c,al]of[[16,col,.12],[6,col,.34],[2.4,'#e8f4ff',.9],[1,'#fff',1]]){g.strokeStyle=c;g.globalAlpha=clamp(a*al);g.lineWidth=k*w;path(P);g.stroke()}g.restore()};
// a lit, shaded ball of cloth, metal or wood: cheap but convincing volume
const ball=(x,y,r,hi,mid,lo,a=1)=>{g.save();g.globalAlpha=clamp(a);const gr=g.createRadialGradient(x-r*.35,y-r*.38,r*.08,x,y,r);gr.addColorStop(0,hi);gr.addColorStop(.55,mid);gr.addColorStop(1,lo);g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.restore()};
const grade=(f,c,a)=>night(c,a*f);
const fin=(f,k=.15)=>{norm();if(HQ)bloom(k*f)};
// thrown from the impact: arcs up, falls, rests on the floor
const toss=(e,t,i,v=800)=>{const a=-(.1+R(i)*.8)*3.1416,s=(260+R(i+1)*v)*e.u;return[e.x+Math.cos(a)*s*t,Math.min(e.gy,e.y+Math.sin(a)*s*t+1100*e.u*t*t)]};
// ===== brawler
add2('brawler',1,(e,t,u,f)=>{grade(f,'#140600',.55*clamp(t*8));flare(e,t,'#ff8a1f','#ffe2b0');
 wave(e.x,e.gy,t/.75,640*u,u,.26,'#ffd09a');wave(e.x,e.y,(t-.03)/.8,560*u,u,1,'#fff0d0');floor(e,t,'#ff8a1f',14,3,420);
 // street furniture, lit and tumbling: monobloc chairs, bottles, crates
 for(let i=0;i<15;i++)for(let gi=0;gi<3;gi++){const tt=t-gi*.018;if(tt<=0)continue;const[x,y]=toss(e,tt,i,900),s=u*(.9+R(i+4)*.5);g.save();g.translate(x,y);g.rotate(tt*(R(i+3)-.5)*20);g.globalAlpha=f*(gi?.16:1);
  if(i%3==0){g.fillStyle=shade(0,-10*s,0,10*s,[[0,'#ff6a5a'],[1,'#8e1018']]);g.beginPath();g.roundRect(-20*s,-4*s,40*s,9*s,4*s);g.fill();g.fillStyle=shade(-20*s,0,20*s,0,[[0,'#a01820'],[.5,'#e0343a'],[1,'#7a0c14']]);g.beginPath();g.roundRect(-20*s,-46*s,9*s,44*s,4*s);g.fill();g.fillStyle='#5a0a10';g.fillRect(-17*s,4*s,6*s,28*s);g.fillRect(12*s,4*s,6*s,28*s);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(-18*s,-44*s,2.5*s,36*s)}
  else if(i%3==1){g.fillStyle=shade(-8*s,0,8*s,0,[[0,'#0e3a1e'],[.4,'#3fbf6a'],[1,'#0a2a14']]);g.beginPath();g.roundRect(-8*s,-14*s,16*s,38*s,5*s);g.fill();g.fillRect(-3.5*s,-34*s,7*s,22*s);g.fillStyle='#e0c060';g.fillRect(-8*s,-2*s,16*s,10*s);g.fillStyle='rgba(255,255,255,.75)';g.fillRect(-5*s,-10*s,2*s,26*s)}
  else{g.fillStyle=shade(0,-20*s,0,20*s,[[0,'#c89a58'],[1,'#6a4418']]);g.fillRect(-20*s,-20*s,40*s,40*s);g.strokeStyle='#3a2208';g.lineWidth=3*s;g.strokeRect(-20*s,-20*s,40*s,40*s);g.beginPath();g.moveTo(-20*s,-20*s);g.lineTo(20*s,20*s);g.moveTo(20*s,-20*s);g.lineTo(-20*s,20*s);g.stroke()}
  g.restore()}
 for(let i=0;i<44;i++){const[x,y]=toss(e,t,i+50,1500),s=(3+R(i+51)*8)*u,a=t*(R(i)-.5)*30;A(f*.85);poly([[x+Math.cos(a)*s,y+Math.sin(a)*s],[x+Math.cos(a+2.3)*s*.8,y+Math.sin(a+2.3)*s*.8],[x+Math.cos(a+4)*s*.5,y+Math.sin(a+4)*s*.5]],'#d8f4ff');if(Math.sin(t*22+i*3)>.82){g.save();add();glint(x,y,16*u,a);g.restore()}}
 smoke(e,t,12,'#6a5a48',380,140,.34);sp(e,t,80,'#ffb060',1500,3);sp(e,t-.1,40,'#ff7a1f',900,60);fin(f,.16)});
add2('brawler',2,(e,t,u,f)=>{const d=e.d,grow=ease(clamp(t*2.2));grade(f,'#00120c',.5*clamp(t*8));flare(e,t,'#35d6a0','#e0fff2',.9);
 // skid rubber burnt into the floor
 for(const o of[-1,1]){A(f*.8);g.strokeStyle='#08080a';g.lineWidth=12*u;g.setLineDash([22*u,8*u]);g.beginPath();g.ellipse(e.x,e.gy+o*10*u,(120+o*30)*u*grow,(26+o*6)*u*grow,0,0,TAU);g.stroke();g.setLineDash([])}
 add();glowAt(e.x,e.gy,360*u*grow,70*u,'#35d6a0',.55*f);norm();
 // the dust funnel, lit green from inside
 const H=620*u*grow;for(let j=0;j<30;j++){const q=j/29,y=e.gy-q*H,r=(34+q*200)*u*grow,a=t*(10-q*4)+j*.9;for(const s of[-1,1])puffAt(e.x+Math.cos(a+s)*r*.4,y,(46+q*90)*u,j%2?SOIL[stage][1]:SOIL[stage][0],.26*f*(1-q*.4),a,j+s,.9)}
 add();for(let j=0;j<12;j++){const q=j/11;glowAt(e.x,e.gy-q*H,(70+q*190)*u*grow,38*u,'#35d6a0',.2*f*(1-q*.5))}norm();
 // stones and a wheel caught in the spin
 for(let i=0;i<16;i++){const q=(R(i)+t*.5)%1,a=t*(8+R(i+1)*4)+i*2,r=(60+q*220)*u*grow,w=(14+R(i+2)*34)*u,x=e.x+Math.cos(a)*r,y=e.gy-q*H*.9+Math.sin(a)*r*.22;g.save();g.translate(x,y);g.rotate(a*2);A(f);g.drawImage(sprites().stone[i%10].c,-w/2,-w/2,w,w);g.restore()}
 for(let i=0;i<2;i++){const a=t*7+i*3.14,r=(190+i*50)*u*grow,x=e.x+Math.cos(a)*r,y=e.gy-(160+i*180)*u*grow+Math.sin(a)*r*.22;g.save();g.translate(x,y);g.rotate(-t*30);A(f);ball(0,0,44*u,'#3a3a44','#16161c','#050507');oval(0,0,44*u,44*u,'#0c0c10',15*u);oval(0,0,24*u,24*u,'#dfe5ec',5*u);for(let s=0;s<8;s++){g.save();g.rotate(s*.785);g.fillStyle='rgba(220,228,236,.8)';g.fillRect(-1.5*u,0,3*u,24*u);g.restore()}A(f*.35);g.fillStyle='#dfe5ec';g.beginPath();g.arc(0,0,40*u,0,1.2);g.lineTo(0,0);g.fill();g.restore()}
 wave(e.x,e.gy,t/.8,600*u,u,.28,'#9ff4d8');sp(e,t,60,'#7fffd0',1300,9,{cone:3.1,dir:-1.57});smoke(e,t,10,'#2a2a30',300,120,.4);fin(f,.14)});
// ===== boxer
add2('boxer',1,(e,t,u,f)=>{const d=e.d;grade(f,'#160600',.5*clamp(t*9));flare(e,t,'#ff5a1f','#ffd9a8');
 // the blow goes through the body: pressure fronts in the line of the punch, then rippling out
 for(let i=0;i<5;i++){const q=(t-i*.06)/.6;if(q<=0||q>=1)continue;const x=e.x+d*ease(q)*(60+i*80)*u,r=(40+ease(q)*(150+i*22))*u;warp(x,e.y,r*.8,60*u*(1-q),1+.14*(1-q),1.3);halo(x,e.y,r*.4,r,(11-i)*u,i%2?'#ffffff':'#ff7a3a',.85*(1-q),-1.57,1.57)}
 wave(e.x,e.y,(t-.02)/.9,520*u,u,1,'#ffd9a8');wave(e.x,e.gy,t/.8,560*u,u,.26,'#ff8a4a');
 for(let i=0;i<14;i++){const a=(R(i)-.5)*1.5,L=(160+R(i+5)*330)*u*clamp(t*7);blade(e.x-d*60*u,e.y,e.x-d*60*u-d*Math.cos(a)*L,e.y+Math.sin(a)*L*.7,(4+R(i+2)*6)*u,'#ff7a3a','#fff0d8',f*(1-t*.9))}
 // sweat and spit, thrown out in a fan
 for(let i=0;i<46;i++){const a=(d>0?0:3.1416)+(R(i+20)-.5)*1.8,[P,Q]=fly(e.x,e.y,a,(200+R(i+21)**2*1300)*u,1300*u,t,.03,2.2),k=clamp(1.2-t);P[1]=Math.min(P[1],e.gy);streak(P,Q,(2.5+R(i+22)*4)*u,'#bfe6ff',k*.55);ball(P[0],P[1],(1.6+R(i+23)*2.4)*u,'#ffffff','#bfe6ff','#6aa6d8',k*.9)}
 floor(e,t,'#ff6a2a',8,5,300,.5);sp(e,t,34,'#ff5030',1500,5,{dir:d>0?0:3.14,cone:1.2,life:.35});sp(e,t,50,'#ffb070',1100,12,{});fin(f,.15)});
add2('boxer',2,(e,t,u,f)=>{const up=clamp(t*4),H=640*u*up,thin=1-clamp((t-.35)*1.4);grade(f,'#03101c',.5*clamp(t*8));flare(e,t,'#4cc3ff','#eafaff');
 // a column of light, and three strands of air spiralling up it
 g.save();add();const bx=e.x,w=(70+up*30)*u*thin;g.fillStyle=shade(0,e.gy,0,e.gy-H,[[0,'rgba(190,240,255,.85)'],[1,'rgba(76,195,255,0)']]);g.globalAlpha=.55*f;g.fillRect(bx-w*.5,e.gy-H,w,H);g.globalAlpha=.9*f;g.fillStyle=shade(0,e.gy,0,e.gy-H,[[0,'rgba(255,255,255,.95)'],[1,'rgba(220,250,255,0)']]);g.fillRect(bx-w*.14,e.gy-H,w*.28,H);g.restore();
 for(let s=0;s<3;s++){const P=[...Array(50)].map((_,j)=>{const q=j/49,a=q*15-t*26+s*2.1,r=(90*(1-q)+8)*u;return[e.x+Math.cos(a)*r,e.gy-q*H]});beam(P,3.4*u,'#4cc3ff','#dffaff',f*.85)}
 for(let j=0;j<22;j++){const q=j/21,a=q*15-t*22,r=(95*(1-q)+10)*u;puffAt(e.x+Math.cos(a)*r,e.gy-q*H,(30+q*20)*u,'#eaf6ff',.36*f*(1-q*.5),a,j,.9)}
 // clouds punched open in rings, and a pressure shell at the top
 for(let k=0;k<3;k++){const q=clamp((t-.12-k*.09)*2.2);if(!q||q>=1)continue;const y=e.gy-(160+k*170)*u*up;halo(e.x,y,ease(q)*(300+k*70)*u,ease(q)*(60+k*12)*u,5*u,'#bfe8ff',(1-q)*f);for(let i=0;i<14;i++){const a=i/14*TAU;puffAt(e.x+Math.cos(a)*ease(q)*(300+k*70)*u,y+Math.sin(a)*ease(q)*(60+k*12)*u,(40+R(i+k)*30)*u,'#ffffff',.5*(1-q)*f,a,i,.7)}}
 if(t>.1)warp(e.x,Math.max(120*u,e.gy-H),(40+ease(clamp((t-.1)/.4))*300)*u,40*u,1.1,.5);
 wave(e.x,e.gy,t/.8,620*u,u,.26,'#9fe0ff');floor(e,t,'#4cc3ff',8,2,320,.6);sp(e,t,70,'#bfeaff',1500,2,{dir:-1.57,cone:1.4,grav:500});fin(f,.18)});
// ===== karate
add2('karate',1,(e,t,u,f)=>{grade(f,'#02060e',.62*clamp(t*8));
 // a hundred palms land from every side: each a comet of light with its own small shock ring
 for(let i=0;i<44;i++){const s=t-.02-i*.014;if(s<=0||s>.7)continue;const a=R(i)*TAU,L=(380+R(i+1)*260)*u,k=clamp(s*13),x1=e.x+Math.cos(a)*L*(1-k),y1=e.y+Math.sin(a)*L*.7*(1-k),x2=e.x+Math.cos(a)*L*(1-k+.28),y2=e.y+Math.sin(a)*L*.7*(1-k+.28),fa=clamp(1-s*1.5);
  blade(x2,y2,x1,y1,(7+R(i+2)*8)*u,'#6fb8ff','#ffffff',fa);if(k>=1){const q=clamp((s-.077)*3);g.save();add();glowAt(e.x+Math.cos(a)*14*u,e.y+Math.sin(a)*10*u,(60+q*80)*u,(60+q*80)*u,'#bfe4ff',.55*(1-q));g.restore();halo(e.x+Math.cos(a)*20*u,e.y+Math.sin(a)*14*u,q*110*u,q*90*u,2.5*u,'#dff0ff',(1-q)*.8)}}
 // the circle of the kata, drawn in light
 const sweep=ease(clamp(t*2.3))*5.8;const P=[...Array(80)].map((_,j)=>{const a=-1.9+sweep*j/79;return[e.x+Math.cos(a)*(215+Math.sin(j*.4)*6)*u,e.y+Math.sin(a)*(215+Math.sin(j*.4)*6)*u*.9]});beam(P,(6+4*Math.sin(t*12))*u,'#8cc8ff','#ffffff',f*.9);
 if(t>.18){const s=t-.18;flare(e,s,'#8cc8ff','#ffffff',1.15);wave(e.x,e.y,s/.8,620*u,u,1,'#ffffff');wave(e.x,e.gy,(s-.02)/.9,560*u,u,.26,'#8cc8ff');floor(e,s,'#8cc8ff',8,4,340,.5);sp(e,s,60,'#bfe4ff',1300,8)}
 fin(f,.2)});
add2('karate',2,(e,t,u,f)=>{const o=ease(clamp(t*2.5)),H0=340*u*ease(clamp(t*5));grade(f,'#140a00',.55*clamp(t*8));
 // the floor opens along a jagged seam, full of light
 const seam=s=>[...Array(22)].map((_,j)=>{const q=j/21;return[e.x+s*q*(60+o*520)*u,e.gy+(R(j*3+(s>0?1:9))-.5)*18*u+q*8*u]});
 for(const s of[-1,1])beam(seam(s),12*u*clamp(1-(t-.6)*.8),'#ff9a14','#ffe9b0',f);
 g.save();add();glowAt(e.x,e.gy,(180+o*360)*u,50*u,'#ff8a14',.9*f);g.fillStyle=shade(0,e.gy,0,e.gy-560*u,[[0,'rgba(255,235,170,.95)'],[1,'rgba(255,160,40,0)']]);g.globalAlpha=.8*f*clamp(1-t*.9);g.fillRect(e.x-34*u*(1-clamp(t*.8)),e.gy-560*u,68*u*(1-clamp(t*.8)),560*u);g.restore();
 // slabs of the mountain thrust up on both sides of the seam
 for(let i=-5;i<=5;i++){if(!i)continue;const k=ease(clamp((t-.04-Math.abs(i)*.028)*5)),h=(110+R(i+7)*190)*u*k,w=(92+R(i+8)*50)*u,x=e.x+i*(54+Math.abs(i)*8)*u;if(k<=0)continue;g.save();g.translate(x,e.gy+8*u);g.rotate(i*.075);A(f);g.drawImage(sprites().slab[(i+6)%8].c,-w/2,-h,w,h);g.fillStyle=shade(-w/2,0,w/2,0,[[0,'rgba(255,170,60,.0)'],[1,'rgba(255,140,30,.35)']]);g.fillRect(-w/2,-h,w,h);g.restore()}
 flare(e,t,'#ffb020','#fff0c0');wave(e.x,e.gy,t/.8,700*u,u,.26,'#ffd48a');floor(e,t,'#ffb020',18,6,420,.8);smoke(e,t,14,'#6a5030',420,200,.3);sp(e,t,80,'#ffb040',1500,4,{dir:-1.57,cone:2.2});embers(e,t,e.x,e.gy,90,1300,500,'#fff0c0','#ff8a14');fin(f,.17)});
// ===== muay thai
add2('muay',1,(e,t,u,f)=>{grade(f,'#140200',.55*clamp(t*8));const r=ease(clamp(t*2.6))*(250*u);
 // eight arms of fire spin out of the blow
 for(let i=0;i<8;i++){const a0=i*.785+t*4.6;for(let j=0;j<12;j++){const q=j/11,a=a0+q*1.7,rr=q*r*1.15;flame(e.x+Math.cos(a)*rr,e.y+Math.sin(a)*rr*.78,(40-q*18)*u,q*.55+t*.35,.62*f,i*12+j)}
  beam([...Array(14)].map((_,j)=>{const q=j/13,a=a0+q*1.7;return[e.x+Math.cos(a)*q*r*1.15,e.y+Math.sin(a)*q*r*1.15*.78]}),4*u,'#ff4020','#ffe0a0',f*.7)}
 g.save();add();glowAt(e.x,e.y,(160+t*200)*u,(160+t*200)*u,'#ff3d2e',.85*f);g.restore();
 halo(e.x,e.y,r,r*.78,7*u,'#ff5a30',f*.9);halo(e.x,e.y,r*.62,r*.5,3.5*u,'#ffc9a0',f*.8);
 flare(e,t,'#ff3d2e','#ffc9a0');wave(e.x,e.gy,t/.8,600*u,u,.26,'#ff8a60');floor(e,t,'#ff5a30',8,7,300,.6);smoke(e,t,10,'#2a1410',320,180,.4);embers(e,t,e.x,e.y,100,1500,200,'#fff0c0','#ff4020');fin(f,.17)});
add2('muay',2,(e,t,u,f)=>{const shut=ease(clamp(t*3.5));grade(f,'#140a00',.55*clamp(t*8));
 g.save();add();glowAt(e.x,e.y,(300+t*100)*u,(220)*u,'#ff9a1a',.5*f);g.restore();
 // the tiger's jaws close from above and below: dark gums, ivory fangs with a lit edge
 for(const s of[-1,1]){const y=e.y+s*(280-shut*232)*u;A(f);g.fillStyle=shade(0,y,0,y+s*70*u,[[0,'#2a0a00'],[.5,'#9a2a08'],[1,'#ff9a1a']]);g.beginPath();g.moveTo(e.x-250*u,y+s*8*u);g.quadraticCurveTo(e.x,y-s*40*u,e.x+250*u,y+s*8*u);g.lineTo(e.x+190*u,y+s*76*u);g.quadraticCurveTo(e.x,y+s*118*u,e.x-190*u,y+s*76*u);g.fill();
  for(let i=-4;i<=4;i++){const x=e.x+i*52*u,L=(Math.abs(i)==3?138:Math.abs(i)==4?70:76)*u,w=26*u;g.fillStyle=shade(x-w,0,x+w,0,[[0,'#d8caa0'],[.45,'#fffbe8'],[1,'#a89a70']]);g.beginPath();g.moveTo(x-w,y+s*6*u);g.lineTo(x+w,y+s*6*u);g.quadraticCurveTo(x+w*.2,y-s*L*.55,x,y-s*L);g.quadraticCurveTo(x-w*.2,y-s*L*.55,x-w,y+s*6*u);g.fill();g.strokeStyle='rgba(255,170,60,.6)';g.lineWidth=2*u;g.stroke()}
  for(let i=-2;i<=2;i++){A(f*.7);g.strokeStyle='#120400';g.lineWidth=11*u;g.beginPath();g.moveTo(e.x+i*74*u-16*u,y+s*30*u);g.quadraticCurveTo(e.x+i*74*u,y+s*58*u,e.x+i*66*u+10*u,y+s*100*u);g.stroke()}}
 if(t>.3){const s=t-.3;flare(e,s,'#ff9a1a','#ffe7a8',1.1);wave(e.x,e.y,s/.9,650*u,u,.9,'#fff2c0')}
 for(let i=0;i<3;i++){const q=clamp((t-.34-i*.06)*6);if(!q)continue;blade(e.x-200*u+i*60*u,e.y-230*u,e.x+60*u+i*60*u,e.y+200*u,10*u*(1-q*.5),'#ff9a1a','#fff0c0',f*(1-q*.7))}
 if(t>.3){floor(e,t-.3,'#ff9a1a',10,8,360,.6);sp(e,t-.3,60,'#ffb040',1300,2)}fin(f,.16)});
// ===== capoeira
add2('capoeira',1,(e,t,u,f)=>{const C=['#ffd23f','#3affd8','#ff3ec8','#35c96b','#4cc3ff','#ff6a2a'],grow=ease(clamp(t*2.5));grade(f,'#0c0612',.45*clamp(t*8));
 // streamers whirl out in the colours of the carnival
 for(let i=0;i<10;i++){const P=[...Array(34)].map((_,j)=>{const q=j/33,a=i*.628+t*5.5+q*3.6,r=q*grow*340*u;return[e.x+Math.cos(a)*r,e.y+Math.sin(a)*r*.55-q*110*u+Math.sin(q*22-t*20)*13*u]});beam(P,(7-i*.25)*u,C[i%6],'#ffffff',f*.9)}
 for(let i=0;i<110;i++){const q=(R(i)+t*.35)%1,a=i*2.4+t*(3+R(i+1)*3),r=q*grow*360*u,x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r*.5-q*220*u,sz=(5+R(i+2)*7)*u;g.save();g.translate(x,y);g.rotate(a+t*8);g.scale(1,Math.cos(t*14+i));g.globalAlpha=f*(1-q*.6);g.fillStyle=C[i%6];g.fillRect(-sz,-sz*.5,sz*2,sz);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(-sz,-sz*.5,sz*2,sz*.3);g.restore()}
 g.save();add();for(let i=0;i<6;i++){const q=(t*2+i/6)%1;halo(e.x,e.gy,(50+q*380)*u,(14+q*100)*u,6*u,C[i],(1-q)*f*.8)}glowAt(e.x,e.y,260*u,260*u,'#ffd23f',.5*f*clamp(1-t*.6));g.restore();
 flare(e,t,'#ffd23f','#c8ffd8');wave(e.x,e.gy,t/.8,560*u,u,.26,'#ffe9a0');floor(e,t,'#ffd23f',6,9,300,.4);for(let i=0;i<4;i++)sp(e,t,28,C[i+1],1100,i*30+1,{cone:3.2,dir:-1.57});fin(f,.14)});
add2('capoeira',2,(e,t,u,f)=>{const grow=ease(clamp(t*2.2));grade(f,'#001208',.55*clamp(t*8));
 // light through the canopy
 g.save();add();for(let i=-3;i<=3;i++){const x=e.x+i*70*u;g.fillStyle=shade(0,e.gy-620*u,0,e.gy,[[0,'rgba(230,255,170,.0)'],[1,'rgba(150,255,120,.32)']]);g.globalAlpha=f*grow;g.beginPath();g.moveTo(x-8*u,e.gy-620*u);g.lineTo(x+8*u,e.gy-620*u);g.lineTo(x+(i*40+30)*u,e.gy);g.lineTo(x+(i*40-30)*u,e.gy);g.fill()}glowAt(e.x,e.gy,420*u*grow,70*u,'#22d37a',.6*f);g.restore();
 // vines grow out of the floor, thick and shaded, with leaves and blooms
 for(let i=0;i<8;i++){const x0=e.x+(i-3.5)*66*u,H0=(210+R(i)*260)*u*grow,pt=q=>[x0+Math.sin(q*5+i)*38*u+(e.x-x0)*q*q*.7,e.gy-q*H0];
  for(const[w,c]of[[15,'#0e3a1a'],[11,'#1f7a35'],[4,'#7ad36a']]){A(f);g.strokeStyle=c;g.lineWidth=w*u*grow;g.beginPath();for(let j=0;j<=16;j++)g.lineTo(...pt(j/16));g.stroke()}
  for(let j=2;j<16;j+=2){const[x,y]=pt(j/16),sd=j%4?1:-1,L=(40+R(i*9+j)*26)*u*grow;g.save();g.translate(x,y);g.rotate(sd*.9-1.2+Math.sin(t*4+j)*.1);A(f);g.fillStyle=shade(0,-L*.4,0,L*.4,[[0,'#8ae86a'],[1,'#1f7a35']]);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(L*.5,-L*.45,L,0);g.quadraticCurveTo(L*.5,L*.4,0,0);g.fill();g.strokeStyle='rgba(220,255,200,.55)';g.lineWidth=1.4*u;g.beginPath();g.moveTo(0,0);g.lineTo(L*.9,0);g.stroke();g.restore()}
  if(grow>.6){const[x,y]=pt(1);for(let p=0;p<6;p++){g.save();g.translate(x,y);g.rotate(p*1.047+t*.8);A(f);g.fillStyle=shade(0,0,28*u,0,[[0,'#ffe0ee'],[1,'#ff4a8a']]);g.beginPath();g.ellipse(18*u,0,19*u,9*u,0,0,TAU);g.fill();g.restore()}ball(x,y,9*u,'#fff6a0','#ffc83a','#c07a10',f);g.save();add();glowAt(x,y,46*u,46*u,'#ff8ac0',.45*f);g.restore()}}
 // pollen and fireflies, leaves torn off and carried round
 g.save();add();for(let i=0;i<46;i++){const q=(R(i)+t*.3)%1,x=e.x+(R(i+1)-.5)*620*u+Math.sin(t*3+i)*24*u,y=e.gy-q*520*u;glowAt(x,y,7*u,7*u,i%3?'#d8ff6a':'#fff6a0',f*.9*Math.sin(q*3.1416))}g.restore();
 for(let i=0;i<22;i++){const a=t*(4+R(i)*3)+i,r=(100+R(i+1)*260)*u*grow,x=e.x+Math.cos(a)*r,y=e.gy-(60+R(i+2)*320)*u+Math.sin(a)*r*.2;g.save();g.translate(x,y);g.rotate(a*3);A(f);g.fillStyle=i%2?'#6ad348':'#2f9a45';g.beginPath();g.ellipse(0,0,14*u,6*u,0,0,TAU);g.fill();g.restore()}
 flare(e,t,'#22d37a','#e8ffb0');wave(e.x,e.gy,t/.8,600*u,u,.26,'#9fffb0');floor(e,t,'#22d37a',8,10,330,.5);fin(f,.15)});
// ===== drunken master
add2('drunken',1,(e,t,u,f)=>{grade(f,'#0a1400',.5*clamp(t*8));flare(e,t,'#b6ff3a','#f4ffd0');
 g.save();add();glowAt(e.x,e.y+60*u,(300+t*120)*u,(260)*u,'#ffb020',.5*f);g.restore();
 // a fountain of beer: foam heaped on top, amber liquid thrown out in lit drops
 for(let i=0;i<30;i++){const q=clamp(t*1.5-R(i)*.3),a=-1.57+(R(i+1)-.5)*1.6,r=q*(120+R(i+2)*240)*u;if(q<=0)continue;puffAt(e.x+Math.cos(a)*r*.7,e.y+Math.sin(a)*r-q*60*u+ q*q*180*u,(26+q*40)*u*(.7+R(i+3)*.6),'#fff6dc',.55*f*(1-q*.4),i+q,i,.85)}
 for(let i=0;i<70;i++){const a=-1.57+(R(i+30)-.5)*2.4,[P,Q]=fly(e.x,e.y,a,(300+R(i+31)**2*1200)*u,1500*u,t,.03,2.4),k=clamp(1.25-t);P[1]=Math.min(P[1],e.gy);streak(P,Q,(5+R(i+32)*5)*u,'#ffb020',k*.5);ball(P[0],P[1],(3+R(i+33)*4)*u,'#fff0a0','#ffb020','#a05a00',k)}
 // bubbles: glass spheres with a rim and a window reflection
 for(let i=0;i<40;i++){const q=(t*.55+R(i))%1,x=e.x+(R(i+1)-.5)*420*u+Math.sin(t*5+i)*26*u,y=e.gy-q*470*u,r=(7+R(i+2)*24)*u,a=f*(1-q*.5);A(a*.18);g.fillStyle='#e8ffa0';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();A(a*.7);g.strokeStyle='#f4ffd0';g.lineWidth=1.6*u;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();A(a);g.fillStyle='#fff';g.beginPath();g.ellipse(x-r*.35,y-r*.38,r*.22,r*.14,-.6,0,TAU);g.fill()}
 // dizzy stars in orbit
 for(let i=0;i<5;i++){const a=t*5+i*1.256,x=e.x+Math.cos(a)*130*u,y=e.y-150*u+Math.sin(a)*32*u;g.save();add();glowAt(x,y,40*u,40*u,'#ffe25a',f*.6);norm();A(f);g.fillStyle='#fff6a0';star(x,y,24*u);g.fill();g.restore()}
 wave(e.x,e.gy,t/.8,560*u,u,.26,'#e8ff9a');floor(e,t,'#b6ff3a',6,11,300,.4);smoke(e,t,8,'#e8e0b0',300,160,.25);fin(f,.13)});
add2('drunken',2,(e,t,u,f)=>{grade(f,'#120800',.55*clamp(t*8));flare(e,t,'#ff8a2a','#ffdca0');
 // wooden barrels flung out of the blast: curved staves, iron hoops, lit from the left
 for(let i=0;i<9;i++)for(let gi=0;gi<3;gi++){const tt=t-gi*.02;if(tt<=0)continue;const[x,y]=toss(e,tt,i+2,760),s=u*(1.05+R(i+9)*.4);g.save();g.translate(x,y);g.rotate(tt*(R(i+4)-.5)*14);g.globalAlpha=f*(gi?.16:1);
  g.fillStyle=shade(-30*s,0,30*s,0,[[0,'#4a2a10'],[.3,'#b87a3a'],[.6,'#8a5420'],[1,'#3a200c']]);g.beginPath();g.moveTo(-24*s,-40*s);g.quadraticCurveTo(-36*s,0,-24*s,40*s);g.lineTo(24*s,40*s);g.quadraticCurveTo(36*s,0,24*s,-40*s);g.closePath();g.fill();
  g.strokeStyle='rgba(30,14,4,.55)';g.lineWidth=1.5*s;for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(k*10*s,-40*s);g.quadraticCurveTo(k*15*s,0,k*10*s,40*s);g.stroke()}
  for(const hy of[-28,-8,10,30]){g.fillStyle=shade(0,(hy-3)*s,0,(hy+4)*s,[[0,'#8a929c'],[.5,'#2a2e36'],[1,'#12141a']]);const hw=(30+(1-Math.abs(hy)/40)*6)*s;g.fillRect(-hw,hy*s-3*s,hw*2,6*s)}
  g.restore()}
 // planks and splash
 for(let i=0;i<26;i++){const[x,y]=toss(e,t,i+30,1200),a=t*(R(i)-.5)*26;g.save();g.translate(x,y);g.rotate(a);A(f);g.fillStyle=shade(0,-5*u,0,5*u,[[0,'#d8a860'],[1,'#7a4a1c']]);g.fillRect(-(18+R(i+1)*20)*u,-4*u,(36+R(i+1)*40)*u,8*u);g.restore()}
 for(let i=0;i<50;i++){const a=-1.57+(R(i+60)-.5)*2.6,[P,Q]=fly(e.x,e.y,a,(300+R(i+61)**2*1100)*u,1600*u,t,.03,2.4),k=clamp(1.2-t);P[1]=Math.min(P[1],e.gy);streak(P,Q,(5+R(i+62)*4)*u,'#e0a030',k*.5);ball(P[0],P[1],(2.5+R(i+63)*3)*u,'#fff0b0','#e0a030','#8a5a10',k)}
 // fireworks off the spilled spirit
 for(let k=0;k<4;k++){const s=t-.12-k*.14;if(s<=0||s>1)continue;const cx=e.x+(k-1.5)*150*u,cy=e.y-(210+k%2*110)*u,C=['#ff5fd2','#ffd23f','#4cc3ff','#7aff6a'][k];g.save();add();glowAt(cx,cy,(160+s*90)*u,(160+s*90)*u,C,clamp(1-s*2.2)*.6);for(let i=0;i<46;i++){const a=i/46*TAU+R(i+k)*.1,v=(240+R(i+k*9)*220)*u,d=(1-Math.exp(-3*s))/3,px=cx+Math.cos(a)*v*d,py=cy+Math.sin(a)*v*d+560*u*s*s*.5,pd=(1-Math.exp(-3*Math.max(0,s-.03)))/3,qx=cx+Math.cos(a)*v*pd,qy=cy+Math.sin(a)*v*pd+560*u*Math.max(0,s-.03)**2*.5;streak([px,py],[qx,qy],3.5*u,C,clamp(1-s*1.1));streak([px,py],[qx,qy],1.2*u,'#fff',clamp(1-s*1.1))}g.restore()}
 wave(e.x,e.gy,t/.8,600*u,u,.26,'#ffb060');floor(e,t,'#ff8a2a',10,12,340,.5);smoke(e,t,10,'#3a2a20',320,150,.34);sp(e,t,70,'#ffb040',1400,6);fin(f,.15)});
// ===== cocky
add2('cocky',1,(e,t,u,f)=>{const d=e.d,L=ease(clamp(t*2.4))*1000*u;grade(f,'#16000a',.6*clamp(t*8));
 // follow-spots sweep in from the rig
 g.save();add();for(const s of[-1,1]){const tx=e.x+Math.sin(t*3.5*s)*80*u;g.fillStyle=shade(0,-40,0,e.gy,[[0,'rgba(255,244,200,.55)'],[1,'rgba(255,244,200,.05)']]);g.globalAlpha=f*.55;g.beginPath();g.moveTo(e.x+s*460*u,-40);g.lineTo(e.x+s*400*u,-40);g.lineTo(tx+95*u,e.gy);g.lineTo(tx-95*u,e.gy);g.fill();glowAt(tx,e.gy,130*u,34*u,'#fff4c0',.85*f)}g.restore();
 // the carpet rolls out: nap, a lit crown, gold braid
 const x0=e.x-d*540*u,x1=x0+d*L;g.save();A(f);g.fillStyle=shade(0,e.gy-30*u,0,e.gy+34*u,[[0,'#ff4a78'],[.5,'#c4102c'],[1,'#5a0614']]);g.beginPath();g.moveTo(x0,e.gy-24*u);g.lineTo(x1,e.gy-24*u);g.lineTo(x1,e.gy+30*u);g.lineTo(x0,e.gy+30*u);g.fill();g.fillStyle='rgba(255,255,255,.18)';g.fillRect(Math.min(x0,x1),e.gy-24*u,Math.abs(x1-x0),5*u);for(const o of[-18,22]){g.fillStyle='#e8b43a';g.fillRect(Math.min(x0,x1),e.gy+o*u,Math.abs(x1-x0),3.5*u)}ball(x1,e.gy+3*u,28*u,'#ff6a8a','#a0102a','#4a0510',f);g.restore();
 // flashbulbs and falling gold
 for(let i=0;i<30;i++){const s=(t*3.2+R(i))%1;if(s>.2)continue;const x=e.x+(R(i+1)-.5)*760*u,y=e.y+(R(i+2)-.5)*400*u;g.save();add();glowAt(x,y,70*u,70*u,'#ffffff',(1-s*5)*f);glint(x,y,(70+R(i+3)*60)*u*(1-s*3),R(i)*3);g.restore()}
 for(let i=0;i<80;i++){const q=(R(i)+t*.5)%1,x=e.x+(R(i+1)-.5)*700*u+Math.sin(t*4+i)*20*u,y=e.y-340*u+q*600*u,sz=(4+R(i+2)*6)*u;g.save();g.translate(x,y);g.rotate(t*6+i);g.scale(Math.cos(t*9+i),1);A(f*(1-q*.3));g.fillStyle=i%2?'#ffd23f':'#fff3b0';g.fillRect(-sz,-sz*.6,sz*2,sz*1.2);g.restore()}
 flare(e,t,'#ff2d6a','#ffd0e0');wave(e.x,e.gy,t/.8,640*u,u,.26,'#ff8aa8');floor(e,t,'#ff2d6a',6,14,320,.5);sp(e,t,60,'#ffd23f',1300,7);fin(f,.15)});
add2('cocky',2,(e,t,u,f)=>{grade(f,'#0e0816',.5*clamp(t*8));
 // a strobe that stutters and fades
 const pulse=t<.9?Math.max(0,1-((t*7)%1)*4):0,big=clamp(1-t*6);
 // photos thrown from the shutter, each with a white border and a tiny portrait
 for(let i=0;i<10;i++){const q=clamp((t-i*.05)*3.6);if(!q)continue;const a=i*.62,r=(120+R(i)*210)*u*ease(q),x=e.x+Math.cos(a)*r*1.3,y=e.y+Math.sin(a)*r*.75+t*t*70*u,s=u*(1.9-q*.9);g.save();g.translate(x,y);g.rotate((R(i+1)-.5)*.9+t*(R(i+2)-.5)*2);g.globalAlpha=f;g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=14*u;g.fillStyle='#f6f3ee';g.fillRect(-46*s,-54*s,92*s,114*s);g.shadowBlur=0;g.fillStyle=shade(0,-45*s,0,35*s,[[0,i%2?'#4a3a8a':'#d58bff'],[1,'#1a1030']]);g.fillRect(-39*s,-47*s,78*s,80*s);g.fillStyle='#e8c8a8';g.beginPath();g.arc(0,-14*s,15*s,0,TAU);g.fill();g.fillStyle='#14100a';g.beginPath();g.ellipse(0,-22*s,15*s,9*s,0,Math.PI,TAU);g.fill();g.fillStyle='#2a2040';g.beginPath();g.ellipse(0,26*s,28*s,18*s,0,Math.PI,TAU);g.fill();g.fillStyle=shade(-39*s,0,39*s,0,[[0,'rgba(255,255,255,.28)'],[.4,'rgba(255,255,255,0)']]);g.fillRect(-39*s,-47*s,78*s,80*s);g.restore()}
 // the lens flare: a string of bokeh ghosts along the line through the frame
 g.save();add();const sx=e.x-e.d*330*u,sy=e.y-190*u;for(let i=0;i<9;i++){const k=i/8*1.7-.3,x=sx+(e.x-sx)*k*1.4,y=sy+(e.y-sy)*k*1.4,r=(18+R(i)*50)*u;g.globalAlpha=pulse*.4*f;g.fillStyle=['#ffd0ff','#a0d8ff','#fff0b0'][i%3];g.beginPath();for(let j=0;j<6;j++)g.lineTo(x+Math.cos(j*1.047+.3)*r,y+Math.sin(j*1.047+.3)*r);g.fill()}
 glowAt(sx,sy,(160+pulse*160)*u,(160+pulse*160)*u,'#ffffff',pulse*.9*f);glint(sx,sy,(260+pulse*180)*u,t);glowAt(e.x,e.y,300*u,300*u,'#d58bff',.45*f*clamp(1-t*.8));g.restore();
 if(big>0){night('#ffffff',big*.75)}
 flare(e,t,'#d58bff','#ffffff',1.1);wave(e.x,e.y,t/.9,600*u,u,1,'#f0d0ff');floor(e,t,'#d58bff',5,15,280,.4);sp(e,t,50,'#e8c0ff',1200,3);fin(f,.17)});
// ===== taekwondo
add2('taekwondo',1,(e,t,u,f)=>{grade(f,'#020a1c',.58*clamp(t*8));const close=1.9-ease(clamp(t*2.6))*.9,shatter=clamp((t-.78)*3);
 // a cage of hexagonal light closes round the target
 g.save();add();for(let c=-2;c<=2;c++)for(let r=-2;r<=2;r++){const x=c*82*u,y=(r+(c&1)/2)*94*u,dd=Math.hypot(x,y);if(dd>205*u)continue;const px=e.x+x*close*(1+shatter*1.4),py=e.y+y*close*(1+shatter*1.4)+shatter*shatter*260*u*(R(c*5+r)+.3),on=Math.sin(t*16-dd/(30*u))>.55,P=[...Array(7)].map((_,j)=>[px+Math.cos(j*1.047)*52*u*(1-shatter*.3),py+Math.sin(j*1.047)*52*u*(1-shatter*.3)]);
  g.globalAlpha=f*(on?.18:.07)*(1-shatter);g.fillStyle='#3a8bff';path(P);g.fill();beam(P,2.4*u,'#3a8bff','#d8ecff',f*(on?1:.5)*(1-shatter))}g.restore();
 // phantom kicks: the shape of a leg, hundreds of times, from every side
 for(let i=0;i<30;i++){const s=t-i*.018;if(s<=0||s>.6)continue;const a=R(i)*TAU,L=(420+R(i+1)*200)*u,k=clamp(s*11),h=ease(k);blade(e.x+Math.cos(a)*L*(1.2-h),e.y+Math.sin(a)*L*.75*(1.2-h),e.x+Math.cos(a)*L*(.28-h*.28+.06),e.y+Math.sin(a)*L*.75*(.28-h*.28+.06),(9+R(i+2)*8)*u,'#3a8bff','#ffffff',(1-s*1.7)*f)}
 flare(e,t,'#3a8bff','#d8ecff',1.1);wave(e.x,e.y,(t-.05)/.8,600*u,u,1,'#d8ecff');wave(e.x,e.gy,t/.8,560*u,u,.26,'#5aa0ff');if(shatter>0)for(let i=0;i<30;i++){const a=R(i+40)*TAU,s=shatter,r=(60+R(i+41)*360)*u*s,x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r*.8+s*s*140*u;g.save();g.translate(x,y);g.rotate(a+s*6);A(f*(1-s));g.fillStyle=shade(-14*u,0,14*u,0,[[0,'#d8ecff'],[1,'#3a8bff']]);g.beginPath();g.moveTo(-14*u,0);g.lineTo(0,-20*u);g.lineTo(14*u,0);g.lineTo(0,20*u);g.fill();g.restore()}
 floor(e,t,'#3a8bff',6,16,300,.5);sp(e,t,70,'#9fd0ff',1500,5);fin(f,.18)});
add2('taekwondo',2,(e,t,u,f)=>{const q=ease(clamp(t/.18)),y=e.y-620*u*(1-q),L=ease(clamp((t-.18)*4))*560*u;grade(f,'#021018',.55*clamp(t*8));
 // a crescent of light falls from the sky
 g.save();add();g.fillStyle=shade(0,y-420*u,0,y,[[0,'rgba(159,244,255,0)'],[1,'rgba(159,244,255,.5)']]);g.globalAlpha=f*(1-clamp((t-.3)*2));g.fillRect(e.x-60*u,y-620*u,120*u,620*u);
 for(const[r,c,al]of[[1.18,'#3ab0ff',.35],[1,'#9ff4ff',.8],[.82,'#ffffff',1]]){g.fillStyle=c;g.globalAlpha=f*al;g.beginPath();g.moveTo(e.x-30*u,y-330*u*r);g.quadraticCurveTo(e.x+e.d*360*u*r,y,e.x-30*u,y+200*u*r);g.quadraticCurveTo(e.x+e.d*150*u*r,y,e.x-30*u,y-330*u*r);g.fill()}glowAt(e.x,y,300*u,300*u,'#9ff4ff',.5*f);g.restore();
 if(q>=.99){const s=Math.max(0,t-.18);flare(e,s,'#9ff4ff','#ffffff',1.2);wave(e.x,e.gy,s/.8,720*u,u,.26,'#bff4ff');wave(e.x,e.y,s/.9,600*u,u,1,'#ffffff');
  for(const sg of[-1,1]){beam([[e.x,e.gy],[e.x+sg*L,e.gy+3*u]],14*u*(1-clamp(s*.9)),'#5ad0ff','#ffffff',f);for(let i=1;i<10;i++){const x=e.x+sg*L*i/10,h=(180-i*15)*u*clamp(s*8)*(1-clamp(s-.4));blade(x,e.gy,x+sg*10*u,e.gy-h,12*u,'#5ad0ff','#e8ffff',f*.7)}}
  g.save();add();g.fillStyle=shade(0,e.gy,0,e.gy-600*u,[[0,'rgba(255,255,255,.9)'],[1,'rgba(120,230,255,0)']]);g.globalAlpha=f*clamp(1-s*1.3);g.fillRect(e.x-26*u,e.gy-600*u,52*u,600*u);g.restore();floor(e,s,'#9ff4ff',16,17,420,.7);sp(e,s,90,'#bff4ff',1700,8,{dir:-1.57,cone:2.4})}
 fin(f,.19)});
// ===== kung fu
add2('kungfu',1,(e,t,u,f)=>{const d=e.d;grade(f,'#120200',.55*clamp(t*8));
 // nine dragons in scaled gold and red, each with a spine, a mane of flame and a lit eye
 const dragon=(i,s)=>{const pt=dd=>[e.x+d*(dd-480)*u,e.y+((i-4)*50+Math.sin(dd/90+i)*38)*u],N=26,P=[];for(let j=0;j<N;j++)P.push(pt(s-j*27));
  for(let j=N-1;j>=1;j--){const[x,y]=P[j],a=Math.atan2(P[j-1][1]-y,P[j-1][0]-x),r=Math.max(4,(20-j*.58))*u;if(j%3==0&&j>2){const fa=Math.min(.7,1-j/N);flame(x-d*14*u,y-r,(26-j*.6)*u,j/N*.8+t*.2,fa*f,i*40+j)}
   ball(x,y,r,i%2?'#ffe27a':'#ff9a6a',i%2?'#e8a010':'#d02a1a',i%2?'#6a3a00':'#4a0808',f);if(j%2==0){g.save();g.translate(x,y);g.rotate(a);A(f);g.fillStyle=i%2?'#fff0a0':'#ffc86a';g.beginPath();g.moveTo(-2*u,-r);g.lineTo(5*u,-r*1.65);g.lineTo(8*u,-r);g.fill();g.restore()}}
  const[hx,hy]=P[0],ha=Math.atan2(P[0][1]-P[1][1],P[0][0]-P[1][0]);g.save();g.translate(hx,hy);g.rotate(ha);A(f);const k=u*1.15;
  g.fillStyle=shade(0,-24*k,0,24*k,[[0,i%2?'#ffe27a':'#ff9a6a'],[1,i%2?'#a06010':'#5a0a0a']]);g.beginPath();g.moveTo(-18*k,-20*k);g.quadraticCurveTo(14*k,-26*k,52*k,-8*k);g.lineTo(56*k,6*k);g.quadraticCurveTo(14*k,24*k,-18*k,20*k);g.fill();
  g.fillStyle='#fff6d8';for(const o of[-5,5])g.fillRect(36*k+o*2*k,5*k,3*k,9*k);g.strokeStyle='#ffe9b0';g.lineWidth=2.4*k;g.beginPath();g.moveTo(-6*k,-20*k);g.quadraticCurveTo(-30*k,-52*k,-58*k,-40*k);g.moveTo(10*k,-18*k);g.quadraticCurveTo(-4*k,-50*k,-26*k,-52*k);g.moveTo(46*k,2*k);g.quadraticCurveTo(70*k,22*k,96*k,8*k);g.stroke();g.restore();
  g.save();add();glowAt(hx+Math.cos(ha)*16*u,hy-8*u,16*u,16*u,'#ffffff',f);glowAt(hx,hy,90*u,90*u,i%2?'#ffd23f':'#ff4a2a',.5*f);g.restore();return s>0?[hx,hy,ha]:null};
 for(let i=0;i<9;i++){const s=t*1750-i*80;if(s<=0)continue;dragon(i,s)}
 const hit=clamp((t-.36)*3);if(t>.3){const s=t-.3;flare(e,s,'#ff4a2a','#ffd23f',1.25);wave(e.x,e.y,s/.8,720*u,u,1,'#ffe9a0');wave(e.x,e.gy,s/.8,640*u,u,.26,'#ff8a4a');floor(e,s,'#ff4a2a',10,18,360,.6);smoke(e,s,8,'#3a1810',320,150,.36);sp(e,s,90,'#ffb040',1600,3)}
 fin(f,.17)});
add2('kungfu',2,(e,t,u,f)=>{const w=ease(clamp(t*2.4)),flap=Math.sin(t*9)*.18,rise=t*170*u;grade(f,'#02101c',.5*clamp(t*8));
 g.save();add();g.fillStyle=shade(0,e.gy,0,e.gy-700*u,[[0,'rgba(190,230,255,.55)'],[1,'rgba(190,230,255,0)']]);g.globalAlpha=f*w*.8;g.fillRect(e.x-90*u,e.gy-700*u,180*u,700*u);glowAt(e.x,e.y-rise,380*u,300*u,'#8ac8ff',.55*f);g.restore();
 // a crane of light with the whole wing in feathers, longest at the tip
 const cx=e.x,cy=e.y-rise;for(const s of[-1,1]){for(let k=0;k<11;k++){const q=k/10,a=-.15-q*1.15+flap*(1-q*.4)*s*-1+(s<0?0:0),len=(250-q*70)*u*w,bx=cx+s*(34+q*34)*u,by=cy-(10-q*26)*u;g.save();g.translate(bx,by);g.scale(s,1);g.rotate(a);A(f);g.fillStyle=shade(0,0,len,0,[[0,'#ffffff'],[.6,'#d6ecff'],[1,'#7ab8ff']]);g.beginPath();g.moveTo(0,-9*u);g.quadraticCurveTo(len*.6,-20*u,len,-3*u);g.quadraticCurveTo(len*.6,12*u,0,9*u);g.fill();g.strokeStyle='rgba(120,170,230,.55)';g.lineWidth=1.4*u;g.beginPath();g.moveTo(0,0);g.lineTo(len*.95,-2*u);g.stroke();g.restore()}}
 g.save();g.translate(cx,cy);A(f);g.fillStyle=shade(0,-30*u,0,60*u,[[0,'#ffffff'],[1,'#a8d0f4']]);g.beginPath();g.ellipse(0,20*u,38*u,66*u,0,0,TAU);g.fill();g.strokeStyle='#eaf6ff';g.lineWidth=15*u;g.lineCap='round';g.beginPath();g.moveTo(0,-30*u);g.quadraticCurveTo(26*u,-100*u,6*u,-170*u);g.stroke();g.strokeStyle='#8a1a1a';g.lineWidth=8*u;g.beginPath();g.moveTo(0,-30*u);g.lineTo(2*u,-36*u);g.stroke();ball(8*u,-176*u,16*u,'#ffffff','#e8f4ff','#8ab4e8',f);g.fillStyle='#e03a2a';g.beginPath();g.ellipse(4*u,-190*u,8*u,5*u,.3,0,TAU);g.fill();g.fillStyle='#ffb020';g.beginPath();g.moveTo(20*u,-178*u);g.lineTo(82*u,-168*u);g.lineTo(20*u,-166*u);g.fill();g.fillStyle='#14100a';g.beginPath();g.arc(12*u,-180*u,3*u,0,TAU);g.fill();for(let k=0;k<5;k++){g.strokeStyle='#d6ecff';g.lineWidth=7*u;g.beginPath();g.moveTo(-6*u*k/4,70*u);g.quadraticCurveTo(-30*u,130*u+k*22*u,-60*u-k*18*u,190*u+k*14*u);g.stroke()}g.restore();
 // feathers shed into the updraught
 for(let i=0;i<60;i++){const q=(R(i)+t*.4)%1,x=e.x+Math.sin(q*9+i)*(90+R(i+1)*260)*u*w,y=e.gy-q*(520+R(i+2)*120)*u,a=Math.sin(t*3+i)*1.2;g.save();g.translate(x,y);g.rotate(a);A(f*(1-q*.7));g.fillStyle='#f4faff';g.beginPath();g.ellipse(0,0,(14+R(i+3)*12)*u,3*u,0,0,TAU);g.fill();g.restore()}
 for(let k=0;k<3;k++){const q=clamp((t-.05-k*.1)*2);if(!q||q>=1)continue;halo(e.x,e.gy-k*60*u,ease(q)*(360+k*80)*u,ease(q)*(70+k*14)*u,5*u,'#cfe8ff',(1-q)*f)}
 flare(e,t,'#8ac8ff','#ffffff',.9);wave(e.x,e.gy,t/.8,620*u,u,.26,'#cfe8ff');floor(e,t,'#8ac8ff',6,19,300,.5);smoke(e,t,10,'#cfe0f0',360,200,.26);fin(f,.16)});
// ===== arnis
add2('arnis',1,(e,t,u,f)=>{grade(f,'#140a00',.5*clamp(t*8));
 // twelve cuts through one point: a stick, its afterimage, and light where the air parted
 for(let i=0;i<12;i++){const s=t-i*.045;if(s<=0)continue;const a=i*.2618+.18,c=Math.cos(a),sn=Math.sin(a),k=clamp(s*10),L=(430+R(i)*80)*u,w=(15-clamp(s*2)*9)*u;
  blade(e.x-c*L,e.y-sn*L*.8,e.x+c*L*(2*k-1),e.y+sn*L*.8*(2*k-1),w,'#ff9a30','#fff0d0',f*clamp(1-s*1.4));
  if(s<.1){const hx=e.x+c*L*(2*k-1),hy=e.y+sn*L*.8*(2*k-1);g.save();{g.translate(hx,hy);g.rotate(Math.atan2(sn,c)+(i%2?3.14:0));A(f);g.fillStyle=shade(0,-7*u,0,7*u,[[0,'#e8b060'],[.5,'#a8682a'],[1,'#4a2808']]);g.fillRect(-190*u,-7*u,190*u,14*u);for(const nx of[-150,-95,-40]){g.fillStyle='#3a1c06';g.fillRect(nx*u,-7.5*u,6*u,15*u)}g.fillStyle='#2a1204';g.fillRect(-52*u,-8*u,50*u,16*u);g.restore()}}
  if(s<.2){g.save();add();glowAt(e.x,e.y,(110+s*400)*u,(90+s*300)*u,'#ffb347',.5*(1-s*5));g.restore()}}
 for(let i=0;i<12;i++){const s=t-i*.045;if(s<=0||s>.35)continue;const a=i*.2618+.18;g.save();add();glint(e.x,e.y,(130-s*250)*u,a);g.restore()}
 if(t>.5){flare(e,t-.5,'#ffb347','#fff0d0',1.2);wave(e.x,e.y,(t-.5)/.8,640*u,u,1,'#fff0d0');wave(e.x,e.gy,(t-.5)/.8,600*u,u,.26,'#ffb347');floor(e,t-.5,'#ffb347',8,20,320,.6)}
 sp(e,t,120,'#ffb347',1500,6);embers(e,t,e.x,e.y,60,1200,90,'#fff0d0','#ff8a14');fin(f,.17)});
add2('arnis',2,(e,t,u,f)=>{const k=ease(clamp(t*4));grade(f,'#0a0a02',.55*clamp(t*8));
 // two great rattan staves slam together; where they meet the air breaks
 for(const s of[-1,1])g.save(),g.translate(e.x+s*(1-k)*520*u,e.y),g.rotate(s*.72),A(f),g.fillStyle=shade(-17*u,0,17*u,0,[[0,'#6a4414'],[.35,'#f0c878'],[.7,'#c08a40'],[1,'#4a2c0a']]),g.fillRect(-17*u,-280*u,34*u,560*u),(()=>{for(let j=0;j<6;j++){g.fillStyle='#3a2006';g.fillRect(-17*u,(j*100-250)*u,34*u,9*u);g.fillStyle='rgba(255,230,160,.4)';g.fillRect(-17*u,(j*100-252)*u,34*u,2*u)}g.fillStyle='#2a1604';g.fillRect(-18*u,200*u,36*u,70*u);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(-10*u,-280*u,3*u,480*u)})(),g.restore();
 if(k>=.97){const s=t-.2;const fl=Math.max(0,s);flare(e,fl,'#ffe25a','#bff4ff',1.3);if(s<.09)night('#ffffff',(.09-s)*8);
  for(let j=0;j<9;j++){const lt=Math.floor(t*30+j*5),a=j/9*TAU+R(lt)*.5,L=(180+R(j+lt)*400)*u*clamp(fl*9);const P=boltPath(e.x,e.y,e.x+Math.cos(a)*L,e.y+Math.sin(a)*L*.8,36*u,j*17+lt*5);zap(P,1.2*u,j%2?'#ffe25a':'#bff4ff',f*(R(lt+j)>.25?1:.2)*clamp(1.1-fl*1.1))}
  wave(e.x,e.y,fl/.8,700*u,u,1,'#fffbd0');wave(e.x,e.gy,fl/.8,640*u,u,.26,'#ffe25a');floor(e,fl,'#ffe25a',10,21,380,.6);sp(e,fl,90,'#ffe25a',1700,4);sp(e,fl,40,'#bff4ff',1400,70)}
 fin(f,.19)});
// ===== wrestler
add2('wrestler',1,(e,t,u,f)=>{const snap=clamp((t-.12)*3.2);grade(f,'#10040a',.55*clamp(t*8));
 // the arena: a cone from the rig and a ring of flashbulbs
 g.save();add();g.fillStyle=shade(0,-40,0,e.gy,[[0,'rgba(255,240,210,.5)'],[1,'rgba(255,240,210,.04)']]);g.globalAlpha=f*.7;g.beginPath();g.moveTo(e.x-70*u,-40);g.lineTo(e.x+70*u,-40);g.lineTo(e.x+330*u,e.gy);g.lineTo(e.x-330*u,e.gy);g.fill();for(let i=0;i<26;i++){const s=(t*4+R(i))%1;if(s<.12){glowAt(e.x+(R(i+1)-.5)*1300*u,e.y-(60+R(i+2)*320)*u,26*u,26*u,'#ffffff',(1-s/.12)*.9*f)}}g.restore();
 // corner posts, pads and three ropes under load that part at the middle
 for(const s of[-1,1]){const px=e.x+s*(310+snap*100)*u;g.save();A(f);g.fillStyle=shade(px-15*u,0,px+15*u,0,[[0,'#6a727e'],[.4,'#e8eef4'],[1,'#3a424e']]);g.fillRect(px-15*u,e.gy-250*u,30*u,250*u);for(let j=0;j<3;j++){const py=e.gy-(90+j*62)*u;g.fillStyle=shade(0,py-14*u,0,py+14*u,[[0,s>0?'#5a9aff':'#ff6a7a'],[1,s>0?'#1a3a9a':'#8a1020']]);g.beginPath();g.roundRect(px-26*u,py-14*u,52*u,28*u,9*u);g.fill()}g.restore();
  for(let j=0;j<3;j++){const py=e.gy-(90+j*62)*u,sag=snap*(80+Math.sin(t*28+j+s)*30)*u,tip=e.x+s*(310-snap*170)*u;for(const[w,c]of[[9,['#7a1018','#d8dde4','#102a7a'][j]],[3.2,['#ff6a7a','#ffffff','#6a9aff'][j]]]){A(f);g.strokeStyle=c;g.lineWidth=w*u;g.beginPath();g.moveTo(px,py);g.quadraticCurveTo((px+tip)/2,py+sag*.4,tip,py+snap*(110+j*10)*u);g.stroke()}if(snap>.1&&snap<.8){g.save();add();glowAt(tip,py+snap*(110+j*10)*u,40*u,40*u,'#ffb060',.7*f);g.restore()}}}
 // canvas blown off the floor
 g.save();A(f*.8);g.fillStyle=shade(0,e.gy-30*u,0,e.gy+30*u,[[0,'#c8ccd4'],[1,'#6a707c']]);g.beginPath();g.ellipse(e.x,e.gy+8*u,(260+snap*240)*u,(30+snap*30)*u,0,0,TAU);g.fill();g.restore();
 flare(e,t,'#ff2d46','#ffd9a8');wave(e.x,e.gy,t/.8,680*u,u,.26,'#ffb0b8');wave(e.x,e.y,t/.9,560*u,u,1,'#ffffff');floor(e,t,'#ff2d46',12,22,420,.6);smoke(e,t,12,'#8a8a94',420,150,.34);sp(e,t,70,'#ffc890',1400,9);fin(f,.15)});
add2('wrestler',2,(e,t,u,f)=>{const r=ease(clamp(t*2))*440*u;grade(f,'#021018',.55*clamp(t*8));
 // a cyclone around the point of the throw: air streaks, dust sheared into arms, centrifugal stone
 for(let i=0;i<16;i++){const q=(i+1)/16,a=t*15+i*.9,P=[...Array(26)].map((_,j)=>{const aa=a+j*.1;return[e.x+Math.cos(aa)*r*q,e.y+(i-8)*10*u+Math.sin(aa)*r*q*.3]});beam(P,(2+q*7)*u,i%3?'#4cc3ff':'#ffffff','#eaffff',f*q*.85)}
 for(let j=0;j<24;j++){const q=j/23,a=t*12+j*1.3,rr=r*(.35+q*.65);puffAt(e.x+Math.cos(a)*rr,e.y+(q-.5)*260*u+Math.sin(a)*rr*.3,(40+q*60)*u,j%2?SOIL[stage][1]:'#cfeaff',.26*f,a,j,.8)}
 g.save();add();glowAt(e.x,e.y,r*1.2,r*.55,'#4cc3ff',.45*f);g.restore();
 for(let i=0;i<22;i++){const a=t*(9+R(i)*5)+i*2,rr=r*(.4+R(i+1)*.7),w=(12+R(i+2)*30)*u,x=e.x+Math.cos(a)*rr,y=e.y+(R(i+3)-.5)*200*u+Math.sin(a)*rr*.3;g.save();g.translate(x,y);g.rotate(a*2);A(f);g.drawImage(sprites().stone[i%10].c,-w/2,-w/2,w,w);g.restore()}
 if(t>.15){const s=t-.15;for(let i=0;i<50;i++){const a=i*2.4+t*14,rr=r*.9,x=e.x+Math.cos(a)*rr,y=e.y+Math.sin(a)*rr*.3,tx=-Math.sin(a),ty=Math.cos(a)*.3,life=.5+R(i)*.6;if(s%life>life*.9)continue;const q=(s%life)/life;streak([x+tx*q*520*u,y+ty*q*520*u],[x+tx*(q*520-60)*u,y+ty*(q*520-60)*u],3*u,'#ffd8a0',f*(1-q))}}
 flare(e,t,'#4cc3ff','#eafaff',.9);if(t>.75){const s=t-.75;wave(e.x,e.y,s/.7,720*u,u,1,'#ffffff');flare(e,s,'#ff4a1c','#ffd0a0',.9)}
 wave(e.x,e.gy,t/.8,640*u,u,.26,'#9fe0ff');floor(e,t,'#4cc3ff',8,23,380,.5);fin(f,.16)});
// ===== sumo
add2('sumo',1,(e,t,u,f)=>{grade(f,'#100a02',.55*clamp(t*8));
 // a hundred open palms, each leaving its print in gold light and a small shock
 for(let i=0;i<22;i++){const s=t-i*.045;if(s<=0||s>.9)continue;const x=e.x+(R(i)-.5)*470*u,y=e.y+(R(i+1)-.5)*290*u,k=1+Math.max(0,.1-s)*10,q=clamp(s*2.4),a=f*clamp(1.15-s*1.1),rot=(R(i+2)-.5)*.8;g.save();g.translate(x,y);g.rotate(rot);g.scale(k*u,k*u);
  g.save();add();glowAt(0,0,90,90,'#ffd870',a*.6);g.restore();g.globalAlpha=a;g.fillStyle=shade(0,-60,0,50,[[0,'#fff8e0'],[1,'#e8a838']]);g.beginPath();g.ellipse(0,8,31,36,0,0,TAU);g.fill();for(let j=0;j<4;j++){g.beginPath();g.ellipse((j-1.5)*15,-36-(j==1||j==2?10:0),7,(j==1||j==2?24:20),(j-1.5)*.07,0,TAU);g.fill()}g.beginPath();g.ellipse(36,8,9,21,.9,0,TAU);g.fill();g.strokeStyle='rgba(120,70,10,.5)';g.lineWidth=2;g.stroke();g.restore();
  halo(x,y,q*160*u,q*120*u,3*u,'#ffe9b0',(1-q)*f*.9);if(s<.2){dustRing(x,y+40*u,u*.5,s,120,6,SOIL[stage][1],i*3)}}
 if(t>.4){const s=t-.4;flare(e,s,'#ffe9b0','#ffffff',1.2);wave(e.x,e.y,s/.8,700*u,u,1,'#ffffff');wave(e.x,e.gy,s/.8,680*u,u,.26,'#ffe9b0');floor(e,s,'#ffe9b0',14,24,440,.7);smoke(e,s,10,'#9a8a6a',420,160,.34)}
 if(t>.2)sp(e,t-.2,60,'#ffe9b0',1300,5);fin(f,.15)});
add2('sumo',2,(e,t,u,f)=>{const q=clamp(t/.22),r=130*u,x=e.x+(1-q)*210*u,y=e.y-760*u*(1-q*q);grade(f,'#140600',.55*clamp(t*8));
 if(q<1){// the meteor: rock under a skin of plasma, tail stretched back along the fall
  for(let j=0;j<28;j++){const s=j/27;flame(x+210*u*s*.55,y-760*u*s*.55,r*(1-s*.65),s*.9,.7*f,j)}
  g.save();add();glowAt(x,y,r*4.5,r*4.5,'#ff6a1a',.8*f);g.restore();ball(x,y,r,'#a08060','#5a3a28','#1a0c06',f);g.save();add();for(let i=0;i<7;i++){const a=i*.9;g.strokeStyle='#ff8a1a';g.globalAlpha=.8*f;g.lineWidth=3*u;g.beginPath();g.moveTo(x+Math.cos(a)*r*.2,y+Math.sin(a)*r*.2);g.lineTo(x+Math.cos(a+.3)*r*.9,y+Math.sin(a+.3)*r*.9);g.stroke()}glowAt(x,y,r*1.3,r*1.3,'#ffd870',.5*f);g.restore();warp(x,y,r*1.5,50*u,1.1,1)}
 else{const s=t-.22;g.save();A(f);g.fillStyle=shade(0,e.gy-60*u,0,e.gy+60*u,[[0,'#2a1810'],[1,'#0a0604']]);g.beginPath();g.ellipse(e.x,e.gy,(250+s*220)*u,(60+s*40)*u,0,0,TAU);g.fill();g.restore();g.save();add();glowAt(e.x,e.gy,(300+s*200)*u,70*u,'#ff5a08',.8*f);g.restore();
  for(let i=0;i<14;i++){const a=i*.4488,k=ease(clamp((s-i*.006)*7)),bx=e.x+Math.cos(a)*(230+s*120)*u,by=e.gy+Math.sin(a)*(56+s*30)*u,h=(70+R(i)*150)*u*k;g.save();g.translate(bx,by);g.rotate(Math.cos(a)*.35);A(f);g.fillStyle=shade(-30*u,0,30*u,0,[[0,'#6a4a30'],[.5,'#c8a078'],[1,'#3a2414']]);g.beginPath();g.moveTo(-34*u,0);g.lineTo(-6*u,-h);g.lineTo(8*u,-h*.8);g.lineTo(34*u,0);g.fill();g.restore()}
  const fl=s;flare(e,fl,'#ff6a1a','#ffd870',1.3);wave(e.x,e.gy,fl/.9,780*u,u,.26,'#ffb070');wave(e.x,e.y,fl/.9,680*u,u,1,'#fff0d0');
  for(let i=0;i<22;i++){const sg=clamp(s*1.1-R(i)*.3);if(!sg)continue;flame(e.x+(R(i+1)-.5)*(180+sg*260)*u,e.gy-sg*(80+R(i+2)*380)*u,(46+sg*70)*u,sg*.9,.7*f,i)}
  floor(e,fl,'#ff6a1a',18,25,460,.8);smoke(e,fl,16,'#2a1a14',460,300,.45);sp(e,fl,110,'#ffb040',1800,2);embers(e,fl,e.x,e.gy,110,1400,300,'#fff0c0','#ff6a1a')}
 fin(f,.18)});
// ===== ninja
add2('ninja',1,(e,t,u,f)=>{grade(f,'#080210',.72*clamp(t*8));
 // a blood moon behind, and eight shadows that close in on the target in one breath
 const k=ease(clamp((t-.3)*3.6));g.save();add();glowAt(e.x,e.y-250*u,520*u,520*u,'#a01030',.4*f);g.restore();ball(e.x,e.y-250*u,86*u,'#ff8a8a','#c01a30','#4a0614',f*.9);
 for(let i=0;i<8;i++){const a=i*.785+.2,rr=(300-k*560)*u,x=e.x+Math.cos(a)*rr,y=e.y+Math.sin(a)*rr*.55,face=Math.cos(a)>0?-1:1,al=clamp(t*7)*f*(k>.97?0:1);if(al<=0)continue;
  g.save();g.translate(x,y);g.scale(face*u,u);g.globalAlpha=al;g.fillStyle='#06030a';g.beginPath();g.ellipse(0,-58,18,20,0,0,TAU);g.fill();g.beginPath();g.moveTo(-34,54);g.lineTo(-14,-36);g.lineTo(14,-36);g.lineTo(34,54);g.closePath();g.fill();g.strokeStyle='#ff2d55';g.lineWidth=4;g.beginPath();g.moveTo(-14,-60);g.lineTo(16,-60);g.stroke();for(let j=0;j<3;j++){g.beginPath();g.moveTo(-14,-58+j*3);g.quadraticCurveTo(-48-j*16,-52+j*10,-80-j*22,-40+j*18);g.stroke()}g.strokeStyle='rgba(255,45,85,.55)';g.lineWidth=2.5;g.beginPath();g.moveTo(-34,54);g.lineTo(-14,-36);g.stroke();g.restore();
  if(k>0&&k<.97)blade(e.x+Math.cos(a)*rr*1.0,e.y+Math.sin(a)*rr*.55,e.x+Math.cos(a)*280*u,e.y+Math.sin(a)*170*u,6*u,'#ff2d55','#ffd0d8',f*.7*k)}
 if(k>=.97){const s=t-.3-.28;const fl=Math.max(0,s);for(let i=0;i<8;i++){const a=i*.785+.2+Math.PI;blade(e.x-Math.cos(a)*620*u,e.y-Math.sin(a)*400*u,e.x+Math.cos(a)*620*u,e.y+Math.sin(a)*400*u,(24-clamp(fl*3)*18)*u,'#ff2d55','#ffffff',f*clamp(1-fl*1.6))}
  flare(e,fl,'#ff2d55','#ffd8e0',1.2);wave(e.x,e.y,fl/.8,700*u,u,1,'#ffd0d8');wave(e.x,e.gy,fl/.8,620*u,u,.26,'#ff2d55');if(fl<.07)night('#ffffff',(.07-fl)*9);floor(e,fl,'#ff2d55',6,26,300,.4);sp(e,fl,90,'#ff2d55',1500,4,{core:'#ffd0d8'});
  for(let i=0;i<34;i++){const q=clamp(fl*.8+R(i)*0);const x=e.x+(R(i+1)-.5)*700*u+Math.sin(t*3+i)*30*u,y=e.y-300*u+((R(i+2)+t*.35)%1)*620*u;g.save();g.translate(x,y);g.rotate(t*4+i);A(f*.8);g.fillStyle=i%2?'#ff8aa0':'#ff4a70';g.beginPath();g.ellipse(0,0,9*u,4*u,0,0,TAU);g.fill();g.restore()}}
 fin(f,.15)});
add2('ninja',2,(e,t,u,f)=>{const d=e.d,reach=ease(clamp(t*3.2));grade(f,'#140400',.58*clamp(t*8));
 // a dragon of fire poured down the line of fire: fed from behind, flaring wider as it goes
 const x0=e.x-d*480*u,L=(480+640)*u*reach;g.save();add();glowAt(e.x+d*80*u,e.y,(500+t*150)*u,(200)*u,'#ff5a1f',.55*f);g.restore();
 for(let i=0;i<34;i++){const q=i/33,s=q*reach,x=x0+d*L*s,y=e.y+Math.sin(q*9-t*12)*42*u*q,r=(30+q*64)*u,ag=clamp(q*.5+t*.25);if(q>reach)continue;flame(x,y,r,ag,.78*f,i);flame(x,y+Math.sin(t*20+i)*12*u,r*.6,ag*.6,.7*f,i+50)}
 g.save();add();for(let i=0;i<34;i+=2){const q=i/33*reach,x=x0+d*L*q,y=e.y+Math.sin(i/33*9-t*12)*42*u*(i/33);glowAt(x,y,(46+i*3)*u,(46+i*3)*u,i%3?'#ff8a14':'#ffe27a',.35*f)}g.restore();
 const hx=x0+d*L,hy=e.y+Math.sin(9-t*12)*42*u*reach;g.save();g.translate(hx,hy);g.scale(d*u,u);g.globalAlpha=f;g.fillStyle=shade(0,-70,0,70,[[0,'#ffcf5a'],[.5,'#e8440c'],[1,'#7a1004']]);g.beginPath();g.moveTo(-30,-58);g.quadraticCurveTo(70,-84,150,-36);g.lineTo(164,-10);g.quadraticCurveTo(80,0,56,6);g.quadraticCurveTo(90,38,138,56);g.quadraticCurveTo(40,84,-30,60);g.fill();g.strokeStyle='#ffe9b0';g.lineWidth=5;g.beginPath();g.moveTo(-10,-60);g.quadraticCurveTo(-60,-120,-120,-96);g.moveTo(24,-70);g.quadraticCurveTo(10,-130,-30,-140);g.stroke();g.restore();g.save();add();glowAt(hx+d*60*u,hy-24*u,30*u,30*u,'#ffffff',f);glowAt(hx+d*60*u,hy-24*u,90*u,90*u,'#ffd23f',.7*f);g.restore();
 if(t>.28){const s=t-.28;flare(e,s,'#ff5a1f','#ffd870',1.2);wave(e.x,e.y,s/.8,700*u,u,1,'#ffe0a0');wave(e.x,e.gy,s/.8,640*u,u,.26,'#ff8a4a');warp(e.x,e.y,(100+s*380)*u,90*u,1.06,.8);floor(e,s,'#ff5a1f',10,27,380,.7);smoke(e,s,14,'#2a1810',400,280,.42);sp(e,s,100,'#ffb040',1600,3);embers(e,s,e.x,e.y,90,1300,400,'#fff0c0','#ff5a1f')}
 fin(f,.17)});
// ===== kickboxer
add2('kickbox',1,(e,t,u,f)=>{grade(f,'#000000',.88*clamp(t*9)*clamp((1.45-t)*2.4));
 // the lights go out: one heartbeat on a neon monitor, then the line goes flat
 const sweep=clamp(t*2.1),L=1120*u,beat=t<1?Math.pow(Math.max(0,Math.sin(t*9.5)),12):0,pulse=1+beat*.22;
 const ecg=(x)=>{const m=((x/(u*1000))*5+.5)%1;return(m>.25&&m<.3?-40:m>=.3&&m<.34?190:m>=.34&&m<.4?-240:m>=.4&&m<.45?70:m>=.52&&m<.62?-48*Math.sin((m-.52)/.1*3.14):0)};
 const P=[...Array(120)].map((_,i)=>{const x=(i/119-.5)*L,flat=t>.95?clamp((t-.95)*3):0,v=ecg(x+t*0)*(1-flat);return[e.x+x,e.y+v*u*.9]});
 const cut=Math.max(2,Math.floor(120*sweep));beam(P.slice(0,cut),4.2*u,'#c6ff2a','#f4ffc0',f);g.save();add();const hd=P[cut-1];glowAt(hd[0],hd[1],70*u,70*u,'#c6ff2a',f);glint(hd[0],hd[1],80*u,t*2);g.restore();
 // a neon heart that beats with it
 const hx=e.x,hy=e.y-270*u,hs=70*u*pulse,H=[...Array(40)].map((_,i)=>{const a=i/39*TAU;return[hx+16*Math.pow(Math.sin(a),3)*hs/16*1.2,hy-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*hs/16*1.2]});beam(H,3.4*u,'#c6ff2a','#f4ffc0',f*(t<1?1:clamp(1.3-t)));g.save();add();glowAt(hx,hy,hs*2.4,hs*2.4,'#c6ff2a',(.2+beat*.5)*f);g.restore();
 if(t<.28){flare(e,t,'#c6ff2a','#ffffff',1.1);night('#ffffff',clamp(1-t*9)*.7)}if(beat>.5){wave(e.x,e.y,(t%.66)/.66,520*u,u,1,'#c6ff2a')}
 sp(e,t,50,'#c6ff2a',1300,5);fin(f,.17)});
add2('kickbox',2,(e,t,u,f)=>{const d=e.d,x0=e.x+d*(t*2000-940)*u;grade(f,'#080600',.55*clamp(t*8));
 // an express: shaded steel, lit windows, a headlamp throwing a beam, blurred wheels on rails that spit sparks
 for(const o of[0,34])beam([[e.x-720*u,e.gy+o*u],[e.x+720*u,e.gy+o*u]],3*u,'#9aa2b4','#ffffff',f*.6);
 const car=(cx,head)=>{g.save();g.translate(cx,e.gy-10*u);g.scale(d*u,u);g.globalAlpha=f;g.fillStyle=shade(0,-130,0,10,[[0,head?'#ff7a2a':'#6a7288'],[.45,head?'#c8440c':'#2a3040'],[1,'#10141c']]);g.beginPath();g.moveTo(-100,0);g.lineTo(-100,-118);g.lineTo(head?64:100,-118);if(head){g.quadraticCurveTo(122,-100,140,-30)}else g.lineTo(100,0);g.lineTo(head?140:100,0);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.18)';g.fillRect(-98,-116,190,5);g.fillStyle='#ffd23f';g.fillRect(-100,-52,head?240:200,7);
  for(let j=0;j<4;j++){g.fillStyle=shade(0,-100,0,-62,[[0,'#fff2b8'],[1,'#e8a838']]);g.fillRect(-86+j*44,-100,32,38)}g.fillStyle='#0a0a0e';for(const wx of[-62,50])g.beginPath(),g.arc(wx,-6,19,0,TAU),g.fill();g.restore();
  g.save();A(f*.5);g.strokeStyle='#cfd4e0';g.lineWidth=3*u;for(const wx of[-62,50]){g.beginPath();g.arc(cx+d*wx*u,e.gy-16*u,14*u,t*60,t*60+2.2);g.stroke()}g.restore()};
 for(let i=3;i>=1;i--)car(x0-d*i*215*u-100*u*0,0);car(x0,1);
 g.save();add();const bx=x0+d*140*u,by=e.gy-92*u;g.fillStyle=shade(bx,0,bx+d*620*u,0,[[0,'rgba(255,244,200,.6)'],[1,'rgba(255,244,200,0)']]);g.globalAlpha=f;g.beginPath();g.moveTo(bx,by);g.lineTo(bx+d*620*u,by-130*u);g.lineTo(bx+d*620*u,by+60*u);g.fill();glowAt(bx,by,90*u,90*u,'#fff4c0',f);glint(bx,by,120*u,t);g.restore();
 for(let i=0;i<8;i++){const x=x0-d*i*60*u;puffAt(x,e.gy-(180+i*22)*u,(24+i*7)*u,'#e8ecff',.5*f*(1-i/9),i+t,i,.9)}
 sp(e,Math.min(t,.6),30,'#ffb040',700,8,{x:x0,y:e.gy,dir:d>0?3.5:-.36,cone:.9,grav:1200,life:.5});
 const hit=t-.47;if(hit>0){flare(e,hit,'#ff8a1f','#ffe2b0',1.3);wave(e.x,e.y,hit/.8,700*u,u,1,'#ffe2b0');wave(e.x,e.gy,hit/.8,640*u,u,.26,'#ff8a1f');floor(e,hit,'#ff8a1f',10,28,380,.6);sp(e,hit,100,'#ffb040',1700,3);smoke(e,hit,10,'#4a4038',360,180,.34)}
 fin(f,.14)});
// ===== wing chun
add2('wingchun',1,(e,t,u,f)=>{const d=e.d;grade(f,'#02101a',.55*clamp(t*8));
 // chain: three strands of linked steel, each link lit and shaded, with the fists that drive them
 for(let c=0;c<3;c++){for(let i=0;i<20;i++){const q=clamp(t*4.2-i*.07);if(!q)continue;const x=e.x+d*(i*38-340)*u,y=e.y+((c-1)*82+Math.sin(t*22+i*.8+c)*16)*u,horiz=i%2,rx=(horiz?28:12)*u,ry=(horiz?12:20)*u;g.save();g.translate(x,y);g.globalAlpha=f*clamp(q*2);g.strokeStyle=shade(-rx,-ry,rx,ry,[[0,'#f4fbff'],[.4,'#7fb4d0'],[1,'#1a3a50']]);g.lineWidth=7*u;g.beginPath();g.ellipse(0,0,rx,ry,0,0,TAU);g.stroke();g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=2*u;g.beginPath();g.ellipse(0,0,rx,ry,0,3.6,4.9);g.stroke();g.restore();if(q<.4){g.save();add();glowAt(x,y,34*u,34*u,'#7fe3ff',(.4-q)*2*f);g.restore()}}}
 // phantom fists: many hands, one centreline
 for(let i=0;i<46;i++){const s=t-i*.011;if(s<=0||s>.55)continue;const y=e.y+((i*37%11)-5)*20*u,xx=e.x-d*(430-clamp(s*10)*400)*u;blade(xx-d*160*u,y,xx,y,(6+(i%3)*3)*u,'#7fe3ff','#ffffff',f*(1-s*1.8));if(s<.12){g.save();add();glowAt(xx,y,(30+(i%4)*10)*u,(30+(i%4)*10)*u,'#ffffff',(1-s/.12)*.6*f);g.restore()}}
 if(t>.45){const s=t-.45;flare(e,s,'#7fe3ff','#ffffff',1.1);wave(e.x,e.y,s/.8,660*u,u,1,'#ffffff');wave(e.x,e.gy,s/.8,600*u,u,.26,'#7fe3ff');floor(e,s,'#7fe3ff',6,29,320,.5);sp(e,s,80,'#bff4ff',1500,3)}
 sp(e,t,40,'#7fe3ff',1100,12);fin(f,.17)});
add2('wingchun',2,(e,t,u,f)=>{const k=ease(clamp(t*3));grade(f,'#0e0a00',.6*clamp(t*8));
 // one line down the centre of everything, and chevrons of light folded in on it from both sides
 g.save();add();const hh=470*u*k;g.fillStyle=shade(e.x-90*u,0,e.x+90*u,0,[[0,'rgba(255,210,63,0)'],[.5,'rgba(255,248,208,.55)'],[1,'rgba(255,210,63,0)']]);g.globalAlpha=f;g.fillRect(e.x-90*u,e.y-hh,180*u,hh*2);g.restore();
 beam([[e.x,e.y-hh],[e.x,e.y+hh]],5*u*(1-clamp(t-.8)),'#ffd23f','#fff8d0',f);
 for(let i=0;i<6;i++){const q=ease(clamp(t*3-i*.25)),dd=(400-q*350+i*26)*u,h=(190-i*26)*u;for(const s of[-1,1])beam([[e.x+s*dd,e.y-h],[e.x+s*(dd-70*u),e.y],[e.x+s*dd,e.y+h]],(5-i*.4)*u,i%2?'#ffd23f':'#7fe3ff','#ffffff',f*clamp(q*2)*.9)}
 flare(e,t,'#ffd23f','#fff8d0',1.1);wave(e.x,e.y,t/.8,640*u,u,1,'#fff8d0');for(const s of[-1,1])blade(e.x,e.y,e.x+s*(300+t*700)*u,e.y,12*u,'#ffd23f','#ffffff',f*clamp(1-t*1.3));
 wave(e.x,e.gy,t/.8,600*u,u,.26,'#ffd23f');floor(e,t,'#ffd23f',6,30,320,.5);sp(e,t,80,'#ffd23f',1500,4,{core:'#ffffff'});fin(f,.17)});
// ===== lucha libre
add2('lucha',1,(e,t,u,f)=>{const C=['#ff3ec8','#ffd23f','#3affd8','#4c8cff'];grade(f,'#10041a',.55*clamp(t*8));
 // coloured follow-spots and a ring of pyro
 g.save();add();for(let i=0;i<4;i++){const s=i%2?1:-1,sx=e.x+s*(380+i*40)*u,tx=e.x+Math.sin(t*3+i*1.7)*120*u;g.fillStyle=shade(0,-40,0,e.gy,[[0,C[i]+'88'],[1,C[i]+'10']]);g.globalAlpha=f*.5;g.beginPath();g.moveTo(sx-14*u,-40);g.lineTo(sx+14*u,-40);g.lineTo(tx+110*u,e.gy);g.lineTo(tx-110*u,e.gy);g.fill()}g.restore();
 for(let k=0;k<5;k++){const s=t-.04-k*.1;if(s<=0||s>1.1)continue;const cx=e.x+(k-2)*140*u,cy=e.y-(110+k%2*130)*u,c=C[k%4];g.save();add();glowAt(cx,cy,(180+s*110)*u,(180+s*110)*u,c,clamp(1-s*1.5)*.55);for(let i=0;i<54;i++){const a=i/54*TAU+R(i+k)*.1,v=(220+R(i+k*9)*260)*u,dd=(1-Math.exp(-3*s))/3,pd=(1-Math.exp(-3*Math.max(0,s-.03)))/3,px=cx+Math.cos(a)*v*dd,py=cy+Math.sin(a)*v*dd+520*u*s*s*.5,qx=cx+Math.cos(a)*v*pd,qy=cy+Math.sin(a)*v*pd+520*u*Math.max(0,s-.03)**2*.5;streak([px,py],[qx,qy],4*u,c,clamp(1.1-s));streak([px,py],[qx,qy],1.4*u,'#ffffff',clamp(1.1-s))}g.restore()}
 for(let i=0;i<60;i++){const q=(R(i)+t*.45)%1,x=e.x+(R(i+1)-.5)*760*u+Math.sin(t*4+i)*24*u,y=e.y-360*u+q*640*u,sz=(5+R(i+2)*7)*u;g.save();g.translate(x,y);g.rotate(t*7+i);g.scale(Math.cos(t*10+i),1);A(f);g.fillStyle=C[i%4];g.fillRect(-sz,-sz*.5,sz*2,sz);g.restore()}
 flare(e,t,'#ff3ec8','#ffe25a',1.2);wave(e.x,e.y,t/.8,680*u,u,1,'#ffe25a');wave(e.x,e.gy,t/.8,620*u,u,.26,'#ff3ec8');floor(e,t,'#ff3ec8',8,31,340,.5);smoke(e,t,10,'#3a1a48',340,200,.3);sp(e,t,70,'#ffe25a',1500,6);fin(f,.17)});
add2('lucha',2,(e,t,u,f)=>{const gap=ease(clamp((t-.3)*3))*200*u;grade(f,'#021410',.55*clamp(t*8));
 // the mask, split down the middle: brushed blue, gold trim, cut eyes
 for(const s of[-1,1]){g.save();g.translate(e.x+s*gap,e.y-60*u+t*t*70*u);g.rotate(s*gap/(600*u));g.scale(u,u);g.globalAlpha=f;
  g.fillStyle=shade(0,-180,s*130,190,[[0,'#6a9cff'],[.45,'#1f48c8'],[1,'#0a1a60']]);g.beginPath();g.moveTo(0,-176);g.quadraticCurveTo(s*108,-146,s*128,-10);g.quadraticCurveTo(s*98,112,s*54,150);g.lineTo(0,186);g.lineTo(s*14,96);g.lineTo(-s*6,22);g.lineTo(s*18,-62);g.closePath();g.fill();
  g.strokeStyle='#ffd23f';g.lineWidth=8;g.stroke();g.fillStyle='#0a0a10';g.beginPath();g.moveTo(s*28,-50);g.quadraticCurveTo(s*100,-76,s*96,-10);g.quadraticCurveTo(s*60,-8,s*28,-30);g.fill();g.strokeStyle='#ffd23f';g.lineWidth=4;g.stroke();g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.moveTo(s*10,-160);g.quadraticCurveTo(s*80,-134,s*104,-60);g.lineTo(s*70,-70);g.quadraticCurveTo(s*50,-120,s*10,-140);g.fill();g.restore()}
 g.save();add();const crack=clamp(1-t*1.4);g.fillStyle=shade(e.x-60*u,0,e.x+60*u,0,[[0,'rgba(58,255,216,0)'],[.5,'rgba(230,255,250,.95)'],[1,'rgba(58,255,216,0)']]);g.globalAlpha=f;g.fillRect(e.x-40*u,e.y-300*u,80*u,600*u*Math.min(1,t*6));glowAt(e.x,e.y,(250+t*220)*u,(250+t*220)*u,'#3affd8',.6*f*crack);g.restore();
 for(let i=0;i<22;i++){const[x,y]=toss(e,t,i+80,900),sz=(12+R(i)*22)*u,a=t*(R(i+1)-.5)*24;g.save();g.translate(x,y);g.rotate(a);A(f);g.fillStyle=shade(-sz,0,sz,0,[[0,'#8ab4ff'],[1,'#10286a']]);g.beginPath();g.moveTo(-sz,sz*.6);g.lineTo(0,-sz);g.lineTo(sz*.7,sz*.4);g.fill();g.strokeStyle='#ffd23f';g.lineWidth=2*u;g.stroke();g.restore()}
 flare(e,t,'#3affd8','#d0fff4',1.1);wave(e.x,e.y,t/.8,640*u,u,1,'#d0fff4');wave(e.x,e.gy,t/.8,600*u,u,.26,'#3affd8');floor(e,t,'#3affd8',8,32,320,.5);sp(e,t,80,'#8ffff0',1500,5);fin(f,.17)});
// ===== qigong
add2('qigong',1,(e,t,u,f)=>{const r=ease(clamp(t*2.6))*230*u;grade(f,'#00100c',.55*clamp(t*8));
 g.save();add();glowAt(e.x,e.y,r*2.6,r*2.6,'#35e0b0',.5*f);g.restore();
 // the diagram of heaven and earth, turning in the air: a lit disc, two lobes, two seeds
 g.save();g.translate(e.x,e.y);g.rotate(t*3.2);g.scale(1,1);A(f*.95);g.fillStyle=shade(-r,-r,r,r,[[0,'#ffffff'],[1,'#bfeedd']]);g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.fillStyle=shade(-r,-r,r,r,[[0,'#0e3a30'],[1,'#02100c']]);g.beginPath();g.arc(0,0,r,0,3.1416);g.arc(-r/2,0,r/2,3.1416,TAU);g.arc(r/2,0,r/2,3.1416,0,true);g.fill();g.fillStyle='#ffffff';g.beginPath();g.arc(-r/2,0,r/7,0,TAU);g.fill();g.fillStyle='#02100c';g.beginPath();g.arc(r/2,0,r/7,0,TAU);g.fill();g.strokeStyle='rgba(53,224,176,.9)';g.lineWidth=4*u;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke();g.restore();
 halo(e.x,e.y,r*1.04,r*1.04,4*u,'#35e0b0',f);halo(e.x,e.y,r*1.5,r*1.5,2.5*u,'#bfffe8',f*.7);
 // the eight trigrams: broken and unbroken bars around the rim, each glowing
 for(let i=0;i<8;i++){const a=-t*1.8+i*.785;g.save();g.translate(e.x+Math.cos(a)*(r+54*u),e.y+Math.sin(a)*(r+54*u));g.rotate(a+1.57);for(let j=0;j<3;j++){const on=(i>>j)&1,y=(j-1)*16*u;g.save();add();for(const[w,c,al]of[[16,'#35e0b0',.2],[8,'#35e0b0',.5],[3.6,'#eafff8',1]]){g.globalAlpha=f*al;g.strokeStyle=c;g.lineWidth=w*u*.5;g.beginPath();if(on){g.moveTo(-26*u,y);g.lineTo(26*u,y)}else{g.moveTo(-26*u,y);g.lineTo(-6*u,y);g.moveTo(6*u,y);g.lineTo(26*u,y)}g.stroke()}g.restore()}g.restore()}
 for(let k=0;k<4;k++){const q=clamp((t-k*.08)*1.8);if(q>0&&q<1)halo(e.x,e.y,ease(q)*(280+k*90)*u,ease(q)*(280+k*90)*u,4*u,'#8affd8',(1-q)*f*.8)}
 flare(e,t,'#35e0b0','#e0fff4',1.1);wave(e.x,e.y,t/.9,700*u,u,1,'#e0fff4');wave(e.x,e.gy,t/.8,620*u,u,.26,'#35e0b0');floor(e,t,'#35e0b0',6,33,320,.5);sp(e,t,70,'#8affd8',1400,5);fin(f,.17)});
add2('qigong',2,(e,t,u,f)=>{const d=e.d,s=t*1900,pt=dd=>[e.x+d*(dd-540)*u,e.y+Math.sin(dd/150)*110*u];grade(f,'#000c1a',.58*clamp(t*8));
 // a cannon of blue fire, with a dragon carried in it: lit scales, a mane, bright eyes
 const bp=[...Array(60)].map((_,i)=>pt(Math.min(s,i*1500/59)));beam(bp,(16+Math.sin(t*20)*3)*u,'#39a8ff','#eaffff',f*clamp(1.6-t*.9));
 g.save();add();glowAt(e.x,e.y,520*u,170*u,'#39a8ff',.5*f);g.restore();
 for(let i=0;i<34;i++){const dd=s-(33-i)*34;if(dd<0)continue;const[x,y]=pt(dd),r=(11+i*1.2)*u;ball(x,y,r,'#e0ffff','#2f9aff','#0a3a8a',f);if(i%3==0){const[nx,ny]=pt(dd+4),a=Math.atan2(ny-y,nx-x);g.save();g.translate(x,y);g.rotate(a);A(f);g.fillStyle='#bff4ff';g.beginPath();g.moveTo(-3*u,-r);g.lineTo(5*u,-r*1.9);g.lineTo(10*u,-r);g.fill();g.restore()}}
 if(s>0){const[hx,hy]=pt(s),[nx,ny]=pt(s+6),a=Math.atan2(ny-hy,nx-hx);g.save();g.translate(hx,hy);g.rotate(a);g.scale(u,u);A(f);g.fillStyle=shade(0,-40,0,40,[[0,'#e8ffff'],[.5,'#3aa6ff'],[1,'#0a3a8a']]);g.beginPath();g.moveTo(-24,-32);g.quadraticCurveTo(30,-44,92,-14);g.lineTo(100,8);g.quadraticCurveTo(40,6,22,14);g.quadraticCurveTo(50,38,76,40);g.quadraticCurveTo(10,52,-24,36);g.fill();g.strokeStyle='#e8ffff';g.lineWidth=4;g.beginPath();g.moveTo(-10,-30);g.quadraticCurveTo(-48,-68,-90,-52);g.moveTo(14,-34);g.quadraticCurveTo(4,-74,-26,-84);g.stroke();g.restore();g.save();add();glowAt(hx+Math.cos(a)*34*u,hy+Math.sin(a)*34*u-10*u,16*u,16*u,'#ffffff',f);glowAt(hx,hy,150*u,150*u,'#39a8ff',.6*f);g.restore()}
 if(t>.4){const h=t-.4;flare(e,h,'#39a8ff','#eaffff',1.3);wave(e.x,e.y,h/.8,740*u,u,1,'#eaffff');wave(e.x,e.gy,h/.8,660*u,u,.26,'#39a8ff');warp(e.x,e.y,(80+h*500)*u,80*u,1.08,.8);floor(e,h,'#39a8ff',10,34,400,.7);sp(e,h,100,'#8acfff',1700,3);smoke(e,h,8,'#2a3a5a',340,160,.3)}
 fin(f,.19)});
// ===== solar
add2('solar',1,(e,t,u,f)=>{const k=clamp(t/.5),b=clamp((t-.5)*3);grade(f,'#140a00',.55*clamp(t*8));
 // a star folds in, then goes off: corona, flares, rings of orbiting worlds, then the shell
 const cx=e.x,cy=e.y,s0=(26+k*50+b*220)*u;g.save();add();glowAt(cx,cy,s0*5,s0*5,'#ffb000',.7*f*(1-b*.5));g.restore();
 for(let i=0;i<5;i++){const rr=(95+i*58)*u*(1-k*.9)+b*(200+i*90)*u,a=t*(9-i)+i*2,al=f*(1-b*.7);halo(cx,cy,rr,rr*.4,3*u,'#ffd23f',al*.8);const x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr*.4;ball(x,y,(11+i*2.4)*u,'#ffffff',['#ff6a2a','#4cc3ff','#c8a060','#63d348','#e0405a'][i],'#201008',al)}
 for(let i=0;i<22;i++){const a=i/22*TAU+t*.8,L=(1.4+R(i)*1.6)*s0*(1+Math.sin(t*9+i)*.08);g.save();add();g.fillStyle='#ffd23f';g.globalAlpha=f*.7*(1-b*.5);needle(cx+Math.cos(a)*s0*1.1,cy+Math.sin(a)*s0*1.1,cx+Math.cos(a)*(s0+L*.9),cy+Math.sin(a)*(s0+L*.9),(10-R(i)*5)*u);g.restore()}
 for(let i=0;i<5;i++){const a=i*1.25+t*.5,P=[...Array(18)].map((_,j)=>{const q=j/17;return[cx+Math.cos(a+q*.7)*s0*(1+Math.sin(q*3.14)*.9),cy+Math.sin(a+q*.7)*s0*(1+Math.sin(q*3.14)*.9)]});beam(P,5*u,'#ff8a14','#ffe9a0',f*.8*(1-b*.4))}
 orb(cx,cy,s0*.82,'#ff8a14',b?'#fff6c0':'#ffd23f',f,t);
 if(b>0){const s=t-.5;flare(e,s,'#ffb000','#fffbe8',1.5);if(s<.12)night('#fff6d0',(.12-s)*7);wave(cx,cy,s/.9,900*u,u,1,'#fffbe8');wave(cx,cy,(s-.12)/.9,760*u,u,1,'#ffd23f');wave(e.x,e.gy,s/.9,760*u,u,.26,'#ffb000');warp(cx,cy,(100+s*600)*u,100*u,1.1,1);floor(e,s,'#ffb000',14,35,440,.8);smoke(e,s,12,'#3a2410',420,240,.38);embers(e,s,cx,cy,120,1700,70,'#fffbe8','#ff8a14');sp(e,s,80,'#ffd23f',1700,3)}
 fin(f,.2)});
add2('solar',2,(e,t,u,f)=>{const q=ease(clamp(t/.45)),r=(150+Math.sin(t*30)*7)*u,y=e.gy-660*u*(1-q);grade(f,'#140800',.5*clamp(t*8));
 // noon comes down: a disc with a rayed crown, and a pillar of white heat under it
 g.save();add();g.fillStyle=shade(0,y,0,e.gy,[[0,'rgba(255,246,192,.7)'],[1,'rgba(255,200,60,.25)']]);g.globalAlpha=f*(.4+q*.5);g.fillRect(e.x-r*.85,y,r*1.7,e.gy-y);glowAt(e.x,y,r*5,r*5,'#ffd23f',.7*f);g.restore();
 for(let i=0;i<32;i++){const a=i*.196+t*1.8,L=r*(1.35+R(i)*.55+Math.sin(t*8+i)*.08);g.save();add();g.fillStyle=i%2?'#ffd23f':'#ffe9a0';g.globalAlpha=f*.85;needle(e.x+Math.cos(a)*r*.96,y+Math.sin(a)*r*.96,e.x+Math.cos(a)*L*1.5,y+Math.sin(a)*L*1.5,(12-R(i)*5)*u);g.restore()}
 orb(e.x,y,r,'#ffb020','#fffbe0',f,t);halo(e.x,y,r*1.55,r*1.55,3*u,'#fff0a0',f*.8);halo(e.x,y,r*2.1,r*2.1,2*u,'#ffd23f',f*.5);
 if(q>=1){const s=t-.45;flare(e,s,'#ffd23f','#ffffff',1.4);if(s<.1)night('#fff8d8',(.1-s)*7);wave(e.x,e.gy,s/.9,820*u,u,.26,'#ffe9a0');wave(e.x,e.gy-60*u,s/.9,720*u,u,1,'#ffffff');warp(e.x,e.gy,(120+s*600)*u,100*u,1.08,.3);for(let i=-6;i<=6;i++){const dist=Math.abs(i),k=ease(clamp((s-dist*.015)*5));blade(e.x+i*52*u,e.gy,e.x+i*52*u+i*6*u,e.gy-(200+R(i+8)*280)*u*k,(18-dist)*u,'#ffd23f','#ffffff',f*clamp(1-s*1.2))}floor(e,s,'#ffd23f',16,36,460,.8);smoke(e,s,10,'#5a4018',380,200,.28);sp(e,s,100,'#ffe27a',1700,3,{dir:-1.57,cone:2.6})}
 fin(f,.2)});
// ===== storm
add2('storm',1,(e,t,u,f)=>{grade(f,'#04021a',.7*clamp(t*9));
 // black cloud, six drums of the thunder god in a ring, and a bolt from each rim to the target
 for(let i=0;i<22;i++)puffAt(e.x+(R(i)-.5)*900*u,e.y-330*u+R(i+1)*70*u,(110+R(i+2)*90)*u,'#1a1630',.55*f*clamp(t*4),i,i,.7);
 for(let i=0;i<6;i++){const a=i*1.047-1.57,x=e.x+Math.cos(a)*280*u,y=e.y+Math.sin(a)*230*u,s=t-i*.1;if(s<0)continue;const k=1+Math.max(0,.15-s)*3;
  g.save();g.translate(x,y);g.scale(k*u,k*u);g.globalAlpha=f*clamp(1.3-t*.8);g.fillStyle=shade(-60,-60,60,60,[[0,'#d8523a'],[1,'#5a0e08']]);g.beginPath();g.arc(0,0,58,0,TAU);g.fill();g.fillStyle=shade(-44,-44,44,44,[[0,'#fff0cc'],[1,'#c8a870']]);g.beginPath();g.arc(0,0,44,0,TAU);g.fill();g.fillStyle='#1a1030';for(let j=0;j<3;j++){g.save();g.rotate(j*2.09+s*8);g.beginPath();g.arc(0,-18,12,0,TAU);g.fill();g.restore()}g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=3;g.beginPath();g.arc(0,0,56,3.6,4.9);g.stroke();g.restore();
  if(s<.32){const lt=Math.floor(t*40);zap(boltPath(x,y,e.x,e.y,70*u,i*13+lt*3),1.1*u,'#a89cff',clamp(1-s*3)*f);g.save();add();glowAt(x,y,120*u,120*u,'#a89cff',clamp(1-s*3)*.7);g.restore()}}
 if(t>.1){const s=t-.1;if(s<.07)night('#e8e4ff',(.07-s)*9);flare(e,s,'#9b8cff','#ffffff',1.2);for(let j=0;j<8;j++){const lt=Math.floor(t*34+j*7),a=j/8*TAU+R(lt)*.4,L=(160+R(lt+j)*340)*u*clamp(s*9);zap(boltPath(e.x,e.y,e.x+Math.cos(a)*L,e.y+Math.sin(a)*L*.8,36*u,j*19+lt*5),u,'#9b8cff',f*(R(lt+j*3)>.25?1:.15)*clamp(1.1-s*1.2))}
  wave(e.x,e.y,s/.9,720*u,u,1,'#e8e4ff');wave(e.x,e.gy,s/.9,660*u,u,.26,'#9b8cff');floor(e,s,'#9b8cff',8,37,380,.6);sp(e,s,80,'#b9a8ff',1600,4,{core:'#ffffff'})}
 for(let i=0;i<70;i++){const x=((R(i)+t*.4)%1)*W*1.4-W*.2,y=((R(i+1)*3+t*1.9)%1)*H*1.2-H*.1;stroke([[x,y],[x-8*u,y+26*u]],1.2*u,'#bfc8ff',f*.35)}
 fin(f,.17)});
add2('storm',2,(e,t,u,f)=>{const d=e.d,L=ease(clamp(t*5))*1100*u,fr=Math.floor(t*30);grade(f,'#02061a',.68*clamp(t*9));
 // a kick that is the bolt: a trunk across the stage, branches, and a thunderclap behind
 const trunk=boltPath(e.x-d*520*u,e.y-(40)*u,e.x-d*520*u+d*L,e.y+6*u,70*u,fr*7);const cut=Math.floor(trunk.length*clamp(L/(1100*u)));
 if(t<1.1){zap(trunk.slice(0,Math.max(2,cut)),2.2*u,'#4fd8ff',f*clamp(1.3-t));for(let b=0;b<7;b++){const bi=Math.floor((b+1)/8*cut);if(bi<1||bi>=trunk.length)continue;const bp=trunk[bi],sg=b%2?1:-1;zap(boltPath(bp[0],bp[1],bp[0]+d*(60+R(b+fr)*140)*u,bp[1]+sg*(160+R(b)*260)*u,40*u,b*11+fr*3),.8*u,'#4fd8ff',f*clamp(1.2-t)*(R(fr+b)>.2?1:.2))}}
 if(t>.18){const s=t-.18;if(s<.08)night('#e8fbff',(.08-s)*10);flare(e,s,'#4fd8ff','#e8fbff',1.3);zap(boltPath(e.x,-60*u,e.x,e.y,80*u,fr*3),2.6*u,'#4fd8ff',f*clamp(1-s*1.6));
  wave(e.x,e.y,s/.9,760*u,u,1,'#e8fbff');wave(e.x,e.gy,s/.9,680*u,u,.26,'#4fd8ff');warp(e.x,e.gy,(100+s*500)*u,80*u,1.08,.3);floor(e,s,'#4fd8ff',12,38,420,.7);smoke(e,s,10,'#1a2a3a',380,200,.34);sp(e,s,100,'#8ae8ff',1800,3,{core:'#ffffff'});
  for(let i=0;i<30;i++){const x=e.x+(R(i)-.5)*(160+s*700)*u,h=clamp(s*9)*(40+R(i+1)*180)*u;blade(x,e.gy,x+(x-e.x)*.2,e.gy-h,(4+R(i+2)*6)*u,'#4fd8ff','#ffffff',f*clamp(1-s*1.1))}}
 fin(f,.19)});
// ===== ember
add2('ember',1,(e,t,u,f)=>{const h=ease(clamp(t*3))*620*u;grade(f,'#140200',.6*clamp(t*8));
 g.save();add();glowAt(e.x,e.gy,520*u,100*u,'#ff4a0a',.8*f);glowAt(e.x,e.gy-h*.5,260*u,h*.8,'#ff6a14',.35*f);g.restore();
 // three pillars of flame, cooling from white at the base to dark red at the crown
 for(const[ox,sc]of[[-130,.75],[0,1.1],[130,.75]]){for(let j=0;j<30;j++){const q=j/29,y=e.gy-q*h*sc,w=(70-q*34)*u*sc;flame(e.x+ox*u+Math.sin(t*18+j*.8+ox)*22*u*q,y,w,q*.85+t*.15,.7*f,j+ox)}}
 g.save();add();for(let j=0;j<16;j++){const q=j/15;glowAt(e.x,e.gy-q*h*1.1,(60-q*30)*u,(60-q*30)*u,'#fff0a0',.35*f*(1-q))}g.restore();
 if(t>.08){const s=t-.08;flare(e,s,'#ff4a0a','#ffd870',1.3);wave(e.x,e.gy,s/.9,720*u,u,.26,'#ff8a4a');wave(e.x,e.y,s/.9,640*u,u,1,'#ffe9b0');warp(e.x,e.y-h*.4,(80+s*460)*u,100*u,1.07,1.2);floor(e,s,'#ff4a0a',12,39,400,.8);smoke(e,s,14,'#2a1410',360,340,.46);sp(e,s,100,'#ffb040',1700,3,{dir:-1.57,cone:2.6})}
 embers(e,t,e.x,e.gy,130,1400,500,'#fff0c0','#ff4a0a',-300);fin(f,.18)});
add2('ember',2,(e,t,u,f)=>{const q=ease(clamp(t/.38)),x=e.x-e.d*(1-q)*520*u,y=e.y-(1-q)*460*u,open=1-.5*(1-q);grade(f,'#140400',.58*clamp(t*8));
 // a phoenix: wings as banks of flame feathers, a head and beak, a tail of fire that drags behind
 g.save();add();glowAt(x,y,420*u,360*u,'#ff8a14',.65*f);g.restore();
 for(let j=0;j<30;j++){const s=j/29;flame(x-e.d*(60+s*340)*u*(1-q*.4)+Math.sin(t*14+j)*18*u,y+(80+s*320)*u*(1-q*.3),(54-s*30)*u,s*.9,.62*f*(1-s*.4),j)}
 for(const s of[-1,1])for(let k=0;k<8;k++){const a=-.3-k*.2+Math.sin(t*12)*.12*s,len=(370-k*24)*u*open,bx=x+s*20*u,by=y-30*u+k*6*u;g.save();g.translate(bx,by);g.scale(s,1);g.rotate(a);A(f);g.fillStyle=shade(0,0,len,0,[[0,'#fff0a0'],[.35,'#ffb020'],[.75,'#e8440c'],[1,'#7a1004']]);g.beginPath();g.moveTo(0,-14*u);g.quadraticCurveTo(len*.5,-34*u,len,-6*u);g.quadraticCurveTo(len*.5,16*u,0,14*u);g.fill();g.restore();g.save();add();flame(bx+s*Math.cos(a)*len*.85,by+Math.sin(a)*len*.85*s*s,(40-k*2)*u,k*.1,.5*f,k+s*7);g.restore()}
 ball(x,y+10*u,52*u,'#fff0a0','#ff8a14','#a01a04',f);ball(x+e.d*24*u,y-62*u,32*u,'#fff6c0','#ffb020','#c0300c',f);g.save();g.translate(x+e.d*24*u,y-62*u);g.scale(e.d*u,u);A(f);g.fillStyle='#ffe9a0';g.beginPath();g.moveTo(24,-8);g.lineTo(76,6);g.lineTo(24,14);g.fill();g.fillStyle='#14080a';g.beginPath();g.arc(12,-10,4.5,0,TAU);g.fill();g.strokeStyle='#ffb020';g.lineWidth=7;g.beginPath();g.moveTo(-6,-28);g.quadraticCurveTo(-34,-56,-64,-40);g.stroke();g.restore();
 if(q>=1){const s=t-.38;flare(e,s,'#ff8a14','#fff0a0',1.4);wave(e.x,e.y,s/.9,760*u,u,1,'#fff0c0');wave(e.x,e.gy,s/.9,700*u,u,.26,'#ff8a14');warp(e.x,e.y,(100+s*520)*u,100*u,1.08,1);for(let i=0;i<16;i++){const a=i/16*TAU;flame(e.x+Math.cos(a)*(40+s*420)*u,e.y+Math.sin(a)*(30+s*300)*u-s*60*u,(46+s*50)*u,clamp(s*1.4),.62*f*clamp(1.4-s),i)}floor(e,s,'#ff8a14',12,40,420,.8);smoke(e,s,12,'#2a1410',400,260,.4);sp(e,s,110,'#ffd23f',1800,3)}
 for(let i=0;i<36;i++){const qq=(R(i)+t*.6)%1,fx=e.x+(R(i+1)-.5)*780*u,fy=e.y-340*u+qq*620*u;g.save();g.translate(fx,fy);g.rotate(Math.sin(t*3+i)*1.2);A(f*(1-qq*.6));g.fillStyle=i%3?'#ff9a1a':'#ffe27a';g.beginPath();g.ellipse(0,0,(12+R(i+2)*10)*u,3*u,0,0,TAU);g.fill();g.restore()}
 if(t>.38)embers(e,t-.38,e.x,e.y,90,1500,200,'#fff6d0','#ff8a14');fin(f,.18)});
// ===== void
add2('void',1,(e,t,u,f)=>{const R0=ease(clamp(t*3))*300*u,hold=clamp(1.2-t);
 // time stops: the stage drains of colour, a clock opens in the air and its hands turn back
 night('#0a0a16',.6*clamp(t*9)*f);g.save();g.globalCompositeOperation='saturation';A(.8*clamp(t*8)*f);g.fillStyle='#808080';g.fillRect(-2*W,-2*H,5*W,5*H);g.restore();
 g.save();add();glowAt(e.x,e.y,R0*2.6,R0*2.6,'#7a30ff',.5*f);g.restore();
 for(const[rr,w,al]of[[1,6,1],[.88,2.4,.7],[.5,1.6,.5]])halo(e.x,e.y,R0*rr,R0*rr,w*u,'#a070ff',f*al);
 for(let i=0;i<12;i++){const a=i*.5236-1.5708,major=i%3==0;beam([[e.x+Math.cos(a)*R0*.9,e.y+Math.sin(a)*R0*.9],[e.x+Math.cos(a)*R0*(major?.72:.8),e.y+Math.sin(a)*R0*(major?.72:.8)]],(major?5:2.4)*u,'#a070ff','#ffffff',f)}
 const ha=-1.5708-Math.min(t,.7)*20,ma=-1.5708+Math.min(t,.7)*1.8;beam([[e.x,e.y],[e.x+Math.cos(ha)*R0*.78,e.y+Math.sin(ha)*R0*.78]],5*u,'#c8a0ff','#ffffff',f);beam([[e.x,e.y],[e.x+Math.cos(ma)*R0*.52,e.y+Math.sin(ma)*R0*.52]],8*u,'#a070ff','#ffffff',f);orb(e.x,e.y,16*u,'#7a30ff','#ffffff',f,t);
 // the rift where the world cracks along the clock's lines
 for(let i=0;i<11;i++){const a=i*.571+.2,L=ease(clamp(t*6))*(400+R(i)*140)*u,lt=Math.floor(t*14);zap(boltPath(e.x,e.y,e.x+Math.cos(a)*L,e.y+Math.sin(a)*L*.8,30*u,i*13+lt),1.2*u,'#a070ff',f*hold)}
 flare(e,t,'#7a30ff','#ffffff',1.1);wave(e.x,e.y,t/.9,700*u,u,1,'#d0b0ff');wave(e.x,e.gy,t/.9,620*u,u,.26,'#7a30ff');
 for(let i=0;i<60;i++){const a=R(i)*TAU,q=(R(i+1)+t*.3)%1;g.save();add();glowAt(e.x+Math.cos(a)*q*520*u,e.y+Math.sin(a)*q*340*u,5*u,5*u,'#d0b0ff',(1-q)*f);g.restore()}
 floor(e,t,'#7a30ff',6,41,320,.4);sp(e,t,60,'#b090ff',1300,4);fin(f,.17)});
add2('void',2,(e,t,u,f)=>{const grip=ease(clamp(t*1.8)),s=Math.max(0,t-.5);grade(f,'#04000a',.75*clamp(t*8));
 // an accretion disc, seen edge-on and lit white-hot at the near rim; the light bends over the hole
 const cx=e.x,cy=e.y;g.save();add();glowAt(cx,cy,420*u,150*u,'#8a2acb',.65*f);g.restore();
 for(let i=0;i<9;i++){g.save();g.translate(cx,cy);g.rotate(-.22);const rx=(300-i*26)*u*(1-s*.3),ry=(78-i*8)*u*(1-s*.3);halo(0,0,rx,ry,(11-i)*u,['#5a1aa8','#8a3acb','#b06aff','#e8b0ff','#ffffff'][Math.min(4,Math.floor(i/2))],f*.85,0,TAU);g.restore()}
 g.save();g.translate(cx,cy);g.rotate(-.22);for(let i=0;i<60;i++){const a=i/60*TAU+t*(3+R(i)*3),rr=(120+R(i+1)*170)*u,x=Math.cos(a)*rr,y=Math.sin(a)*rr*.27;g.save();add();glowAt(x,y,(7+R(i+2)*9)*u,(7+R(i+2)*9)*u,i%3?'#d0a0ff':'#ffffff',f*(y>0?1:.5));g.restore()}g.restore();
 // everything within reach is pulled into a spiral
 for(let i=0;i<24;i++){const q=1-((R(i)+t*.5)%1),a=i*2.4+t*(2+q*6),rr=(40+q*340)*u*(1-s*.4),w=(10+R(i+1)*24)*u*(.4+q);const x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr*.5;g.save();g.translate(x,y);g.rotate(a*2);A(f*q);g.drawImage(sprites().stone[i%10].c,-w/2,-w/2,w,w);g.restore()}
 ball(cx,cy,64*u*(1-s*.35),'#2a1040','#04000a','#000000',f);halo(cx,cy,66*u*(1-s*.35),66*u*(1-s*.35),3*u,'#d0a0ff',f);warp(cx,cy,(110+Math.sin(t*5)*8)*u,60*u,1.22,1);
 // grasping arms of shadow
 for(let i=0;i<5;i++){const a=i*1.256+.6,p=(r,b)=>[cx+Math.cos(a+b)*r*u,cy+Math.sin(a+b)*r*u];const P=[p(400,0),p(290-grip*130,.35),p(200-grip*150,.15),p(130-grip*105,.45)];g.save();g.lineCap='round';A(f);g.strokeStyle='#080014';g.lineWidth=26*u;path(P);g.stroke();g.restore();beam(P,3*u,'#8a3acb','#e0c0ff',f*.8)}
 if(s>0){flare(e,s,'#c04cff','#ffffff',1.2);wave(cx,cy,s/.9,760*u,u,1,'#e0c0ff');wave(e.x,e.gy,s/.9,680*u,u,.26,'#c04cff');floor(e,s,'#c04cff',8,42,380,.5);sp(e,s,90,'#d0a0ff',1600,3)}
 fin(f,.16)});
// ===== jiu-jitsu
add2('jiujitsu',1,(e,t,u,f)=>{const k=ease(clamp(t*1.6));grade(f,'#021410',.55*clamp(t*8));
 // the lock goes on: a belt of light coils round the target with static running along it
 g.save();add();glowAt(e.x,e.y,320*u,320*u,'#4fd1a5',.4*f);g.restore();
 for(let w=0;w<3;w++){const P=[...Array(80)].map((_,i)=>{const q=i/79*k,a=q*31+t*8+w*2.09,r=(230-k*140)*u;return[e.x+Math.cos(a)*r,e.y-150*u+q*270*u+Math.sin(a)*r*.3]});for(const[wd,c]of[[26,'#0a1c14'],[17,'#f4efe4'],[4,'#4fd1a5']]){A(f);g.strokeStyle=c;g.lineWidth=wd*u*(w?.7:1);path(P);g.stroke()}beam(P,2*u,'#4fd1a5','#e0fff2',f*.9)}
 for(let i=0;i<9;i++){const lt=Math.floor(t*26+i*4),q=R(lt+i),a=R(lt+i*3)*TAU,r=(110+q*120)*u*(1-k*.4);zap(boltPath(e.x+Math.cos(a)*r,e.y-120*u+q*200*u,e.x+Math.cos(a+.6)*r,e.y-120*u+q*200*u+30*u,20*u,i*7+lt),.8*u,'#7fffd0',f*(R(lt)>.35?1:.1))}
 for(let i=0;i<24;i++){const a=t*6+i*.9,q=i/24;puffAt(e.x+Math.cos(a)*(250-k*130)*u,e.gy-q*320*u,(34+q*40)*u,'#c8d8d0',.28*f,a,i,.9)}
 if(t>.32){const s=t-.32;flare(e,s,'#4fd1a5','#e0fff2',1.1);wave(e.x,e.y,s/.9,680*u,u,1,'#e0fff2');wave(e.x,e.gy,s/.9,640*u,u,.26,'#4fd1a5');floor(e,s,'#4fd1a5',10,43,360,.6);sp(e,s,70,'#8affd0',1400,3)}
 fin(f,.16)});
add2('jiujitsu',2,(e,t,u,f)=>{const k=ease(clamp(t*2.8));grade(f,'#100a02',.5*clamp(t*8));
 // the mountain: a ridge shouldered up behind the throw, snow on its lit side, rubble running off it
 g.save();A(f*.92);g.fillStyle=shade(0,e.gy-380*u*k,0,e.gy,[[0,'#8a7a62'],[.5,'#5a4a38'],[1,'#2a2018']]);g.beginPath();g.moveTo(e.x-460*u,e.gy);g.lineTo(e.x-170*u,e.gy-270*u*k);g.lineTo(e.x-70*u,e.gy-200*u*k);g.lineTo(e.x+60*u,e.gy-390*u*k);g.lineTo(e.x+200*u,e.gy-240*u*k);g.lineTo(e.x+470*u,e.gy);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.92)';g.beginPath();g.moveTo(e.x+60*u,e.gy-390*u*k);g.lineTo(e.x+16*u,e.gy-322*u*k);g.lineTo(e.x+50*u,e.gy-338*u*k);g.lineTo(e.x+78*u,e.gy-318*u*k);g.lineTo(e.x+112*u,e.gy-334*u*k);g.fill();g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.moveTo(e.x+60*u,e.gy-390*u*k);g.lineTo(e.x+200*u,e.gy-240*u*k);g.lineTo(e.x+470*u,e.gy);g.lineTo(e.x+60*u,e.gy);g.fill();g.restore();
 for(let i=0;i<14;i++){const q=(R(i)+t*.5)%1;puffAt(e.x+(R(i+1)-.5)*760*u,e.gy-q*(90+R(i+2)*120)*u,(50+q*50)*u,SOIL[stage][1],.3*f,i,i,.8)}
 for(let i=0;i<18;i++){const s=t-.1-i*.01;if(s<=0)continue;const x=e.x+(R(i+3)-.5)*320*u,y=e.gy-(300+R(i+4)*120)*u+s*s*1500*u*.5,hit=y>e.gy-10*u;if(hit)continue;const w=(18+R(i+5)*40)*u;g.save();g.translate(x,y);g.rotate(s*(R(i)-.5)*12);A(f);g.drawImage(sprites().stone[i%10].c,-w/2,-w/2,w,w);g.restore()}
 flare(e,t,'#c9a46a','#fff0c8',1.15);wave(e.x,e.gy,t/.9,780*u,u,.26,'#e8d0a0');wave(e.x,e.y,t/.9,640*u,u,1,'#fff0c8');floor(e,t,'#c9a46a',20,44,500,.7);smoke(e,t,16,'#7a6a50',520,200,.42);sp(e,t,60,'#ffd090',1300,3);fin(f,.15)});
// ===== jujutsu
add2('jujutsu',1,(e,t,u,f)=>{const fr=Math.floor(t*30);grade(f,'#0a0004',.6*clamp(t*9));
 // black sparks: each flash lands a moment after the last, drawn in black light with a red edge
 for(let i=0;i<4;i++){const s=t-i*.17;if(s<0||s>.6)continue;const x=e.x+[-130,110,-40,0][i]*u,y=e.y+[-70,30,90,-10][i]*u,k=clamp(s*7),al=clamp(1-s*1.7);
  g.save();add();glowAt(x,y,(200+s*300)*u,(200+s*300)*u,'#ff1430',al*.6);g.restore();
  for(let j=0;j<12;j++){const a=j/12*TAU+R(i*5+j)*.3,L=(70+R(i*9+j)*220)*u*k,P=boltPath(x,y,x+Math.cos(a)*L,y+Math.sin(a)*L,28*u,i*17+j+fr*2);g.save();add();g.strokeStyle='#ff0a2a';g.globalAlpha=al*.35;g.lineWidth=14*u;g.lineJoin=g.lineCap='round';path(P);g.stroke();g.globalAlpha=al;g.lineWidth=5*u;g.strokeStyle='#ff4060';path(P);g.stroke();norm();g.strokeStyle='#000';g.lineWidth=3.2*u;g.globalAlpha=al;path(P);g.stroke();g.restore()}
  g.save();A(al);g.fillStyle='#000';g.beginPath();for(let j=0;j<20;j++){const a=j/20*TAU,r=(j%2?20:60+R(i*3+j)*40)*u*(.7+k*.6);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.fill();g.strokeStyle='#ff1438';g.lineWidth=3*u;g.stroke();g.restore();
  if(s<.1){night('#ffffff',(.1-s)*5*(i==3?1.4:1));warp(x,y,(60+s*1300)*u,50*u,1.1,1)}
  g.save();A(al);g.fillStyle='#fff';g.font=Math.round(46*u)+'px sans-serif';g.textAlign='center';g.shadowColor='#ff1438';g.shadowBlur=18*u;g.fillText(String(i+1),x,y+16*u);g.restore()}
 if(t>.5){const s=t-.5;flare(e,s,'#ff1430','#ffffff',1.2);wave(e.x,e.y,s/.9,720*u,u,1,'#ffb0b8');wave(e.x,e.gy,s/.9,640*u,u,.26,'#ff1430')}
 if(t>.5)floor(e,t-.5,'#ff1430',12,45,380,.6);smoke(e,t,10,'#14060a',320,200,.5);if(t>.2)sp(e,t-.2,80,'#ff1438',1500,3);fin(f,.15)});
add2('jujutsu',2,(e,t,u,f)=>{const r=ease(clamp(t*2.2))*450*u;grade(f,'#08000e',.7*clamp(t*8));
 // the domain: a shell of dark light with ribs, eyes that open in it, and a floor of dread
 g.save();g.globalAlpha=.88*f;const gr=g.createRadialGradient(e.x,e.gy,r*.1,e.x,e.gy,r);gr.addColorStop(0,'#2a0a3a');gr.addColorStop(.7,'#140020');gr.addColorStop(1,'#08000e');g.fillStyle=gr;g.beginPath();g.arc(e.x,e.gy,r,Math.PI,TAU);g.closePath();g.fill();g.restore();
 for(let j=-3;j<4;j++){g.save();add();g.strokeStyle='#8a2acb';g.lineWidth=3*u;g.globalAlpha=f*.8;g.beginPath();g.ellipse(e.x,e.gy,r*Math.abs(j)/3.2+1,r,0,Math.PI,TAU);g.stroke();g.restore()}
 halo(e.x,e.gy,r,r*.08,6*u,'#a030e0',f);g.save();add();glowAt(e.x,e.gy,r*1.2,r*.3,'#8a20c8',.6*f);g.restore();
 for(let i=0;i<18;i++){const x=e.x+(R(i)-.5)*r*1.5,y=e.gy-R(i+1)*r*.75,o=clamp(t*5-R(i+2)*2);if(o<=0)continue;const blink=.5+.5*Math.cos(t*3+i),ew=(26+R(i+3)*16)*u,eh=ew*.52*o*clamp(.4+blink);g.save();g.translate(x,y);A(f);g.fillStyle='#f8f0ff';g.beginPath();g.moveTo(-ew,0);g.quadraticCurveTo(0,-eh*2,ew,0);g.quadraticCurveTo(0,eh*2,-ew,0);g.fill();g.fillStyle='#d8001c';g.beginPath();g.ellipse(0,0,ew*.26,eh*.95,0,0,TAU);g.fill();g.fillStyle='#000';g.beginPath();g.ellipse(0,0,ew*.07,eh*.8,0,0,TAU);g.fill();g.restore()}
 for(let i=0;i<14;i++){const lt=Math.floor(t*12);zap(boltPath(e.x,e.gy,e.x+(R(i+lt)-.5)*r*1.8,e.gy-R(i+2+lt)*r*.9,30*u,i*7+lt),.9*u,'#c04cff',f*(R(i+lt)>.4?.9:.2))}
 flare(e,t,'#8a20c8','#ff6a8a',1.1);wave(e.x,e.gy,t/.9,740*u,u,.26,'#c04cff');smoke(e,t,14,'#14001c',460,260,.5);floor(e,t,'#8a20c8',8,46,380,.5);sp(e,t,70,'#c04cff',1400,3,{core:'#ff6a8a'});fin(f,.16)});
// ===== streetball
add2('streetball',1,(e,t,u,f)=>{const br=Math.max(0,t-.2),x=e.x,y=e.y-190*u;grade(f,'#120600',.5*clamp(t*8));
 // the backboard goes: glass in lit panes, a bent rim, the net coming down in strands
 g.save();add();glowAt(e.x,e.y,360*u,300*u,'#ff6a00',.5*f*clamp(1-t));g.restore();
 for(let i=0;i<20;i++){const dx=(i%5-2)*70,dy=((i/5|0)-1.5)*56,vx=dx*3+(R(i)-.5)*200,vy=dy*2-R(i+1)*300,tt=br,px=x+(dx+vx*tt)*u,py=y+(dy+vy*tt+1300*tt*tt)*u,rot=tt*(R(i+2)-.5)*16,w=(34+R(i+3)*34)*u;if(py>e.gy)continue;g.save();g.translate(px,py);g.rotate(rot);g.globalAlpha=f*.92;
  g.fillStyle=shade(-w,-w,w,w,[[0,'rgba(230,248,255,.85)'],[.5,'rgba(150,200,230,.5)'],[1,'rgba(90,140,180,.6)']]);g.beginPath();g.moveTo(-w,-w*.6);g.lineTo(w*.7,-w);g.lineTo(w,w*.4);g.lineTo(-w*.4,w*.8);g.closePath();g.fill();g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=1.8*u;g.stroke();g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.moveTo(-w*.8,-w*.5);g.lineTo(-w*.1,-w*.76);g.lineTo(-w*.5,-w*.1);g.fill();g.restore();
  if(Math.sin(t*18+i*4)>.9){g.save();add();glint(px,py,26*u,rot);g.restore()}}
 const rimY=y+80*u+br*br*1000*u,sag=br*20*u;g.save();A(f);g.strokeStyle=shade(0,rimY-10*u,0,rimY+10*u,[[0,'#ff9a3a'],[1,'#a02800']]);g.lineWidth=12*u;g.beginPath();g.ellipse(x,rimY,86*u,22*u,br*.4,0,TAU);g.stroke();g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=2.4*u;for(let i=0;i<9;i++){g.beginPath();g.moveTo(x+(i-4)*21*u,rimY+14*u);g.quadraticCurveTo(x+(i-4)*15*u+sag,rimY+60*u,x+(i-4)*11*u,rimY+104*u+br*br*200*u);g.stroke()}g.restore();
 flare(e,t,'#ff6a00','#ffe2b0',1.2);wave(e.x,e.y,t/.9,680*u,u,1,'#ffe2b0');wave(e.x,e.gy,t/.9,660*u,u,.26,'#ff8a2a');floor(e,t,'#ff6a00',14,47,400,.7);smoke(e,t,12,'#6a5040',380,160,.34);sp(e,t,100,'#ffb040',1600,3);fin(f,.16)});
add2('streetball',2,(e,t,u,f)=>{const q=clamp(t/.44),x=e.x-e.d*(1-q)*560*u,y=e.y-Math.sin(q*3.1416)*230*u,r=(58+Math.max(0,t-.44)*60)*u;grade(f,'#10040a',.55*clamp(t*8));
 // the arena goes red on the buzzer; the ball comes in on a long arc, trailing fire, laces turning
 g.save();add();glowAt(e.x,e.y-250*u,520*u,200*u,'#ff2440',(.3+.3*Math.sin(t*26))*f);g.restore();
 if(q<1){for(let i=0;i<26;i++){const p=Math.max(0,q-i*.028),px=e.x-e.d*(1-p)*560*u,py=e.y-Math.sin(p*3.1416)*230*u;flame(px,py,r*(1.05-i/32),i/26*.9,.62*f*(1-i/30),i)}g.save();add();glowAt(x,y,r*3.4,r*3.4,'#ff8a1f',.75*f);g.restore()}
 g.save();g.translate(x,y);g.rotate(t*14*e.d);ball(0,0,r,'#ffa850','#e06a1a','#5a2008',f);g.strokeStyle='#2a1000';g.lineWidth=4*u;A(f);g.beginPath();g.moveTo(-r,0);g.lineTo(r,0);g.moveTo(0,-r);g.lineTo(0,r);g.stroke();g.beginPath();g.arc(-r*1.15,0,r*.78,-.9,.9);g.stroke();g.beginPath();g.arc(r*1.15,0,r*.78,3.14-.9,3.14+.9);g.stroke();g.restore();
 // the shot clock
 const cx=e.x,cy=e.y-190*u,sec=q<1?'00:0'+(1+(1-q)*3|0):'00:00';g.save();g.translate(cx,cy);g.globalAlpha=f;g.fillStyle='#0a0a0e';g.beginPath();g.roundRect(-150*u,-48*u,300*u,92*u,12*u);g.fill();g.strokeStyle='#3a3a44';g.lineWidth=4*u;g.stroke();g.font='bold '+Math.round(64*u)+'px monospace';g.textAlign='center';g.textBaseline='middle';g.shadowColor=q<1?'#ffd23f':'#ff2440';g.shadowBlur=26*u;g.fillStyle=q<1?'#ffd23f':'#ff2440';g.fillText(sec,0,0);g.restore();
 if(q>=1){const s=t-.44;flare(e,s,'#ffd400','#8ff0ff',1.3);if(s<.07)night('#ffffff',(.07-s)*10);wave(e.x,e.y,s/.9,760*u,u,1,'#fff6c0');wave(e.x,e.y,(s-.1)/.9,640*u,u,1,'#ff2440');wave(e.x,e.gy,s/.9,700*u,u,.26,'#ffd400');floor(e,s,'#ffd400',12,48,420,.7);smoke(e,s,10,'#4a3a30',360,200,.32);sp(e,s,100,'#ffd23f',1700,3)}
 fin(f,.17)});
// ===== samurai (kept: these two are the reference the rest are matched to)
 add2('samurai',1,(e,t,u)=>{const snap=.62,out=clamp(1.5-t);night('#02050f',.68*clamp(t*9)*clamp((1.35-t)*2.5));
  const mx=e.x-e.d*170*u,my=e.y-250*u;add();glowAt(mx,my,300*u,300*u,'#5a86d8',.5*out);norm();A(out);const gr=g.createRadialGradient(mx-22*u,my-24*u,8*u,mx,my,82*u);gr.addColorStop(0,'#ffffff');gr.addColorStop(.7,'#cfdcf5');gr.addColorStop(1,'#8fa4cc');g.fillStyle=gr;g.beginPath();g.arc(mx,my,82*u,0,TAU);g.fill();
  for(let i=0;i<11;i++){A(.2*out);g.fillStyle='#62769c';g.beginPath();g.arc(mx+(R(i)-.5)*120*u,my+(R(i+4)-.5)*120*u,(3+R(i+8)*13)*u,0,TAU);g.fill()}
  add();glowAt(e.x,e.gy,330*u,64*u,'#3f6fd0',.6*out);
  for(let i=0;i<11;i++){const s=t-.05-i*.045;if(s<0)continue;const a=R(i)*3.14,cx=e.x+(R(i+1)-.5)*130*u,cy=e.y+(R(i+2)-.5)*170*u,L=(190+R(i+3)*200)*u,c=Math.cos(a),q=Math.sin(a),head=ease(clamp(s*18)),
    flare=t>snap?Math.max(0,1-(t-snap)*3.5):0,fade=t<snap?Math.max(.3,1-s*3):flare,P=[[cx-c*L,cy-q*L],[cx-c*L+2*c*L*head,cy-q*L+2*q*L*head]];
   for(const[w,col,al]of[[34,'#1d3f9a',.16],[12,'#4f86ff',.42],[3.5,'#cfe2ff',.95],[1,'#ffffff',1]]){A(al*fade);g.fillStyle=col;needle(...P[0],...P[1],w*u*(1+flare*1.6))}
   if(s<.12){glint(...P[1],110*u*(1-s/.12),a);warp(cx,cy,120*u,40*u,1.08,1);add()}
   embers(e,s,cx,cy,16,900,i*31,'#ffffff','#6aa2ff')}
  const b=t-snap;if(b>0){glowAt(e.x,e.y,(200+b*520)*u,(200+b*520)*u,'#9fc4ff',clamp(1-b*3));glowAt(e.x,e.y,140*u,140*u,'#ffffff',clamp(1-b*7));A(clamp(1-b*2.2));g.fillStyle='#fff';needle(e.x-W,e.y,e.x+W,e.y,9*u);
   if(b<.5){warp(e.x,e.y,(60+b*760)*u,(50+b*520)*u,1.14*(1-b*.2),1);add()}embers(e,b,e.x,e.y,120,1700,700,'#ffffff','#7fb0ff');norm();
   for(let i=0;i<30;i++)puffAt(e.x+(R(i+60)-.5)*(160+b*520)*u,e.gy-(8+R(i+61)*40+b*40)*u,(30+R(i+62)*46+b*50)*u,'#5d6c8c',.3*clamp(b*9)*clamp(1-b),i+b,i&3,.7)}
  norm();bloom(.16*out)});

 add2('samurai',2,(e,t,u)=>{const out=clamp(1.5-t),go=ease(clamp((t-.1)/.2)),life=clamp(1-(t-.45)*1.1),cx=e.x-e.d*60*u,cy=e.gy-250*u,r=290*u,a0=1.75,a1=a0-4.1*go;
  night('#140300',.55*clamp(t*9)*out);add();glowAt(e.x,e.gy,(160+go*330)*u,(40+go*70)*u,'#ff5a0a',.85*out);
  if(t<.14){for(let i=0;i<44;i++){const a=R(i)*TAU,k=1-clamp(t/.12),d=(40+k*(160+R(i+1)*200))*u;stroke([[e.x+Math.cos(a)*d,e.gy-30*u+Math.sin(a)*d*.5],[e.x+Math.cos(a)*(d+50*u),e.gy-30*u+Math.sin(a)*(d+50*u)*.5]],2.4*u,'#ffb040',1-k*.6)}}
  if(go){const arc=(rad,k)=>[...Array(34)].map((_,i)=>{const a=a0+(a1-a0)*i/33;return[cx+e.d*Math.cos(a)*(rad+k*Math.sin(i/33*3.14)),cy+Math.sin(a)*(rad+k*Math.sin(i/33*3.14))]});
   for(const[k,col,al]of[[90,'#7a1200',.3],[62,'#ff3c00',.5],[36,'#ff9a14',.75],[16,'#ffe27a',.95],[5,'#ffffff',1]]){const o=arc(r,k*u*life),n=arc(r,-k*u*life*.35).reverse();A(al*life);g.fillStyle=col;g.beginPath();o.concat(n).forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.fill()}
   const edge=arc(r+30*u,0);for(let i=0;i<64;i++){const age=(R(i)+t*2.1)%1,p=edge[(R(i+5)*33)|0];puffAt(p[0]+Math.sin(age*9+i)*16*u,p[1]-age*110*u,(34-age*24)*u,age<.3?'#ffe27a':age<.65?'#ff6a10':'#8a1c04',.75*life*(1-age),i+age*3,i&3,1.4)}
   for(let i=0;i<4;i++){const p=edge[4+i*8];warp(p[0],p[1]-40*u,70*u,56*u,1+.07*life,.7)}add()}
  const s=t-.28;if(s>0){const open=ease(clamp(s*7)),hot=clamp(1.3-s);for(let j=0;j<7;j++){const dir=j%2?1:-1,P=boltPath(e.x,e.gy,e.x+dir*(150+R(j)*360)*u*open,e.gy+(R(j+2)-.5)*90*u,26*u,j*17);for(const[w,col,al]of[[20,'#c42a00',.3],[8,'#ff7a14',.8],[2.5,'#fff0b0',1]])stroke(P,w*u*hot,col,al*hot)}
   glowAt(e.x,e.y,(240+s*500)*u,(240+s*500)*u,'#ff8a1f',clamp(1-s*2.6));glowAt(e.x,e.y,130*u,130*u,'#ffffff',clamp(1-s*7));embers(e,s,e.x,e.y,150,1750,300,'#fff6d0','#ff6a10');norm();
   for(let i=0;i<26;i++){const q=clamp(s*1.2-R(i)*.3);if(!q)continue;puffAt(e.x+(R(i+3)-.5)*(120+q*330)*u,e.gy-q*(60+R(i+4)*360)*u,(36+q*80)*u,q<.25?'#5a2a14':'#1d1614',.5*(1-q),i+q*2,i&3,1)}
   for(let i=0;i<34;i++){const vx=(R(i+20)-.5)*900,vy=300+R(i+21)*650,h=Math.max(0,vy*s-900*s*s),q=Math.min(s,vy/900),w=(12+R(i+22)**2*34)*u;A(clamp((1.3-s)*3));g.save();g.translate(e.x+vx*q*u,e.gy+(R(i+23)-.5)*50*u-h*u);g.rotate(q*(R(i+24)*18-9));g.drawImage(sprites().stone[i%10].c,-w/2,-w/2,w,w);g.restore()}}
  if(t>.27&&t<.34){add();night('#fff2d8',(.34-t)*11)}norm();bloom(.2*out)});
})();

// ---------- built once while loading, freed when the match is over ----------
// warming runs every finisher once on a hidden canvas, a few per tick, so each glow, smoke texture and stage sprite is cached before the first fight
function FXWARM(done){try{sprites();noisePuffs()}catch(e){}
 const jobs=[];for(const k in FX2)for(const n of [1,2])if(FX2[k]&&FX2[k][n])jobs.push(FX2[k][n]);
 const c=document.createElement('canvas');c.width=640;c.height=360;const cx=c.getContext('2d'),keep=g;let i=0;
 const step=()=>{try{g=cx;const e={x:320,y:150,gy:260,u:.7,d:1};for(let n=0;n<3&&i<jobs.length;n++,i++){cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,640,360);jobs[i](.3,e,.3)}}catch(err){i=jobs.length}finally{try{g=keep}catch(e){}}
  if(i<jobs.length)setTimeout(step,16);else{c.width=c.height=1;done&&done()}};step()}
function FXRELEASE(){for(const k in glowCache)delete glowCache[k];for(const k in PUFFC)delete PUFFC[k];for(const k in SPR)delete SPR[k];for(const b of BLOOM){b.width=b.height=1}}
// ---------- rage storm: rain, splashes, mist, lightning and thunder while a fighter is under 30 health ----------
const STORM={k:0,t:0,wait:900,flash:0,bolt:null,age:0,splash:[],hiss:null,noise:null};
function stormNoise(){if(!STORM.noise){const n=AC.sampleRate*3,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;STORM.noise=b}
 const s=AC.createBufferSource();s.buffer=STORM.noise;return s}
function stormSound(type,freq){const s=stormNoise(),f=AC.createBiquadFilter(),v=AC.createGain();f.type=type;f.frequency.value=freq;v.gain.value=0;s.connect(f);f.connect(v);v.connect(AC.destination);return{s,f,v}}
function thunder(){if(!AC||AC.state!='running'||mute)return;const n=stormSound('lowpass',520),t=AC.currentTime+.25+Math.random()*.6,v=n.v.gain;
 n.f.frequency.setValueAtTime(900,t);n.f.frequency.exponentialRampToValueAtTime(90,t+2.2);
 v.setValueAtTime(.001,t);v.exponentialRampToValueAtTime(.55,t+.05);v.exponentialRampToValueAtTime(.12,t+.45);v.exponentialRampToValueAtTime(.3,t+.7);v.exponentialRampToValueAtTime(.001,t+2.6);
 n.s.start(t);n.s.stop(t+2.7)}
// runs every frame: fades the storm in and out and moves it along
function stormStep(real){const S=STORM,on=mode=='play'&&!train,rage=on&&[P1,BOT].some(f=>f.hp>0&&f.hp<30),dt=paused?0:real;
 S.k=!on?0:clamp(S.k+(rage?dt/1400:-dt/2200));S.t+=dt/1000;S.flash=Math.max(0,S.flash-dt/420);S.age+=dt;
 if(AC&&AC.state=='running'){if(!S.hiss&&S.k>0){S.hiss=stormSound('bandpass',2400);S.hiss.f.Q.value=.4;S.hiss.s.loop=true;S.hiss.s.start()}
  if(S.hiss)S.hiss.v.gain.value=mute||paused?0:S.k*.09}
 for(const p of S.splash)p.age+=dt;S.splash=S.splash.filter(p=>p.age<p.life);
 if(S.k<=0){S.wait=900;S.bolt=null;return}
 for(let i=Math.round((HQ?3:1)*S.k*(dt/16));i>0;i--)S.splash.push({x:rnd(-620,620),z:rnd(-190,190),age:0,life:rnd(180,420),r:rnd(5,13)});
 if(S.k>.5&&(S.wait-=dt)<=0){S.wait=rnd(2800,7000);S.age=0;S.flash=1;const x=rnd(W*.08,W*.92),y=H*rnd(.3,.48),B=boltPath(x+rnd(-90,90),-30,x,y,70,rnd(1,99)),m=B[B.length*.4|0];
  S.bolt={B,br:boltPath(m[0],m[1],m[0]+rnd(-110,110),m[1]+rnd(40,110),30,rnd(1,99))};thunder()}}
// behind the fighters: darkened sky, lightning, far rain, mist and splashes on the floor
function stormBack(){const S=STORM,k=S.k;if(k<=0)return;g.save();
 const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'rgba(4,8,20,'+.78*k+')');gr.addColorStop(.55,'rgba(14,24,44,'+.48*k+')');gr.addColorStop(1,'rgba(10,18,34,'+.34*k+')');g.fillStyle=gr;g.fillRect(-60,-60,W+120,H+120);
 g.globalCompositeOperation='lighter';
 // the strike flickers twice, lighting the clouds around it
 if(S.bolt&&S.age<360){const a=(S.age<90||(S.age>150&&S.age<360))?1-S.age/360:.12,e=S.bolt.B[0];glowAt(e[0],20,W*.45,H*.35,'#8fb4ff',a*.8);
  g.lineCap=g.lineJoin='round';for(const P of[S.bolt.B,S.bolt.br])for(const[w,c,al]of[[14,'#4a6cff',.14],[5,'#9fc0ff',.45],[1.6,'#ffffff',1]]){g.strokeStyle=c;g.lineWidth=P===S.bolt.br?w*.55:w;g.globalAlpha=a*al;g.beginPath();for(const p of P)g.lineTo(p[0],p[1]);g.stroke()}}
 g.globalCompositeOperation='source-over';g.globalAlpha=1;
 rainLayer(HQ?150:60,11,.7,.2*k,820,17);
 // wet floor: ripple rings and a little crown of drops, fixed to the ground
 g.strokeStyle='#cfe4ff';g.lineWidth=1;for(const p of S.splash){const q=view(p.x,p.z),u=p.age/p.life,r=p.r*q.sc*(.3+u);g.globalAlpha=(1-u)*.6*k;g.beginPath();g.ellipse(q.x,q.gy,r,r*.3,0,0,TAU);g.stroke();
  if(u<.5){g.beginPath();for(const d of[-1,0,1]){g.moveTo(q.x+d*r*.3,q.gy);g.lineTo(q.x+d*r*.8,q.gy-(1-u*2)*(d?5:9)*q.sc)}g.stroke()}}
 g.restore()}
// one sheet of rain as a single path: streaks slant with the gusting wind
function rainLayer(n,len,width,alpha,speed,seed){const t=STORM.t,lean=.24+.1*Math.sin(t*.7)+.05*Math.sin(t*2.3),h=H+160,w=W+320;
 g.strokeStyle='#c4dcff';g.lineWidth=width;g.globalAlpha=alpha;g.beginPath();
 for(let i=0;i<n;i++){const v=speed*(.8+seeded(i+seed)*.4),y=(seeded(i*3+seed)*h+t*v)%h-80,x=((seeded(i*7+seed)*w+t*v*lean)%w)-160,l=len*(.7+seeded(i*5+seed)*.7);g.moveTo(x,y);g.lineTo(x+l*lean,y+l)}
 g.stroke()}
// in front of the fighters: near rain, drifting mist and the lightning flash
function stormFront(){const S=STORM,k=S.k;if(k<=0)return;g.save();g.lineCap='round';
 for(let i=0;i<(HQ?3:0);i++){const x=((seeded(i+40)*W+S.t*(40+i*13))%(W+600))-300;puffAt(x,H*(.66+seeded(i+41)*.3),150+seeded(i+42)*90,'#9fb6d4',.11*k,i,i,.3)}
 rainLayer(HQ?130:50,26,1.2,.34*k,1250,61);rainLayer(HQ?36:14,54,2.4,.2*k,1700,137);
 if(S.flash>0&&IMPON){g.globalCompositeOperation='lighter';g.globalAlpha=S.flash*S.flash*.22*k;g.fillStyle='#b8ceff';g.fillRect(0,0,W,H)}
 g.restore()}