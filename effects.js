// Dust, rocks, ground cracks, hit effects, trails, finisher effects, wind
const OV=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],OF=[[0,2,4],[4,2,1],[1,2,5],[5,2,0],[4,3,0],[1,3,4],[5,3,1],[0,3,5]];
// ---------- ground effects: toon dust, fractured ground, scattered rubble ----------
let DUST=[],ROCKS=[],CRACKS=[];
const clearGround=()=>{DUST=[];ROCKS=[];CRACKS=[];SKIDS=[];SPARKS=[];PUFFS=[];FLASHES=[]};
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
function smashGround(x,z,k=1){const R0=125*k,old=CRACKS.find(c=>Math.hypot(c.x-x,c.z-z)<70);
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
const scene=fighters=>fighters.map(f=>[dep(f.p.x,f.p.z),()=>drawF(f)]).concat(DUST.filter(c=>c.age>=0).map(c=>[dep(c.x,c.z)+6,()=>drawCloud(c)]),ROCKS.map(e=>[dep(e.x,e.z),()=>drawRock(e)])).sort((a,b)=>a[0]-b[0]).forEach(d=>d[1]());
// ---------- realistic impacts: sparks scatter along the direction of the blow ----------
// set to true to bring back the comic words (POW! WHAM!) on normal hits
const COMIC_WORDS=false;
let SPARKS=[],PUFFS=[],FLASHES=[],FXT=0;
const gauss=()=>(Math.random()+Math.random()+Math.random()-1.5)/1.5;
// glow and smoke images are painted once and re-stamped, so hundreds of particles stay cheap
const glowCache={};
function glow(col){let c=glowCache[col];if(!c){c=glowCache[col]=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d'),r=q.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#ffffff');r.addColorStop(.18,col+'ee');r.addColorStop(.45,col+'55');r.addColorStop(1,col+'00');q.fillStyle=r;q.fillRect(0,0,128,128)}return c}
let SMOKE;
function smokeImg(){if(SMOKE)return SMOKE;SMOKE=document.createElement('canvas');SMOKE.width=SMOKE.height=128;const q=SMOKE.getContext('2d');for(let i=0;i<14;i++){const x=64+(Math.random()-.5)*56,y=64+(Math.random()-.5)*56,r=18+Math.random()*22,gr=q.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(232,224,212,.28)');gr.addColorStop(1,'rgba(232,224,212,0)');q.fillStyle=gr;q.beginPath();q.arc(x,y,r,0,7);q.fill()}return SMOKE}
// x,y screen point, ang = direction the blow travels, gy = floor height on screen, u = camera scale
function impact(x,y,ang,kind,gy,u=1){const K={hit:{n:30,sp:620,cone:.42,r:46},heavy:{n:56,sp:880,cone:.5,r:70},crit:{n:100,sp:1150,cone:.62,r:100},block:{n:26,sp:560,cone:.8,r:40}}[kind],block=kind=='block';
 const k=Math.max(.6,Math.min(1.4,u)),N=HQ?K.n:K.n*.6|0,main=block?ang+Math.PI:ang;
 for(let i=0;i<N;i++){const roll=Math.random(),a=roll<.72?main+gauss()*K.cone:roll<.86?main+Math.PI+gauss()*.7:Math.random()*6.283,
   v=K.sp*k*(.25+Math.pow(Math.random(),1.6))*(roll<.72?1:.55),life=140+Math.random()*(kind=='crit'?520:340);
  SPARKS.push({x,y,px:x,py:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,age:0,life,w:(1+Math.random()*2.6)*k,cool:block,gy:gy??y+200})}
 // slow glowing embers that hang and fall
 for(let i=0;i<(kind=='crit'?22:kind=='heavy'?12:5);i++){const a=main+gauss()*1.3,v=(70+Math.random()*230)*k;SPARKS.push({x,y,px:x,py:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-160,age:0,life:500+Math.random()*700,w:1.2+Math.random()*1.6,cool:block,ember:1,gy:gy??y+200})}
 // air and dust pushed along the blow
 for(let i=0;i<(kind=='crit'?9:kind=='heavy'?6:3);i++){const a=main+gauss()*.55,v=(60+Math.random()*240)*k;PUFFS.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:(14+Math.random()*18)*k,age:0,life:380+Math.random()*420,a:Math.random()*6})}
 FLASHES.push({x,y,ang:main,r:K.r*k,age:0,life:kind=='crit'?260:170,col:block?'#46c8ff':kind=='crit'?'#ff5a24':'#ffa63a',kind,seed:Math.random()*9});
 if(SPARKS.length>520)SPARKS.splice(0,SPARKS.length-520);if(PUFFS.length>60)PUFFS.splice(0,PUFFS.length-60);if(FLASHES.length>10)FLASHES.shift()}
