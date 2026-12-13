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
function glow(col){let c=glowCache[col];if(!c){c=glowCache[col]=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d'),r=q.createRadialGradient(128,128,0,128,128,128);r.addColorStop(0,'#ffffff');r.addColorStop(.07,'#fffffff0');r.addColorStop(.16,col+'e0');r.addColorStop(.34,col+'66');r.addColorStop(.62,col+'1c');r.addColorStop(1,col+'00');q.fillStyle=r;q.fillRect(0,0,256,256)}return c}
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
let ARC='#4aa8ff',ARC_ON=0;
// motion smear: a ribbon swept between the striking fist or foot and a point closer to the body
const TRAIL_MS=120;
function smearLimbs(f){if(ULT&&ULT.f===f){const b=ULT.beats[ULT.i];return b&&b.j&&b.j!='h'?[b.j]:[]}
 const A=f.atk;if(!A||!A.smear)return[];const L=A.def.filter(d=>d[2]&&d[2]!='h').map(d=>d[2]),m=A.def.find(d=>d[3])?.[3];
 if(/^(smash|dpalm|clothesline)$/.test(m))L.push('h1','h2');if(m=='dropkick')L.push('f1','f2');return L}
function trail(j){const tr=trails[j];while(tr.length&&FXT-tr[0].t>TRAIL_MS)tr.shift();
 const foot=j[0]=='f',flip=(X.fl<0?-1:1)*Math.max(.35,Math.abs(X.fl));
 if(ARC_ON&&ARC_ON.includes(j)){const x=X.tx+(X[j+'x']-X.tx)*flip,y=X[j+'y']-(foot?15:0),ax=X.tx,ay=X.ty+(foot?26:-18),q=tr[tr.length-1],
   dx=x-ax,dy=y-ay,l=Math.hypot(dx,dy)||1,ext=foot?20:17,speed=q?Math.hypot(x-q.cx,y-q.cy):0;
  // only fast limbs smear, so a guard hand or planted foot stays clean
  if(!q||speed>.5)tr.push({cx:x,cy:y,x:x+dx/l*ext,y:y+dy/l*ext,ix:x+(ax-x)*.34,iy:y+(ay-y)*.34,t:FXT,p:Math.min(1,speed/34)});if(tr.length>14)tr.shift()}
 const n=tr.length;if(n<3)return;
 let power=0;for(const p of tr)power=Math.max(power,p.p);if(power<.22)return;
 const C=[],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
 for(let i=0;i<n-1;i++){const a=tr[i-1]||tr[i],b=tr[i],c=tr[i+1],d=tr[i+2]||c;for(let t=0;t<1;t+=.2){const o={};for(const k of ['x','y','ix','iy','t'])o[k]=cr(a[k],b[k],c[k],d[k],t);C.push(o)}}C.push(tr[n-1]);
 const N=C.length,base=g.globalAlpha,A=C.map((c,i)=>Math.pow(i/(N-1),1.5)*Math.max(0,1-(FXT-c.t)/TRAIL_MS)*Math.min(1,power*1.4));
 const at=(c,u)=>[c.x+(c.ix-c.x)*u,c.y+(c.iy-c.y)*u];
 const sheet=(u0,u1,col,al)=>{g.fillStyle=col;for(let i=1;i<N;i++){const a=C[i-1],b=C[i],w=.15+.85*(i/(N-1));if(A[i]<.02)continue;g.globalAlpha=base*A[i]*al;g.beginPath();g.moveTo(...at(a,u0));g.lineTo(...at(b,u0));g.lineTo(...at(b,u1*w));g.lineTo(...at(a,u1*w));g.fill()}};
 const line=(u,col,width,al)=>{g.strokeStyle=col;for(let i=1;i<N;i++){if(A[i]<.02)continue;g.globalAlpha=base*A[i]*al;g.lineWidth=width*(i/(N-1));g.beginPath();g.moveTo(...at(C[i-1],u));g.lineTo(...at(C[i],u));g.stroke()}};
 g.save();g.lineCap='butt';
 // coloured air, then the dense bright band near the leading edge
 sheet(0,1,ARC,.3);sheet(0,.62,ARC,.3);sheet(0,.34,'#eaf6ff',.5);
 line(.5,'#ffffff',2.2,.35);line(.78,'#ffffff',1.2,.28);
 g.globalCompositeOperation='lighter';line(-.02,ARC,9,.45);line(0,'#ffffff',3.2,.95);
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
 if(!e.init){e.init=1;specialBurst(e,col);if(!REAL.includes(e.style))impactHit('finisher',e.x,e.y,col);shake=Math.max(shake,34);punch=Math.max(punch,.07);const v=ULT&&ULT.f.opp;if(v&&mode!='edit')smashGround(v.p.x,v.p.z,1.15);const q=view(v.p.x,v.p.z);e.ref={x:v.p.x,z:v.p.z,sx:q.x,gy:q.gy,sc:q.sc}}
 // the move holds still while its impact frames play
 if(!IMP)e.t+=real;const k=e.t/SFXT;if(k>=1){SFX=null;return}
 const u=e.u,t=e.t/1000,fade=(1-k)*(1-k);
 g.save();if(e.ref){const r=e.ref,q=view(r.x,r.z),m=q.sc/r.sc;g.translate(q.x,q.gy);g.scale(m,m);g.translate(-r.sx,-r.gy)}
 // coloured light spilling on the floor
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha=fade*.5;g.drawImage(glow(col),e.x-340*u,e.gy-75*u,680*u,150*u);g.restore();
 g.save();FINISH[e.style](k,e,t);g.restore();
 // white-hot core and lens streak at the moment of contact
 g.save();g.globalCompositeOperation='lighter';
 const hot=Math.max(0,1-k*4),R=(56+ease(k)*90)*u;if(hot){const img=glow(col);g.globalAlpha=hot*.5;g.drawImage(img,e.x-R*2,e.y-R*2,R*4,R*4);g.drawImage(img,e.x-R*6,e.y-R*.12,R*12,R*.24)}
 g.restore();
  g.restore();
 if(k<.5)bloom((1-k/.5)*(HQ?.13:.09))}
// while the move runs, the user burns with fire in its theme colour
function aura(f,n){f.auraT=FXT+Math.max(450,n*45)}
// front=0 draws the body of the fire behind the fighter, front=1 the licks that wrap over the legs and shoulders
function drawAura(f,front){const on=ULT&&ULT.f===f;if(!f.scr||!(on||f.auraT>FXT))return;
 const fade=on?1:clamp((f.auraT-FXT)/300),col=SPECIAL[f.style][1],S=f.scr,u=S.sc,t=FXT/1000,x=S.x,gy=S.gy-(f.y||0)*u;
 const tongue=(i,age,px,py,r,a)=>{const hot=clamp(1-age*3),b=g.globalAlpha;puffAt(px,py,r,col,a*(1-age),Math.sin(t*7+i)*.5,i,1.75);
  g.globalCompositeOperation='lighter';puffAt(px,py+r*.3,r*.62,col,a*(1-age)*.7,i+t*3,i+1,1.6);if(hot)puffAt(px,py+r*.5,r*.4,'#ffe9b0',a*hot*.75,i,i+2,1.5);g.globalCompositeOperation='source-over'};
 g.save();
 if(!front){g.globalCompositeOperation='lighter';glowAt(x,gy,95*u,24*u,col,fade*.9);glowAt(x,gy-75*u,70*u,120*u,col,fade*.4);g.globalCompositeOperation='source-over'}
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