function drawImpacts(dt){const slow=freeze>0?.3:1,d=dt*slow,s=d/1000,drag=Math.pow(.07,s);
 g.save();
 for(const p of PUFFS){p.age+=d;p.x+=p.vx*s;p.y+=p.vy*s;p.vx*=drag;p.vy=p.vy*drag-30*s;const k=p.age/p.life;if(k>=1)continue;const r=p.r*(1+k*2.4);g.globalAlpha=.55*(1-k)*(1-k);g.translate(p.x,p.y);g.rotate(p.a);g.drawImage(smokeImg(),-r,-r,r*2,r*2);g.rotate(-p.a);g.translate(-p.x,-p.y)}
 PUFFS=PUFFS.filter(p=>p.age<p.life);
 g.globalCompositeOperation='lighter';
 for(const f of FLASHES){f.age+=d;const k=f.age/f.life;if(k>=1)continue;const fade=(1-k)*(1-k),r=f.r*(.55+ease(k)*.9);
  g.save();g.translate(f.x,f.y);g.rotate(f.ang);const img=glow(f.col);
  g.globalAlpha=fade;g.drawImage(img,-r*1.3,-r*1.3,r*2.6,r*2.6);
  // stretched core along the blow and a thin lens streak across it
  g.drawImage(img,-r*1.4,-r*.42,r*3.9,r*.84);g.drawImage(img,-r*.16,-r*2.1,r*.32,r*4.2);
  // jagged light spikes, longest in the direction of travel
  g.fillStyle='#fff';for(let i=0;i<11;i++){const a=(seeded(i+f.seed)-.5)*(i<7?1.5:6.283),l=r*(.7+seeded(i*3+f.seed)*1.6)*(i<7?1.4:.8),w=r*.055*(1-k);g.beginPath();g.moveTo(Math.cos(a)*l,Math.sin(a)*l);g.lineTo(-Math.sin(a)*w,Math.cos(a)*w);g.lineTo(Math.sin(a)*w,-Math.cos(a)*w);g.fill()}
  // pressure ring, flattened so it faces the direction of the blow
  if(f.kind!='hit'||k<.7){const rr=f.r*(.4+ease(k)*(f.kind=='crit'?2.6:1.7));g.lineWidth=Math.max(.5,f.r*.09*(1-k));g.strokeStyle='#fff';g.globalAlpha=fade*.8;g.beginPath();g.ellipse(r*.15,0,rr*.38,rr,0,0,6.283);g.stroke();
   if(f.kind=='crit'){g.strokeStyle='#ff3b2a';g.beginPath();g.ellipse(r*.4,0,rr*.52,rr*1.3,0,0,6.283);g.stroke()}}
  g.restore()}
 FLASHES=FLASHES.filter(f=>f.age<f.life);
 g.lineCap='round';
 for(const p of SPARKS){p.age+=d;if(p.age>=p.life)continue;p.px=p.x;p.py=p.y;p.vy+=(p.ember?520:1500)*s;p.vx*=Math.pow(p.ember?.2:.12,s);p.vy*=Math.pow(.3,s);p.x+=p.vx*s;p.y+=p.vy*s;
  if(p.y>p.gy&&p.vy>0){p.y=p.gy;p.vy*=-.42;p.vx*=.7}
  const k=p.age/p.life,len=p.ember?.012:.034*(1-k*.6),tx=p.x-p.vx*len,ty=p.y-p.vy*len,
   col=p.cool?(k<.25?'#ffffff':k<.6?'#9fe6ff':'#2f7dff'):(k<.2?'#fffbe8':k<.45?'#ffd45a':k<.75?'#ff8a1e':'#c22a0c');
  g.strokeStyle=col;g.globalAlpha=(1-k*k)*.35;g.lineWidth=p.w*3.2*(1-k*.6);g.beginPath();g.moveTo(tx,ty);g.lineTo(p.x,p.y);g.stroke();
  g.globalAlpha=1-k*k*k;g.lineWidth=p.w*(1-k*.6);g.stroke()}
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
let SFX=null;const SFXT=1100;
const TAU=6.283,seeded=i=>{const v=Math.sin(i*91.7+13.1)*43758.5;return v-Math.floor(v)};
const FINISH={
 brawler(k,e){const x=(e.d>0?-220:W+220)+e.d*(W+440)*Math.min(1,k*1.25),y=e.gy;g.save();g.translate(x,y);g.scale(e.d*e.u,e.u);for(let i=0;i<5;i++){g.fillStyle='#fff6';g.fillRect(-260-i*24,-110+i*22,110,5)}
  const R2=(a,b,c,d,f)=>{g.fillStyle=f;g.fillRect(a,b,c,d);g.strokeRect(a,b,c,d)};g.lineWidth=4;g.strokeStyle='#14080a';R2(-150,-104,210,78,'#d6dde6');R2(60,-72,70,46,'#d4202b');R2(-156,-118,224,16,'#d4202b');for(let i=0;i<5;i++)R2(-138+i*38,-94,30,28,'#2b4f9e');R2(-150,-56,210,10,'#ffcf3a');R2(-150,-42,210,8,'#2f9e4f');R2(122,-50,16,24,'#d6dde6');
  for(const wx of [-100,86]){g.fillStyle='#14080a';g.beginPath();g.arc(wx,-22,25,0,7);g.fill();g.fillStyle='#d6dde6';g.beginPath();g.arc(wx,-22,10,0,7);g.fill()}g.fillStyle='#fff';g.font='14px Anton,sans-serif';g.textAlign='center';g.fillText('SAKAY NA',-45,-105);g.restore()},
 boxer(k,e){g.translate(e.x,e.y);g.scale(e.d,1);const r=ease(k)*330*e.u;g.globalAlpha=1-k;for(let i=0;i<3;i++){g.strokeStyle=i%2?'#fff':'#ff3b30';g.lineWidth=(22-i*5)*(1-k)+2;g.beginPath();g.arc(-40,0,r*(1-i*.22),-.8,.8);g.stroke()}
  g.fillStyle='#ff3b30';for(let i=0;i<14;i++){const a=(seeded(i)-.5)*1.3,l=r*(1+seeded(i+9));g.save();g.rotate(a);g.fillRect(r*.4,-3,l,6*(1-k));g.restore()}},
 karate(k,e){g.translate(e.x,e.gy);g.scale(e.d*e.u,e.u);const rise=Math.sin(Math.min(1,k*1.1)*Math.PI);g.globalAlpha=Math.min(1,(1-k)*2.5);const x0=-200+k*420;
  for(const [col,h,off] of [['#14508f',230,0],['#2392d6',180,34],['#8fe0ff',120,66]]){g.fillStyle=col;g.beginPath();g.moveTo(x0-240+off,10);g.quadraticCurveTo(x0-60+off,-h*rise*.4,x0+off,-h*rise);g.quadraticCurveTo(x0+110+off,-h*rise*1.15,x0+95+off,-h*rise*.55);g.quadraticCurveTo(x0+60+off,-h*rise*.8,x0+40+off,-h*rise*.45);g.quadraticCurveTo(x0+90+off,-10,x0+150+off,10);g.fill()}
  g.fillStyle='#fff';for(let i=0;i<22;i++){g.beginPath();g.arc(x0+60+seeded(i)*130,-rise*(80+seeded(i+5)*190),3+seeded(i+2)*7,0,7);g.fill()}},
 muay(k,e){g.globalCompositeOperation='lighter';for(let i=0;i<46;i++){const a=seeded(i),life=(k*2+a)%1,x=e.x+(seeded(i+3)-.5)*130*e.u*(1-life*.5),y=e.gy-life*300*e.u,r=(34-life*26)*e.u*(1-k*.7);if(r<1)continue;g.fillStyle=life<.3?'#ffe27a':life<.65?'#ff7a18':'#c4161c';g.globalAlpha=(1-life)*Math.min(1,(1-k)*2);g.beginPath();g.moveTo(x,y-r*2.2);g.quadraticCurveTo(x+r,y,x,y+r);g.quadraticCurveTo(x-r,y,x,y-r*2.2);g.fill()}},
 capoeira(k,e){const C=['#3ddc84','#ffd400','#2a7fff','#fff'];g.globalAlpha=Math.min(1,(1-k)*2.5);g.lineCap='round';for(let i=0;i<26;i++){const h=i/26,y=e.gy-h*280*e.u,r=(28+h*130)*e.u*Math.min(1,k*4),a=k*26+i*1.9;g.strokeStyle=C[i%4];g.lineWidth=(4+h*6)*e.u;g.beginPath();g.ellipse(e.x+Math.sin(a*.5)*14*h,y,r,r*.28,0,a,a+3.4);g.stroke()}},
 drunken(k,e){g.globalAlpha=Math.min(1,(1-k)*2);const C=['#ff5fd2','#ffd400','#39c6ff','#3ddc84'];[[0,-60,0],[-130,-150,.18],[120,-170,.34]].forEach(([dx,dy,delay],b)=>{const t=(k-delay)/.66;if(t<=0||t>1)return;for(let i=0;i<30;i++){const a=i/30*TAU,r=ease(t)*(130+(i%3)*30)*e.u,x=e.x+dx*e.u+Math.cos(a)*r,y=e.y+dy*e.u+Math.sin(a)*r+t*t*60;g.strokeStyle=C[(b+i%2)%4];g.lineWidth=5*(1-t)+1;g.beginPath();g.moveTo(x,y);g.lineTo(x-Math.cos(a)*22*(1-t),y-Math.sin(a)*22*(1-t));g.stroke()}});
  g.strokeStyle='#fff';g.lineWidth=2;for(let i=0;i<12;i++){g.beginPath();g.arc(e.x+(seeded(i)-.5)*180,e.gy-((k+seeded(i+7))%1)*220,4+seeded(i+2)*10,0,7);g.stroke()}},
 cocky(k,e){const a=Math.min(1,(1-k)*2.5);g.globalCompositeOperation='lighter';for(const [dx,col] of [[-150,'#ff3e8a'],[0,'#d58bff'],[150,'#39c6ff']]){const sway=Math.sin(k*10+dx)*40;g.globalAlpha=a*.34;g.fillStyle=col;g.beginPath();g.moveTo(e.x+dx*1.7+sway,-20);g.lineTo(e.x+dx*.2-55*e.u,e.gy);g.lineTo(e.x+dx*.2+55*e.u,e.gy);g.fill()}
  g.globalCompositeOperation='source-over';g.globalAlpha=a;g.textAlign='center';for(let i=0;i<16;i++){const an=i/16*TAU,r=ease(k)*(120+seeded(i)*150)*e.u;g.font=(26+seeded(i+1)*26)+'px serif';g.fillStyle=i%2?'#fff':'#ffd400';g.fillText(i%2?'♪':'★',e.x+Math.cos(an)*r,e.y+Math.sin(an)*r-k*60)}},
 taekwondo(k,e){g.globalAlpha=Math.min(1,(1-k)*2.2);g.lineJoin='miter';const fr=Math.floor(k*18);for(let b=0;b<3;b++){const pts=[[e.x+(seeded(b+fr)-.5)*260,-20]];for(let i=1;i<9;i++)pts.push([e.x+(seeded(i*7+b*31+fr)-.5)*110*(1-i/9),-20+(e.gy+20)*i/9]);pts.push([e.x,e.gy]);for(const [w,c] of [[18,'#2f6bd8'],[9,'#7fe3ff'],[3,'#fff']]){g.strokeStyle=c;g.lineWidth=w*e.u*(b?.55:1);g.beginPath();for(const p of pts)g.lineTo(...p);g.stroke()}}
  g.strokeStyle='#7fe3ff';g.lineWidth=5;g.beginPath();g.ellipse(e.x,e.gy,ease(k)*220*e.u,ease(k)*80*e.u,0,0,7);g.stroke()},
 kungfu(k,e){g.globalAlpha=Math.min(1,(1-k)*2.5);const head=-260+k*820,at=s=>[e.x+e.d*s*e.u,e.y+Math.sin(s*.022+1)*62*e.u];g.lineCap='round';
  for(let i=30;i>=0;i--){const s=head-i*15,[x,y]=at(s),r=(30-i*.7)*e.u;g.fillStyle='#8a4b00';g.beginPath();g.arc(x,y,r+4,0,7);g.fill();g.fillStyle=i%2?'#ffd23f':'#ffab1f';g.beginPath();g.arc(x,y,r,0,7);g.fill();if(i%3==1){g.fillStyle='#d4202b';g.beginPath();g.moveTo(x-9,y-r);g.lineTo(x,y-r-18*e.u);g.lineTo(x+9,y-r);g.fill()}}
  const [x,y]=at(head+24);g.translate(x,y);g.scale(e.d*e.u,e.u);g.fillStyle='#ffd23f';g.strokeStyle='#8a4b00';g.lineWidth=4;g.beginPath();g.moveTo(-30,-34);g.lineTo(34,-24);g.lineTo(76,-6);g.lineTo(26,4);g.lineTo(70,26);g.lineTo(4,36);g.lineTo(-34,22);g.closePath();g.fill();g.stroke();g.beginPath();g.moveTo(-14,-30);g.quadraticCurveTo(-40,-72,-76,-66);g.moveTo(2,-28);g.quadraticCurveTo(-10,-64,-40,-80);g.moveTo(70,-6);g.quadraticCurveTo(110,-14,96,-44);g.stroke();g.fillStyle='#d4202b';g.beginPath();g.arc(14,-14,8,0,7);g.fill()},
 arnis(k,e){const a=Math.min(1,(1-k)*2.5);for(let i=0;i<6;i++){const t=Math.min(1,Math.max(0,(k-i*.07)*5));if(!t)continue;const an=(i%2?-1:1)*(.72+seeded(i)*.2),L=250*e.u,ox=(seeded(i+4)-.5)*70,oy=(seeded(i+8)-.5)*70,c=Math.cos(an),s2=Math.sin(an);g.globalAlpha=a;
   for(const [w,col] of [[26,'#ff7a18'],[12,'#ffd98a'],[4,'#fff']]){g.fillStyle=col;const x0=e.x+ox-c*L,y0=e.y+oy-s2*L,x1=x0+c*L*2*t,y1=y0+s2*L*2*t,mx=(x0+x1)/2,my=(y0+y1)/2;g.beginPath();g.moveTo(x0,y0);g.lineTo(mx-s2*w/2,my+c*w/2);g.lineTo(x1,y1);g.lineTo(mx+s2*w/2,my-c*w/2);g.fill()}}},
 wrestler(k,e){const a=Math.min(1,(1-k)*2.2),h=Math.sin(Math.min(1,k*1.4)*Math.PI*.7);g.globalAlpha=a;for(let i=0;i<9;i++){const x=e.x+(i-4)*34*e.u,ht=(90+seeded(i)*170)*h*e.u*(1-Math.abs(i-4)*.12);g.fillStyle='#3a1a12';g.beginPath();g.moveTo(x-28*e.u,e.gy+8);g.lineTo(x+(seeded(i+3)-.5)*20,e.gy-ht);g.lineTo(x+28*e.u,e.gy+8);g.fill();g.fillStyle=i%2?'#ff4a1c':'#ffb020';g.beginPath();g.moveTo(x-9*e.u,e.gy+8);g.lineTo(x,e.gy-ht*.72);g.lineTo(x+9*e.u,e.gy+8);g.fill()}
  for(let i=0;i<26;i++){const vx=(seeded(i)-.5)*520,vy=380+seeded(i+11)*420;g.fillStyle=i%3?'#ff7a18':'#ffe27a';g.beginPath();g.arc(e.x+vx*k*e.u,e.gy-(vy*k-620*k*k)*e.u,(5+seeded(i+2)*9)*e.u,0,7);g.fill()}},
 sumo(k,e){const drop=Math.min(1,k*4),y=e.y-(1-drop*drop)*420,u=e.u*2.3;g.globalAlpha=Math.min(1,(1-k)*2.2);g.translate(e.x,y);g.scale(u,u);g.shadowColor='#ffcf66';g.shadowBlur=30;g.fillStyle='#ffe9b0';g.strokeStyle='#a8660a';g.lineWidth=3;
  const cap=(x,yy,w,h,r)=>{g.save();g.translate(x,yy);g.rotate(r);g.beginPath();g.roundRect(-w/2,-h/2,w,h,w/2);g.fill();g.stroke();g.restore()};cap(-33,-40,19,62,-.22);cap(-11,-52,20,72,-.06);cap(12,-50,20,70,.08);cap(34,-38,18,58,.24);cap(-48,8,20,52,-1);cap(0,6,84,76,0)},
 ninja(k,e){const a=Math.min(1,(1-k)*2.5);g.globalAlpha=a*.62;g.fillStyle='#07000a';g.fillRect(-40,-40,W+80,H+80);g.globalAlpha=a;g.fillStyle='#ff2d55';g.beginPath();g.arc(e.x,e.y-70*e.u,120*e.u,0,7);g.fill();
  const t=Math.min(1,k*3.5);g.save();g.translate(e.x,e.y);g.rotate(-.6*e.d);g.fillStyle='#fff';const L=W*t;g.beginPath();g.moveTo(-L,0);g.lineTo(0,-13*(1-k));g.lineTo(L,0);g.lineTo(0,13*(1-k));g.fill();g.restore();
  g.fillStyle='#ff8aa0';for(let i=0;i<26;i++){const p=(seeded(i)+k*.5)%1;g.save();g.translate(e.x+(seeded(i+5)-.5)*420,p*H);g.rotate(k*9+i);g.beginPath();g.ellipse(0,0,8,4,0,0,7);g.fill();g.restore()}},
 kickbox(k,e){const t=Math.min(1,k*3),sx=e.x-e.d*330,sy=e.y-330,x=sx+(e.x-sx)*t,y=sy+(e.y-sy)*t;g.globalCompositeOperation='lighter';g.globalAlpha=Math.min(1,(1-k)*2);
  for(const [w,c] of [[58,'#c4161c'],[36,'#ffa62b'],[16,'#fff3c0']]){g.fillStyle=c;const dx=x-sx,dy=y-sy,l=Math.hypot(dx,dy)||1,nx=-dy/l*w*e.u*(1-k*.7),ny=dx/l*w*e.u*(1-k*.7);g.beginPath();g.moveTo(x+(sx-x)*(.3+k*.7),y+(sy-y)*(.3+k*.7));g.lineTo(x+nx,y+ny);g.arc(x,y,Math.hypot(nx,ny),Math.atan2(ny,nx),Math.atan2(ny,nx)-Math.PI,true);g.fill()}
  if(t>=1){const b=(k-.33)/.67;g.fillStyle='#ffe27a';g.translate(x,y);g.rotate(b);star(0,0,(60+ease(b)*170)*e.u*(1-b*.5));g.globalAlpha=1-b;g.fill()}},
 wingchun(k,e){const a=Math.min(1,(1-k)*1.8),grow=ease(Math.min(1,k*3.5));g.globalAlpha=a;g.lineJoin='miter';const rays=[];for(let i=0;i<13;i++){const an=i/13*TAU+(seeded(i)-.5)*.3,pts=[[e.x,e.y]];for(let j=1;j<=4;j++){const r=j*95*grow*(.7+seeded(i*5+j)*.6),aa=an+(seeded(i+j*17)-.5)*.35;pts.push([e.x+Math.cos(aa)*r,e.y+Math.sin(aa)*r])}rays.push(pts)}
  for(const [w,c] of [[7,'#1a3a55'],[3,'#bff4ff'],[1,'#fff']]){g.strokeStyle=c;g.lineWidth=w;for(const p of rays){g.beginPath();for(const v of p)g.lineTo(...v);g.stroke()}for(const j of [1,2]){g.beginPath();for(let i=0;i<=13;i++)g.lineTo(...rays[i%13][j]);g.stroke()}}},
 lucha(k,e){const C=['#ffd400','#e03a3a','#2a7fff','#3ddc84','#ff5fd2','#fff'];g.globalAlpha=Math.min(1,(1-k)*2.2);for(let i=0;i<70;i++){const an=seeded(i)*TAU,r=ease(Math.min(1,k*1.6))*(60+seeded(i+1)*340)*e.u;g.save();g.translate(e.x+Math.cos(an)*r,e.y+Math.sin(an)*r*.7+k*k*220);g.rotate(k*14+i);g.fillStyle=C[i%6];if(i%3)g.fillRect(-7,-4,14,8);else{g.beginPath();g.moveTo(-10,-7);g.lineTo(10,-7);g.lineTo(0,13);g.fill()}g.restore()}
  g.strokeStyle='#ffd400';g.lineWidth=12*(1-k);g.beginPath();g.ellipse(e.x,e.gy,ease(k)*280*e.u,ease(k)*95*e.u,0,0,7);g.stroke()}};
function drawSpecial(real){const e=SFX;if(!e)return;e.t+=real;const k=e.t/SFXT;if(k>=1){SFX=null;return}g.save();FINISH[e.style](k,e);g.restore()}
// while the move runs, the user gives off its theme color
function aura(f,n){const col=SPECIAL[f.style][1],S=f.scr;for(let i=0;i<n;i++)fx.push({t:'s',x:S.x+(Math.random()-.5)*80*S.sc,y:S.gy-(f.y+Math.random()*60)*S.sc,vx:0,vy:-380-Math.random()*260,col:Math.random()<.7?col:'#fff',l:1,life:420})}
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