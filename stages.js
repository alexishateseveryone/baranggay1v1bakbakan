// Camera projection and the 3D stages
// during a special the camera pulls out wide and follows the fighter doing it
const ULT_ZOOM=.4; // smaller = wider
// during a special the camera works like a film crew: it frames both fighters, pushes in while power gathers, swings around on every hit
// with a punch-in that settles back, whips on teleports, tilts down for launches, goes wide and side-on for projectiles, and pulls right out when the finisher is coming, and stays wide and low for it
const CAMD={u:null,i:-1,dir:1,kick:0,swing:0};
const clampC=(v,a,b)=>Math.max(a,Math.min(b,v));
function camUpdate(dt){const A=P1.p,B=BOT.p,U=ULT&&ULT.f;
 if(!U){CAMD.u=null;const k=Math.min(1,dt*.006),tx=(A.x+B.x)/2,tz=(A.z+B.z)/2,tZoom=Math.min(.64,440/(Math.hypot(B.x-A.x,B.z-A.z)+480));
  cam.mx+=(tx-cam.mx)*k;cam.mz+=(tz-cam.mz)*k;cam.z+=(tZoom-cam.z)*k;
  // glide back to the normal view after a special
  if(cam.a)cam.a+=(0-cam.a)*Math.min(1,k*1.6);if(cam.p!=null)cam.p+=(PITCH-cam.p)*Math.min(1,k*1.6);return}
 const L=ULT,b=L.beats[L.i]||{},o=U.opp;
 if(CAMD.u!==L){CAMD.u=L;CAMD.i=-1;CAMD.dir=Math.random()<.5?-1:1;CAMD.kick=0;CAMD.swing=CAMD.dir*.2}
 if(CAMD.i!==L.i){CAMD.i=L.i;
  if(b.h){CAMD.kick=b.h>2?.3:b.h>1?.17:.08;CAMD.dir*=-1;CAMD.swing=CAMD.dir*(b.h>2?.5:b.h>1?.34:.22)}
  else if(b.hide||b.tp){CAMD.swing=-CAMD.swing*.7+CAMD.dir*.28}}
 CAMD.kick*=Math.pow(.992,dt);
 const ax=U.p.x,az=U.p.z,ox=o?o.p.x:ax,oz=o?o.p.z:az,dist=Math.hypot(ox-ax,oz-az),z0=clampC(560/(dist+620),.34,.6),height=Math.max(L.v?L.v.y:0,L.v?L.v.oy:0);
 let w=.5,z=z0,yaw=CAMD.swing*.55,pit=PITCH;
 // is the finisher within the next 1.4 seconds? then pull right out so the whole thing is in frame
 let fin=-1;{let t=0;for(let q=L.i;q<L.beats.length&&t<1400;q++){if(L.beats[q].h>=3){fin=t;break}t+=L.beats[q].d||0}}
 if(fin>=0&&!(SFX&&SFX.style==U.style)){z=.33;pit=PITCH-.04;yaw=CAMD.dir*.12;w=.5}
 else if(b.charge||b.pc){z=z0*1.3;pit=PITCH-.1;yaw=CAMD.dir*.16;w=.35}                           // power gathers: slow push-in
 else if(b.proj){z=.37;yaw=CAMD.dir*.5;pit=PITCH-.16;w=.6}                                    // projectile: wide and side-on to follow it
 else if(b.h>=3||(SFX&&SFX.style==U.style)){z=.42;pit=PITCH-.2;yaw=CAMD.dir*.3;w=.5}        // finisher hit and its effect: still wide, a little lower
 else if(b.h){z=z0*1.16;yaw=CAMD.swing*.8}                                                    // every hit: swing round and punch in
 pit-=.24*clampC(height/260,0,1);                                                              // launched into the air: tilt to follow
 pit=clampC(pit,.42,PITCH);z*=1+(fin>=0?CAMD.kick*.3:CAMD.kick);
 const lim=AREA.x*.9,lz0=AREA.back*.85,lz1=AREA.front*.85;       // never drift out to the very edge of the arena
 const k=Math.min(1,dt*.009);
 cam.mx+=(clampC(ax+(ox-ax)*w,-lim,lim)-cam.mx)*k;cam.mz+=(clampC(az+(oz-az)*w,lz0,lz1)-cam.mz)*k;
 cam.z+=(z-cam.z)*Math.min(1,dt*.011);
 cam.a=(cam.a||0)+(yaw-(cam.a||0))*Math.min(1,dt*.006);
 cam.p=(cam.p==null?PITCH:cam.p)+(pit-(cam.p==null?PITCH:cam.p))*Math.min(1,dt*.006)}
// cam.a yaw, cam.p pitch, cam.oy shifts the picture down (used by the select-screen director)
function proj(x,z){const a=cam.a||0,p=cam.p||PITCH,dx=x-cam.mx,dz=z-cam.mz,rx=dx*Math.cos(a)-dz*Math.sin(a),rz=dx*Math.sin(a)+dz*Math.cos(a),d=Math.max(60,DIST-rz*Math.cos(p)),F=cam.z*DIST;return{x:W/2+(cam.ox||0)+F*rx/d,gy:H/2+(cam.oy||0)+F*rz*Math.sin(p)/d,sc:F/d,d}}
function arena(){g.fillStyle='#b08a5a';g.fillRect(0,0,W,H);g.beginPath();for(const [x,z] of [[-470,-300],[470,-300],[470,300],[-470,300]]){const q=proj(x,z);g.lineTo(q.x,q.gy)}g.closePath();g.fillStyle='#c9a06a';g.fill()}
// ---------- 3D stages (top-down) ----------
const STG={lote:'Bakanteng lote',court:'Basketball court',kalye:'Kalye',rooftop:'Rooftop',beach:'Tabing dagat'};let stage='lote',T3,SC3,CAM,SUN,FX3,FXC,props=[],flags=[];
const tex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return new THREE.CanvasTexture(c)};
let GRAD;
function toon(o){if(!GRAD){GRAD=new THREE.DataTexture(new Uint8Array([125,125,125,195,195,195,255,255,255]),3,1,THREE.RGBFormat);GRAD.minFilter=GRAD.magFilter=THREE.NearestFilter;GRAD.needsUpdate=true}return new THREE.MeshToonMaterial(Object.assign({gradientMap:GRAD},o))}
const MC={},mat=c=>MC[c]||(MC[c]=toon({color:c}));
function mesh(p,geo,c,x,y,z){const m=new THREE.Mesh(geo,c.isMaterial?c:mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
const box=(p,w,h,d,c,x,y,z)=>mesh(p,new THREE.BoxGeometry(w,h,d),c,x,y+h/2,z),cyl=(p,r,h,c,x,y,z,r2=r)=>mesh(p,new THREE.CylinderGeometry(r2,r,h,10),c,x,y+h/2,z),ball=(p,r,c,x,y,z)=>mesh(p,new THREE.SphereGeometry(r,9,7),c,x,y,z);
const sign=(p,t,w,h,x,y,z,bg='#fff',fg='#c4161c')=>mesh(p,new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex(512,Math.round(512*h/w),(q,W,H)=>{q.fillStyle=bg;q.fillRect(0,0,W,H);q.fillStyle=fg;q.font=Math.min(H*.55,W/t.length*1.5)+'px Bungee, Impact';q.textAlign='center';q.textBaseline='middle';q.fillText(t,W/2,H/2)})}),x,y,z);
const rnd=(a,b)=>a+Math.random()*(b-a),pickC=a=>a[Math.random()*a.length|0],COL=['#e0405a','#2a7fff','#ffd23f','#35c96b','#fff'];
const gem3=(p,r,c,x,y,z,sy=1)=>{const o=mesh(p,new THREE.IcosahedronGeometry(r,0),c,x,y,z);o.scale.y=sy;o.rotation.y=x+z;return o};
const palm=p=>{p.userData.sway=1;let x=0;for(let i=0;i<6;i++){cyl(p,11-i,34,i%2?'#8a6a3a':'#7a5a30',x,i*32,0,9-i);x+=i*1.3}
 for(let i=0;i<7;i++){const arm=new THREE.Group();arm.position.set(x,194,0);arm.rotation.y=i*.9;p.add(arm);const c=i%2?'#2f9e4f':'#48bd62';
  for(const [px,py,len,tilt,r] of [[34,6,72,.22,18],[94,-10,64,-.55,13]]){const l=mesh(arm,new THREE.ConeGeometry(r,len,4),c,px,py,0);l.rotation.z=-Math.PI/2+tilt;l.scale.x=.3}}
 for(const [a,b] of [[9,6],[-7,8],[2,-9]])gem3(p,9,'#6b4a22',x+a,186,b)};
const tree=p=>{p.userData.sway=1;cyl(p,17,95,'#6f4a2a',0,0,0,9);for(const s of [-1,1]){const l=cyl(p,6,60,'#6f4a2a',s*18,66,0,3);l.rotation.z=-s*.7}
 for(const [x,y,z,r,c] of [[0,148,0,62,'#4c9a3d'],[-48,116,16,42,'#3b7f35'],[50,122,-8,46,'#3b7f35'],[10,192,6,38,'#63b348'],[-24,170,30,32,'#63b348']])gem3(p,r,c,x,y,z,.82);for(let i=0;i<6;i++)gem3(p,7,'#ffc933',rnd(-60,60),rnd(95,160),rnd(42,62))};
const post=p=>{cyl(p,10,300,'#77685a',0,0,0,7);box(p,9,9,96,'#5a4c40',0,268,0);for(const z of [-38,0,38])cyl(p,3,10,'#d9e2e6',0,276,z);box(p,22,30,18,'#8a9098',0,215,14)};
function wireLine(z){const xs=[-1500,-560,560,1500],m=mat('#2a2a30');for(const x of [-1500,1500]){const p=new THREE.Group();p.position.set(x,0,z);post(p);fuse(p);SC3.add(p)}
 for(let i=0;i<3;i++)for(const dz of [-38,0,38]){const V=THREE.Vector3,c=new THREE.QuadraticBezierCurve3(new V(xs[i],286,z+dz),new V((xs[i]+xs[i+1])/2,246,z+dz),new V(xs[i+1],286,z+dz));SC3.add(new THREE.Mesh(new THREE.TubeGeometry(c,20,1.4,4),m))}}
const person=(p,x,y,z)=>{cyl(p,14,38,pickC(COL),x,y,z,10);ball(p,13,pickC(['#e8a878','#c98a5c','#a86f47']),x,y+50,z)};
const crate=(p,x,z,s=34)=>{box(p,s,s,s,'#b5803f',x,0,z);box(p,s+2,6,s+2,'#7d5426',x,s/2-3,z)};
const chicken=p=>{ball(p,13,'#fff',0,15,0);ball(p,7,'#fff',12,28,0);box(p,7,4,4,'#ff9a1f',19,25,0);box(p,3,8,3,'#e0405a',12,34,0)};
// ---------- the fighting area: open floor, breakable walls on three sides, knockable props ----------
const AREA={x:470,back:-300,front:300,alley:150};
// geometry and textured materials are shared, so rebuilding the walls each round costs very little
const GEO={},TM={};
const bgeo=(w,h,d)=>GEO[`b${w},${h},${d}`]||(GEO[`b${w},${h},${d}`]=new THREE.BoxGeometry(w,h,d));
const cgeo=(rt,rb,h,n=10)=>GEO[`c${rt},${rb},${h},${n}`]||(GEO[`c${rt},${rb},${h},${n}`]=new THREE.CylinderGeometry(rt,rb,h,n));
const sgeo=r=>GEO['s'+r]||(GEO['s'+r]=new THREE.SphereGeometry(r,10,8));
const tgeo=(r,t)=>GEO[`t${r},${t}`]||(GEO[`t${r},${t}`]=new THREE.TorusGeometry(r,t,8,18));
const tmat=(key,w,h,fn)=>TM[key]||(TM[key]=toon({map:tex(w,h,fn)}));
const grain=(q,W,H,n,a=.18)=>{for(let i=0;i<n;i++){q.fillStyle=Math.random()<.5?`rgba(0,0,0,${a})`:`rgba(255,255,255,${a*.8})`;q.fillRect(rnd(0,W),rnd(0,H),rnd(1,3),rnd(1,3))}};
const blockMat=(key,base,mortar)=>tmat(key,128,64,(q,W,H)=>{q.fillStyle=mortar;q.fillRect(0,0,W,H);q.fillStyle=base;q.fillRect(3,3,W-6,H-6);grain(q,W,H,500);const gr=q.createLinearGradient(0,0,0,H);gr.addColorStop(0,'rgba(255,255,255,.14)');gr.addColorStop(1,'rgba(0,0,0,.22)');q.fillStyle=gr;q.fillRect(3,3,W-6,H-6)});
const woodMat=()=>tmat('wood',128,128,(q,W,H)=>{q.fillStyle='#b5803f';q.fillRect(0,0,W,H);for(let i=0;i<40;i++){q.strokeStyle=pickC(['#7d542688','#d9a86466']);q.lineWidth=rnd(1,3);const y=rnd(0,H);q.beginPath();q.moveTo(0,y);q.bezierCurveTo(W*.3,y+rnd(-8,8),W*.7,y+rnd(-8,8),W,y);q.stroke()}q.strokeStyle='#5a3a18';q.lineWidth=8;q.strokeRect(4,4,W-8,H-8);q.fillStyle='#333';for(const x of [14,W-14])for(const y of [14,H-14]){q.beginPath();q.arc(x,y,3,0,7);q.fill()}});
const yeroMat=c=>tmat('yero'+c,64,128,(q,W,H)=>{q.fillStyle=c;q.fillRect(0,0,W,H);for(let x=0;x<W;x+=10){q.fillStyle='rgba(255,255,255,.28)';q.fillRect(x,0,3,H);q.fillStyle='rgba(0,0,0,.28)';q.fillRect(x+5,0,3,H)}for(let i=0;i<14;i++){q.fillStyle='rgba(140,70,20,.3)';q.beginPath();q.ellipse(rnd(0,W),rnd(H*.6,H),rnd(3,10),rnd(5,18),0,0,7);q.fill()}});
const stagePart=(p,geo,m,x,y,z,ry=0)=>{const o=new THREE.Mesh(geo,m.isMaterial?m:mat(m));o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;p.add(o);return o};

// state of everything that can move
let WORLD=null,WALLS=[],ITEMS=[],BITS=[],CHICKS=[],FANS=[],CHEER=0;
const OFF={x:0,z:0};
// each stage builds its own wall: a list of pieces for one stretch of length len, running along local x
const WALLKIND={
 lote(g,len){const m=blockMat('chb','#a9a39a','#6f6a63'),n=Math.round(len/46),w=len/n;for(let r=0;r<4;r++)for(let i=0;i<n;i++){const off=r%2?w/2:0,x=-len/2+i*w+w/2+off;if(x>len/2)continue;stagePart(g,bgeo(w-1,22,26),m,x,11+r*22,0)}stagePart(g,cgeo(2,2,30,5),'#8a4a2a',-len/2+4,103,0)},
 court(g,len){const a=blockMat('cblue','#2f6fb5','#dfe6ee'),b=blockMat('cred','#c4362c','#dfe6ee'),n=Math.round(len/40),w=len/n;for(let r=0;r<3;r++)for(let i=0;i<n;i++)stagePart(g,bgeo(w-1,21,20),r==1?b:a,-len/2+i*w+w/2,11+r*22,0);stagePart(g,bgeo(len,4,6),'#8a9098',0,118,0);for(let i=0;i<=8;i++)stagePart(g,cgeo(1.2,1.2,52,5),'#aab2bc',-len/2+i*len/8,92,0);for(const y of [78,92,106])stagePart(g,bgeo(len,1.5,1.5),'#aab2bc',0,y,0)},
 kalye(g,len){const cols=['#7f95a6','#a8604a','#5f8f78','#9aa4ad'],n=Math.round(len/30),w=len/n,c=pickC(cols);for(let i=0;i<n;i++)stagePart(g,bgeo(w-.5,rnd(80,92)|0,5),yeroMat(i%4==3?pickC(cols):c),-len/2+i*w+w/2,45,rnd(-2,2));for(const x of [-len/2+4,len/2-4])stagePart(g,bgeo(9,100,11),woodMat(),x,50,6);stagePart(g,bgeo(len,8,6),woodMat(),0,66,6)},
 rooftop(g,len){const m=blockMat('brick','#9a5348','#c9bfb2'),n=Math.round(len/34),w=len/n;for(let r=0;r<4;r++)for(let i=0;i<n;i++){const x=-len/2+i*w+w/2+(r%2?w/2:0);if(x<len/2)stagePart(g,bgeo(w-1,13,24),m,x,7+r*14,0)}const k=Math.round(len/60);for(let i=0;i<k;i++)stagePart(g,bgeo(len/k-1,9,34),'#8e8a9a',-len/2+(i+.5)*len/k,61,0)},
 beach(g,len){const n=Math.round(len/15);for(let i=0;i<n;i++){const h=rnd(62,78)|0;stagePart(g,cgeo(5,5.5,h,7),i%3?'#c9a15a':'#b58a44',-len/2+(i+.5)*len/n,h/2,0)}for(const y of [24,52])stagePart(g,bgeo(len,6,4),'#8a6a3a',0,y,7)}};
function wallSegments(){WALLS=[];const add=(side,a,b)=>{const g3=new THREE.Group(),len=b-a,mid=(a+b)/2;WALLKIND[stage](g3,len);
   if(side=='back')g3.position.set(mid,0,AREA.back-16);else{g3.position.set((side=='left'?-1:1)*(AREA.x+16),0,mid);g3.rotation.y=Math.PI/2}
   // an intact wall is drawn as a few fused meshes; the loose bricks only appear once it breaks
   const sh=g3.clone();sh.position.copy(g3.position);sh.rotation.copy(g3.rotation);fuse(sh);g3.visible=false;WORLD.add(sh);WORLD.add(g3);WALLS.push({side,a,b,g:g3,sh,broken:0})};
 const bw=AREA.x*2/6,sw=(AREA.front-AREA.back)/4;for(let i=0;i<6;i++)add('back',-AREA.x+i*bw,-AREA.x+(i+1)*bw);for(const s of ['left','right'])for(let i=0;i<4;i++)add(s,AREA.back+i*sw,AREA.back+(i+1)*sw)}
// throw a mesh: it becomes a free body with its own spin
let SHF=0;
function loosen(m,vx,vy,vz){m.userData.bit=1;m.matrixAutoUpdate=true;if(m.parent!==WORLD){const p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();m.updateWorldMatrix(true,false);m.matrixWorld.decompose(p,q,s);WORLD.add(m);m.position.copy(p);m.quaternion.copy(q);m.scale.set(1,1,1)}
 let b=BITS.find(b=>b.m===m);if(!b){const P=m.geometry.parameters||{};b={m,half:Math.min(P.height??P.radius*2??P.tube*2??10,P.width??99,P.depth??99)/2};BITS.push(b)}
 Object.assign(b,{vx,vy,vz,rx:rnd(-9,9),ry:rnd(-6,6),rz:rnd(-9,9),rest:0})}
function breakWall(w,x,z,dx,dz,power=1){if(!w||w.broken)return;w.broken=1;CHEER=1600;if(w.sh){WORLD.remove(w.sh);w.sh=null}w.g.visible=true;w.g.updateWorldMatrix(true,true);
 for(const m of [...w.g.children]){const p=m.getWorldPosition(new THREE.Vector3()),d=Math.hypot(p.x-x,p.z-z),near=Math.max(.12,1-d/150)*power;
  loosen(m,dx*rnd(150,520)*near+rnd(-90,90),rnd(60,380)*near+p.y*.6,dz*rnd(150,520)*near+rnd(-90,90))}
 for(let i=0;i<(HQ?14:8);i++)cloud(x+rnd(-55,55),z+rnd(-45,45),{r:rnd(20,38),life:1900,vx:dx*rnd(20,190),vz:dz*rnd(20,190),vh:rnd(15,110),h:rnd(5,60)});
 for(let i=0;i<10;i++)rock(x,z,{r:rnd(3,8),h:rnd(10,70),vx:dx*rnd(60,320)+rnd(-100,100),vz:dz*rnd(60,320)+rnd(-80,80),vh:rnd(150,450)});
 sfx('groundbreak')||beep(70,.4,'sawtooth')}
// stops a body at a standing wall; a broken stretch lets it through into the alley behind
function wallHit(p,px,pz){let hit=null;
 const test=(side,now,was,along,line,sign)=>{if((was-line)*sign<=.5&&(now-line)*sign>0||(was-line)*sign>=26&&(now-line)*sign<26){const w=WALLS.find(w=>w.side==side&&along>=w.a&&along<=w.b);if(w&&!w.broken)return{w,at:(was-line)*sign<=.5?line:line+26*sign}}return null};
 const r=test('right',p.x,px,p.z,AREA.x,1),l=test('left',p.x,px,p.z,-AREA.x,-1),b=test('back',p.z,pz,p.x,AREA.back,-1);
 if(r){hit={w:r.w,nx:1,nz:0,x:p.x,z:p.z};p.x=r.at}if(l){hit={w:l.w,nx:-1,nz:0,x:p.x,z:p.z};p.x=l.at}if(b){hit={w:b.w,nx:0,nz:-1,x:p.x,z:p.z};p.z=b.at}
 const X=AREA.x+AREA.alley;p.x=Math.max(-X,Math.min(X,p.x));p.z=Math.max(AREA.back-AREA.alley,Math.min(AREA.front,p.z));return hit}
// Fighter.step still keeps bodies inside the old round limit, so it runs with the world centred on the fighter
function centred(f,fn){const dx=-f.p.x,dz=-f.p.z,old=new Set([...DUST,...ROCKS,...CRACKS]),move=(x,z)=>{for(const o of [P1,BOT]){o.p.x+=x;o.p.z+=z}cam.mx+=x;cam.mz+=z};
 move(dx,dz);OFF.x=-dx;OFF.z=-dz;try{fn()}finally{move(-dx,-dz);OFF.x=OFF.z=0;for(const e of [...DUST,...ROCKS,...CRACKS])if(!old.has(e)){e.x-=dx;e.z-=dz}}}
function areaStep(f,dt,o){const px=f.p.x,pz=f.p.z,sliding=f.state=='crit'||f.state=='skid';
 // slides and chase combos move fighters in world space and handle the walls themselves
 if(sliding||window.AirCombat?.rush){f.step(dt,o);return}
 centred(f,()=>f.step(dt,o));const sp=Math.hypot(f.p.x-px,f.p.z-pz)/Math.max(1,dt)*1000,hard=f.state=='air'||f.state=='slam'||f.hurt>0&&sp>170,h=wallHit(f.p,px,pz);
 if(h&&hard&&sp>90){breakWall(h.w,h.x,h.z,h.nx,h.nz);f.p.x=h.x;f.p.z=h.z;wallSlam(f,h,3)}}
function wallSlam(f,h,dmg){if(!train&&mode=='play')f.hp=Math.max(0,f.hp-dmg);f.hurt=200;const q=view(f.p.x,f.p.z);burst(q.x,q.gy-50*q.sc,'#ffa63a',1,'WALL BREAK!',Math.atan2(-.4,-h.nx||0),q.gy,q.sc,'heavy');
 impactHit('down',q.x,q.gy-60*q.sc);shake=28;freeze=Math.max(freeze,120);punch=.1}
// shock from a slam or a finisher throws whatever is near it
function worldShock(x,z,k=1){if(!WORLD)return;x+=OFF.x;z+=OFF.z;const R=130*k;
 for(const it of ITEMS)if(Math.hypot(it.x-x,it.z-z)<R+it.r)smashItem(it,(it.x-x)/R,(it.z-z)/R,.8*k);
 for(const b of BITS){const d=Math.hypot(b.m.position.x-x,b.m.position.z-z);if(d<R){b.vy=rnd(120,380)*(1-d/R);b.vx+=(b.m.position.x-x)*2;b.vz+=(b.m.position.z-z)*2;b.rest=0}}
 if(k>=.9)for(const w of WALLS){if(w.broken)continue;const wx=w.side=='back'?(w.a+w.b)/2:(w.side=='left'?-1:1)*AREA.x,wz=w.side=='back'?AREA.back:(w.a+w.b)/2;
  if(Math.hypot(wx-x,wz-z)<R*.85)breakWall(w,wx,wz,w.side=='left'?-1:w.side=='right'?1:0,w.side=='back'?-1:0,.7)}}
function smashItem(it,dx,dz,power=1){if(it.broken&&power<.7)return;it.broken=1;CHEER=Math.max(CHEER,700);for(const m of it.parts)loosen(m,dx*rnd(150,460)*power+rnd(-110,110),rnd(160,430)*power,dz*rnd(150,460)*power+rnd(-110,110));
 if(it.puff)for(let i=0;i<5;i++)cloud(it.x+rnd(-20,20),it.z+rnd(-20,20),{r:rnd(12,24),life:1100,vx:rnd(-80,80),vz:rnd(-60,60),vh:rnd(10,70),h:12})}
// ---------- props ----------
const PROPKIT={
 crate(a){a(bgeo(34,34,34),woodMat(),0,17,0);for(const x of [-16,16])for(const z of [-16,16])a(bgeo(6,37,6),'#7d5426',x,18,z);for(let i=0;i<5;i++)a(bgeo(32,3,6),woodMat(),0,3+i*7,18)},
 crates(a){a(bgeo(40,40,40),woodMat(),0,20,0);a(bgeo(32,32,32),woodMat(),38,16,6);a(bgeo(28,28,28),woodMat(),6,54,0)},
 drum(a){const c=pickC(['#3f6f8f','#b5532f','#4f7d4a']);a(cgeo(23,23,58),c,0,29,0);for(const y of [14,44])a(cgeo(25,25,4),'#2c2c30',0,y,0);a(cgeo(21,21,3),'#55555c',0,59,0)},
 tires(a){for(let j=0;j<3;j++)a(tgeo(24,10),'#222228',rnd(-4,4),10+j*19,rnd(-4,4)).rotation.x=Math.PI/2},
 pot(a){a(cgeo(19,13,30),'#b5532f',0,15,0);a(cgeo(22,22,5),'#8f3f22',0,31,0);for(let i=0;i<7;i++)a(sgeo(12),i%2?'#3b7f35':'#57a345',rnd(-12,12),44+rnd(-6,10),rnd(-12,12))},
 chair(a){const c=pickC(['#e8eef2','#d92f3a','#2a7fff']);a(bgeo(34,5,32),c,0,28,0);a(bgeo(34,34,5),c,0,48,-14);for(const x of [-14,14])for(const z of [-12,12])a(bgeo(4,28,4),c,x,14,z)},
 table(a){a(bgeo(96,6,48),woodMat(),0,42,0);for(const x of [-40,40])for(const z of [-18,18])a(bgeo(6,40,6),woodMat(),x,20,z);for(let i=0;i<5;i++)a(cgeo(5,6,18,8),pickC(['#2f9e4f','#c98a2a','#c4161c']),-36+i*18,54,rnd(-10,10))},
 sacks(a){for(const [x,y,z] of [[0,13,0],[34,13,6],[16,35,2]]){const s=a(sgeo(20),'#d9c79a',x,y,z);s.scale.set(1.1,.7,.85)}},
 fruit(a){a(bgeo(58,26,42),woodMat(),0,13,0);for(let i=0;i<14;i++)a(sgeo(8),pickC(['#ffc933','#3ddc84','#ff7a2a','#e0405a']),-22+(i%5)*11+rnd(-2,2),30+(i/5|0)*7,-12+(i%3)*11)},
 cooler(a){a(bgeo(54,30,34),'#d92f3a',0,15,0);a(bgeo(56,8,36),'#f4f4f4',0,34,0);for(let i=0;i<4;i++)a(cgeo(4,4,16,7),'#2a7fff',-18+i*12,46,0)},
 balls(a){for(const [x,y,z] of [[0,14,0],[30,14,8],[14,14,-24]])a(sgeo(14),'#d9691f',x,y,z)},
 vent(a){a(bgeo(62,40,46),'#c9ced6',0,20,0);a(cgeo(17,17,5,14),'#4a4e58',0,43,0);for(let i=0;i<4;i++)a(bgeo(50,3,3),'#6a707c',0,10+i*8,24)},
 cocos(a){for(let i=0;i<7;i++)a(sgeo(10),i%2?'#6b4a22':'#7a5a2c',rnd(-22,22),10+(i>4?15:0),rnd(-22,22))},
 boards(a){for(let i=0;i<3;i++){const s=a(bgeo(20,104,5),['#ff7ab8','#2fd0c8','#ffd23f'][i],i*24-24,52,0);s.rotation.z=rnd(-.08,.08)}}};
const STAGEPROPS={lote:['crates','drum','tires','sacks','pot','crate','tires','drum'],court:['balls','chair','cooler','chair','drum','crate','chair','cooler'],kalye:['table','chair','fruit','pot','drum','chair','crate','pot'],rooftop:['vent','crates','drum','pot','vent','crate','tires','chair'],beach:['cocos','boards','cooler','chair','fruit','table','cocos','crate']};
// spots hug the walls, leaving the middle of the floor open
const SPOTS=[[-405,-240],[-235,-258],[120,-262],[330,-245],[-425,-60],[428,-90],[-420,200],[418,185]];
function addProp(kind,x,z){const parts=[],ry=Math.atan2(-x,-z),c=Math.cos(ry),s=Math.sin(ry),a=(geo,m,px,py,pz)=>{const o=stagePart(WORLD,geo,m,x+px*c+pz*s,py,z-px*s+pz*c,ry);parts.push(o);return o};PROPKIT[kind](a);ITEMS.push({x,z,r:34,parts,broken:0,puff:/sacks|pot|tires|crate/.test(kind)})}
function addChicken(x,z){const h=new THREE.Group();stagePart(h,sgeo(12),'#f4efe4',0,16,0).scale.set(1.2,1,.95);stagePart(h,sgeo(6),'#f4efe4',12,28,0);stagePart(h,bgeo(7,4,4),'#ff9a1f',19,27,0);stagePart(h,bgeo(3,7,6),'#e0405a',11,35,0);stagePart(h,bgeo(10,12,3),'#d9cdb8',-15,22,0).rotation.z=.6;for(const s of [-4,4])stagePart(h,bgeo(2,8,2),'#ff9a1f',0,4,s);h.position.set(x,0,z);WORLD.add(h);CHICKS.push({g:h,vx:0,vz:0,y:0,vy:0,t:rnd(0,9)})}
function resetWorld(){if(!SC3)return;if(WORLD){const shared=new Set(Object.values(GEO));WORLD.traverse(o=>{if(o.isMesh&&o.geometry&&!shared.has(o.geometry))o.geometry.dispose()});SC3.remove(WORLD)}PREV.clear();WORLD=new THREE.Group();SC3.add(WORLD);ITEMS=[];BITS=[];CHICKS=[];CHEER=0;
 wallSegments();STAGEPROPS[stage].forEach((k,i)=>addProp(k,...SPOTS[i]));if(stage=='lote'||stage=='kalye')for(const p of [[-300,-190],[260,-200],[-370,120]])addChicken(...p)}
// props get bumped or smashed, debris falls, chickens run, the crowd reacts
const PREV=new Map();
function stepWorld(dt){if(!WORLD||!dt)return;const s=dt/1000;
 for(const f of [P1,BOT]){const was=PREV.get(f)||{x:f.p.x,z:f.p.z},mx=(f.p.x-was.x)/s,mz=(f.p.z-was.z)/s,sp=Math.hypot(mx,mz);PREV.set(f,{x:f.p.x,z:f.p.z});
  const thrown=f.state=='air'||f.state=='slam'||f.state=='skid'||f.state=='crit'||f.state=='down';
  for(const it of ITEMS){const dx=it.x-f.p.x,dz=it.z-f.p.z,d=Math.hypot(dx,dz);if(d>it.r+38)continue;const l=d||1;
   if(thrown&&sp>110){smashItem(it,(mx/sp+dx/l)*.7,(mz/sp+dz/l)*.7,1);shake=Math.max(shake,12)}
   else if(sp>420&&!it.broken)smashItem(it,mx/sp,mz/sp,.55)
   else if(!it.broken&&sp>5&&sp<900){const push=Math.min(it.r+38-d,sp*s*1.2);it.x+=dx/l*push;it.z+=dz/l*push;for(const m of it.parts){m.position.x+=dx/l*push;m.position.z+=dz/l*push}}}
  // walking through rubble kicks it aside
  if(sp>60)for(const b of BITS){const p=b.m.position,d=Math.hypot(p.x-f.p.x,p.z-f.p.z);if(d<34&&p.y<30&&b.rest){b.vx=mx*.7+rnd(-60,60);b.vz=mz*.7+rnd(-60,60);b.vy=rnd(60,170);b.rest=0}}
  for(const h of CHICKS){const p=h.g.position,dx=p.x-f.p.x,dz=p.z-f.p.z,d=Math.hypot(dx,dz)||1;if(d<95&&(sp>40||f.atk)){h.vx=dx/d*260+rnd(-60,60);h.vz=dz/d*260+rnd(-60,60);if(!h.y)h.vy=rnd(160,280)}}}
 for(const b of BITS){if(b.rest)continue;b.m.matrixAutoUpdate=true;const p=b.m.position;b.vy-=1400*s;p.x+=b.vx*s;p.y+=b.vy*s;p.z+=b.vz*s;b.m.rotation.x+=b.rx*s;b.m.rotation.y+=b.ry*s;b.m.rotation.z+=b.rz*s;
  if(p.y<b.half){p.y=b.half;b.vy=b.vy<-130?-b.vy*.3:0;b.vx*=.62;b.vz*=.62;b.rx*=.5;b.ry*=.5;b.rz*=.5;if(!b.vy&&Math.hypot(b.vx,b.vz)<30){b.rest=1;b.m.updateMatrix();b.m.matrixAutoUpdate=false;if(!HQ)b.m.castShadow=false}}}
 // rubble stays where it fell, but only so much of it: the oldest settled pieces leave the scene
 {const CAP=HQ?150:60;if(BITS.length>CAP){let n=BITS.length-CAP;for(let i=0;i<BITS.length&&n>0;i++){const b=BITS[i];if(b.rest){if(b.m.parent)b.m.parent.remove(b.m);BITS.splice(i--,1);n--}}}}
 for(const h of CHICKS){const p=h.g.position;h.t+=s;p.x=Math.max(-AREA.x+20,Math.min(AREA.x-20,p.x+h.vx*s));p.z=Math.max(AREA.back+20,Math.min(AREA.front-20,p.z+h.vz*s));h.vy-=900*s;h.y=Math.max(0,h.y+h.vy*s);if(!h.y)h.vy=0;
  const v=Math.hypot(h.vx,h.vz);h.vx*=Math.pow(.2,s);h.vz*=Math.pow(.2,s);if(v>12)h.g.rotation.y=Math.atan2(-h.vz,h.vx);p.y=h.y+(v>12?Math.abs(Math.sin(h.t*22))*5:0);h.g.rotation.z=v<12&&Math.sin(h.t*2)>.6?-.45:0}
 if(CHEER>0)CHEER-=dt}
// ---------- scenery ----------
// static pieces of one group are fused per material, so detail stays cheap to draw
function fuse(group){group.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(group.matrixWorld).invert(),by=new Map();
 group.traverse(m=>{if(!m.isMesh)return;const G=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();G.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld));(by.get(m.material)||by.set(m.material,[]).get(m.material)).push(G)});
 while(group.children.length)group.remove(group.children[0]);
 for(const [m,list] of by){const out=new THREE.BufferGeometry();for(const [n,size] of [['position',3],['normal',3],['uv',2]]){let len=0;for(const G of list)len+=G.attributes.position.count*size;const A=new Float32Array(len);let o=0;for(const G of list){if(G.attributes[n])A.set(G.attributes[n].array,o);o+=G.attributes.position.count*size}out.setAttribute(n,new THREE.BufferAttribute(A,size))}
  for(const G of list)G.dispose();const me=new THREE.Mesh(out,m);me.castShadow=me.receiveShadow=true;group.add(me)}}
function house(p,i,w=190){const c=['#e8a15a','#5ab7c9','#d9657a','#8fbf6a','#d8cfa8','#8f86c9'][i%6],h=120+i%3*40;box(p,w,h,120,c,0,0,0);box(p,w+6,10,126,'#6a5a50',0,0,0);
 const sh=new THREE.Shape();sh.moveTo(-63,0);sh.lineTo(63,0);sh.lineTo(0,34);const gb=mesh(p,new THREE.ExtrudeGeometry(sh,{depth:w-2,bevelEnabled:false}),c,-(w-2)/2,h+10,0);gb.rotation.y=Math.PI/2;
 for(const s of [-1,1]){const r=box(p,w+20,8,80,i%2?yeroMat('#a8604a'):yeroMat('#7f95a6'),0,h+23,s*34);r.rotation.x=s*.49}box(p,w+24,8,12,'#6a5a50',0,h+42,0);
 box(p,36,62,5,woodMat(),-w*.28,0,61);ball(p,3,'#ffd23f',-w*.28+10,30,66);
 for(const [x,y] of [[w*.12,26],[w*.34,26],[-w*.2,h-48],[w*.18,h-48]]){box(p,34,36,3,'#f4efe4',x,y,61);box(p,28,30,4,'#26324f',x,y+3,62);box(p,2,30,5,'#f4efe4',x,y+3,63);box(p,40,4,12,'#6a5a50',x,y-3,66)}
 box(p,w*.8,4,34,pickC(COL),0,76,76);box(p,30,22,16,'#c9ced6',w*.4,h-34,68);for(const x of [-w/2+3,w/2-3])cyl(p,3,h,'#8a9098',x,0,62)}
function building(p,i){const h=110+i*97%240,w=200;box(p,w,h,150,pickC(['#2a2458','#332a5e','#241f48']),0,0,0);box(p,w+8,10,158,'#4a4478',0,h,0);const lit=new THREE.MeshBasicMaterial({color:'#ffd86b'}),dim=new THREE.MeshBasicMaterial({color:'#4a5a8a'});
 for(let y=18;y<h-24;y+=34)for(let x=-78;x<90;x+=39)box(p,18,20,3,(x+y+i*7)%5<2?lit:dim,x,y,76);cyl(p,26,44,'#7d8a96',-50,h+18,0);cyl(p,2,60,'#999',60,h,0);ball(p,4,new THREE.MeshBasicMaterial({color:'#ff3b30'}),60,h+62,0)}
function fan(x,z,y=0){const g3=new THREE.Group(),skin=pickC(['#e8a878','#c98a5c','#a86f47']),shirt=pickC(COL);
 for(const s of [-7,7])cyl(g3,5,30,'#2c3348',s,0,0);cyl(g3,13,32,shirt,0,29,0,10);ball(g3,12,skin,0,73,0);ball(g3,12.5,'#1a1210',0,77,-2);for(const s of [-1,1]){const a=box(g3,6,28,6,skin,s*17,38,0);a.rotation.z=s*.3}
 fuse(g3);g3.position.set(x,y,z);g3.rotation.y=Math.atan2(-x,-z);SC3.add(g3);FANS.push({g:g3,y,ph:rnd(0,7)})}
const BASE={lote:'#b08a5a',court:'#c9784a',kalye:'#77797f',rooftop:'#8b8894',beach:'#ecd28f'};
function floorTex(){const S=HQ?2048:1024;return tex(S,S,q=>{q.scale(S/1024,S/1024);const W=1024;q.fillStyle=BASE[stage];q.fillRect(0,0,W,W);
 for(let i=0;i<420;i++){q.fillStyle=pickC(['#0000000d','#ffffff0d','#6a3a1a12']);q.beginPath();q.ellipse(rnd(0,W),rnd(0,W),rnd(15,80),rnd(10,50),rnd(0,3),0,7);q.fill()}
 for(let i=0;i<16000;i++){q.fillStyle=Math.random()<.5?'#0003':'#fff3';q.fillRect(rnd(0,W),rnd(0,W),rnd(1,3),rnd(1,3))}
 q.strokeStyle='#0004';q.lineWidth=1.5;for(let i=0;i<70;i++){let x=rnd(0,W),y=rnd(0,W);q.beginPath();q.moveTo(x,y);for(let j=0;j<6;j++)q.lineTo(x+=rnd(-22,22),y+=rnd(-8,22));q.stroke()}
 // the floor texture covers 2400 units; this maps world units onto it
 const T=v=>512+v*W/2400;
 if(stage=='court'){q.fillStyle='#b8643c';q.fillRect(T(-440),T(-270),T(440)-T(-440),T(280)-T(-270));q.strokeStyle='#fff';q.lineWidth=4;q.strokeRect(T(-440),T(-270),T(440)-T(-440),T(280)-T(-270));q.beginPath();q.moveTo(512,T(-270));q.lineTo(512,T(280));q.stroke();q.beginPath();q.arc(512,T(0),38,0,7);q.stroke();for(const s of [-1,1]){q.fillStyle='#2f6fb5';q.fillRect(Math.min(T(s*440),T(s*300)),T(-80),Math.abs(T(s*440)-T(s*300)),T(80)-T(-80));q.beginPath();q.arc(T(s*440),T(0),90,s>0?1.57:-1.57,s>0?4.71:1.57);q.stroke()}}
 if(stage=='lote'||stage=='beach')for(let i=0;i<(stage=='lote'?900:250);i++){const x=rnd(0,W),y=rnd(0,W);if(Math.abs(x-512)<150&&Math.abs(y-512)<90&&Math.random()<.85)continue;q.strokeStyle=pickC(stage=='lote'?['#5f9a3c','#80b04a','#4a7d2e']:['#d6b878','#fff3d0']);q.lineWidth=2;for(let j=-1;j<2;j++){q.beginPath();q.moveTo(x,y);q.lineTo(x+j*4,y-rnd(5,11));q.stroke()}}
 if(stage=='kalye'){q.fillStyle='#ffd23f';for(let x=0;x<W;x+=60)q.fillRect(x,510,32,6);q.fillStyle='#4a4c52';for(const [x,y] of [[390,450],[660,590]]){q.beginPath();q.arc(x,y,17,0,7);q.fill();q.strokeStyle='#0006';q.lineWidth=2;for(let k=-12;k<14;k+=6){q.beginPath();q.moveTo(x-13,y+k);q.lineTo(x+13,y+k);q.stroke()}}}
 if(stage=='rooftop'){q.strokeStyle='#0003';q.lineWidth=2;for(let v=0;v<W;v+=64){q.strokeRect(v,-5,64,W+10);q.strokeRect(-5,v,W+10,64)}}})}
function build(){if(!window.THREE)return;if(!T3){try{T3=new THREE.WebGLRenderer({antialias:false,alpha:true,powerPreference:'high-performance'})}catch(e){return}T3.shadowMap.type=HQ?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;T3.autoClear=false;CAM=new THREE.PerspectiveCamera(40,1.6,20,6000);
  // sunlight shader: drifting light shafts, sun glow, warm to cool grade
  FXC=new THREE.OrthographicCamera(-1,1,1,-1,0,1);FX3=new THREE.Scene();FX3.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},c:{value:new THREE.Color()},k:{value:1}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'uniform float t,k;uniform vec3 c;varying vec2 v;void main(){vec2 d=v-vec2(.05,1.12);float a=atan(d.y,d.x),r=length(d);float s=pow(max(0.,sin(a*23.+t*.35)*.5+sin(a*41.-t*.22)*.5),2.);float glow=exp(-r*2.6)*.75;gl_FragColor=vec4(c*(glow+s*.22*smoothstep(1.5,.1,r))*k,1.);}'})));}
 T3.shadowMap.enabled=!!HQ;if(SC3)SC3.traverse(o=>{const m=o.material;if(m){for(const mm of [].concat(m)){if(mm.map)mm.map.dispose();mm.dispose()}}});for(const k in MC)delete MC[k];for(const k in TM)delete TM[k];SC3=new THREE.Scene();WORLD=null;props=[];flags=[];FANS=[];const night=stage=='rooftop',sky={lote:'#bfe0f0',court:'#f7b267',kalye:'#a9d2ee',rooftop:'#1d1840',beach:'#8fe0f0'}[stage];SC3.background=new THREE.Color(sky);SC3.fog=new THREE.Fog(sky,1e5,2e5);
 const u=FX3.children[0].material.uniforms;u.c.value.set(night?'#7f9cff':stage=='court'?'#ff9a4d':'#ffd78a');u.k.value=night?.55:stage=='beach'?.3:.8;
 SC3.add(new THREE.HemisphereLight(night?'#8fa0ff':'#e8f2ff','#6b5238',night?.6:stage=='beach'?.5:.7));SUN=new THREE.DirectionalLight(night?'#aebcff':stage=='court'?'#ffbd7a':'#fff0c8',night?.55:stage=='beach'?.55:.75);SUN.position.set(-500,800,-250);SUN.castShadow=true;const sc=SUN.shadow.camera;sc.left=sc.bottom=-900;sc.right=sc.top=900;sc.far=2500;SUN.shadow.mapSize.set(HQ?2048:1024,HQ?2048:1024);SUN.shadow.bias=-.0008;SC3.add(SUN);
 const gm=mesh(SC3,new THREE.PlaneGeometry(2400,2400),new THREE.MeshLambertMaterial({map:floorTex()}),0,0,0);gm.rotation.x=-Math.PI/2;gm.castShadow=false;
 const bgm=mesh(SC3,new THREE.PlaneGeometry(16000,16000),{beach:'#1f8fc4',rooftop:'#16122e'}[stage]||BASE[stage],0,-1,0);bgm.rotation.x=-Math.PI/2;bgm.castShadow=bgm.receiveShadow=false;
 const put=(x,z,fn,i=0,ry=Math.atan2(-x,-z))=>{const p=new THREE.Group();p.position.set(x,0,z);p.rotation.y=ry;fn(p,i);fuse(p);SC3.add(p);props.push(p)};
 // litter on the ground
 const litter=new THREE.Group();for(let i=0;i<(HQ?170:50);i++){const x=rnd(-760,760),z=rnd(-640,420);if(Math.abs(x)<AREA.x&&z>AREA.back&&z<AREA.front&&i%3)continue;if(stage=='lote'&&i%2)for(let j=0;j<4;j++){const b=box(litter,2.5,rnd(8,20),2.5,'#5f9a3c',x+j*4,0,z+j%2*4);b.rotation.z=rnd(-.3,.3)}else ball(litter,rnd(1.5,4),stage=='beach'?pickC(['#fff','#f4a6a0','#b9996a']):'#8d877d',x,1.5,z)}fuse(litter);SC3.add(litter);
 // what stands behind the walls
 const back=(n,fn,z=-520,span=1300)=>{for(let i=0;i<n;i++)put(-span/2+(i+.5)*span/n,z-(i%2)*30,fn,i,0)},sides=(fn,x=700)=>{for(const s of [-1,1])for(let i=0;i<3;i++)put(s*(x+i%2*30),-300+i*250,fn,i+(s>0?3:0),-s*Math.PI/2)};
 if(stage=='lote'){back(6,house);sides((p,i)=>(i%3==1?house(p,i,170):(i%2?tree:palm)(p)));for(const x of [-300,200])put(x,AREA.back-70,(p,i)=>sign(p,i?'NO PARKING':'BAWAL UMIHI DITO',150,44,0,58,0),x>0?1:0,0);put(-560,-420,post,0,0);put(560,-420,post,0,0);wireLine(-420)}
 if(stage=='court'){for(const s of [-1,1])put(s*(AREA.x+60),-20,p=>{cyl(p,10,250,'#444',0,0,-40);box(p,150,95,8,'#fff',0,200,0);box(p,60,40,10,'#c4161c',0,208,1);box(p,6,6,40,'#444',0,205,-20);const t=mesh(p,new THREE.TorusGeometry(30,4,8,20),'#ff6a00',0,208,38);t.rotation.x=Math.PI/2;for(let i=0;i<8;i++)box(p,2,34,2,'#fff',Math.cos(i*.79)*24,172,38+Math.sin(i*.79)*24)},0,-s*Math.PI/2);
  for(let i=0;i<3;i++)put(-370+i*370,-500,p=>{for(let j=0;j<4;j++){box(p,340,24,46,j%2?'#d9d3c8':'#bfb8ab',0,j*26,-j*46);box(p,340,4,4,'#8a8478',0,j*26+24,-j*46+22)}},i,0);
  put(0,-690,p=>{box(p,380,110,20,'#1b1035',0,150,0);sign(p,'BARANGAY LIGA 2026',360,84,0,205,12,'#ffd23f','#1b1035');for(const x of [-160,160])cyl(p,8,155,'#555',x,0,0)},0,0);sides((p,i)=>(i%2?tree:post)(p),680)}
 if(stage=='kalye'){back(6,house);sides((p,i)=>house(p,i+2,170),720);put(-260,-400,p=>{box(p,190,62,80,'#d92f3a',0,20,0);box(p,130,40,82,'#cfd8e3',-24,82,0);box(p,200,9,90,'#f4f4f4',-4,122,0);box(p,54,40,78,'#c9ced6',122,20,0);for(let k=-2;k<3;k++)box(p,24,28,84,'#24406e',-24+k*26,88,0);box(p,194,8,82,'#ffd23f',0,46,0);for(const x of [-68,110])for(const z of [-40,40]){const t=mesh(p,new THREE.TorusGeometry(15,8,8,16),'#1c1c22',x,22,z);ball(p,8,'#c9ced6',x,22,z)}sign(p,'SAKAY NA',110,26,0,66,42)},0,0);
  put(230,-390,p=>{box(p,180,92,70,'#4f9d69',0,0,0);box(p,150,40,4,'#26324f',0,38,36);for(let x=-60;x<70;x+=24){cyl(p,6,18,pickC(COL),x,40,40);box(p,2,40,3,'#c9ced6',x+10,38,39)}sign(p,'SARI-SARI STORE',170,26,0,100,38);const a=box(p,190,5,44,yeroMat('#a8604a'),0,84,52);a.rotation.x=.35},0,0);put(-560,-420,post,0,0);put(560,-420,post,2,0);wireLine(-420)}
 if(stage=='rooftop'){for(let i=0;i<8;i++)put(-900+i*260,-820-(i%2)*120,building,i,0);sides((p,i)=>building(p,i+3),900);for(const [x,z] of [[-330,-430],[300,-440]])put(x,z,p=>{cyl(p,45,80,'#7d8a96',0,44,0);cyl(p,48,6,'#5a646e',0,70,0);cyl(p,48,14,'#5a646e',0,124,0,4);for(const a of [-30,30])for(const b of [-30,30])cyl(p,4,46,'#333',a,0,b)},0,0);put(0,-470,p=>{box(p,260,90,14,'#14102c',0,90,0);sign(p,'BAKBAKAN NIGHTS',250,70,0,135,9,'#ff2d55','#fff');for(const x of [-110,110])cyl(p,5,95,'#777',x,0,0)},0,0)}
 if(stage=='beach'){const sea=mesh(SC3,new THREE.PlaneGeometry(6000,2000),'#1f8fc4',0,2,-1700);sea.rotation.x=-Math.PI/2;const foam=mesh(SC3,new THREE.PlaneGeometry(6000,26),'#fff',0,3,-702);foam.rotation.x=-Math.PI/2;
  for(let i=0;i<8;i++)put(-800+i*230+rnd(-30,30),-470-(i%3)*55,palm,i);sides(palm,650);put(-250,-400,p=>{for(const x of [-60,60])for(const z of [-40,40])cyl(p,6,86,'#8a6a3a',x,0,z);box(p,150,8,110,woodMat(),0,20,0);const r=mesh(p,new THREE.ConeGeometry(120,66,4),'#b98b46',0,118,0);r.rotation.y=.785},0,0);
  put(260,-390,p=>{cyl(p,4,120,'#ddd',0,0,0);cyl(p,95,34,'#e0405a',0,112,0,3);box(p,56,3,110,'#ff7ab8',66,0,10)},0,0);put(40,-620,p=>{box(p,190,30,48,'#2a7fff',0,8,0);box(p,194,6,50,'#fff',0,38,0);for(const z of [-60,60]){box(p,200,6,8,'#8a6a3a',0,20,z);for(const x of [-40,40])box(p,5,5,62,'#8a6a3a',x,28,z/2)}},0,0)}
 // fiesta banderitas
 if(!night&&stage!='beach')for(const z of [-350,-455]){for(let x=-600;x<600;x+=30){const y=205-Math.cos(x/600*Math.PI/2)*36;box(SC3,31,1.5,1.5,'#333',x,y,z);const f=mesh(SC3,new THREE.ConeGeometry(11,26,3),COL[(x+600)/30%5],x,y-12,z);f.rotation.x=Math.PI;f.castShadow=false;flags.push(f)}for(const x of [-600,600])cyl(SC3,4,208,'#6f4a2a',x,0,z)}
 resetWorld();warm3d();if(typeof FXWARM=='function'&&!FXWARM.done){FXWARM.done=1;FXWARM()}}
function draw3d(now){if(!T3)return;const size=HQ?Math.min(1.5,1600/W):Math.min(1.2,860/W);if(T3.W!==W||T3.H!==H||T3.S!==size){T3.W=W;T3.H=H;T3.S=size;T3.setSize(Math.round(W*size),Math.round(H*size),false)}
 CAM.aspect=W/H;CAM.fov=2*Math.atan(H/2/(cam.z*DIST))/R;const ya=cam.a||0,pt=cam.p||PITCH,ca=Math.cos(ya),sa=Math.sin(ya);if(cam.oy||cam.ox)CAM.setViewOffset(W,H,-(cam.ox||0),-(cam.oy||0),W,H);else CAM.clearViewOffset();
 CAM.position.set(cam.mx+DIST*Math.cos(pt)*sa,DIST*Math.sin(pt),cam.mz+DIST*Math.cos(pt)*ca);CAM.lookAt(cam.mx,0,cam.mz);
 if(SC3.fog){const sel=mode=='select';SC3.fog.near=sel?1900:1e5;SC3.fog.far=sel?4300:2e5}
 const wg=WIND.g;for(const p of props)if(p.userData.sway){p.rotation.order='ZYX';p.rotation.z=-(.012+.05*wg)*(1+Math.sin(now/520+p.position.x*.013)*.6)}for(const f of flags)f.rotation.z=Math.sin(now/130+f.position.x*.4)*(.15+.6*wg);
 const hype=CHEER>0;for(const f of FANS)f.g.position.y=f.y+Math.max(0,Math.sin(now/(hype?70:240)+f.ph))*(hype?16:3);
 FX3.children[0].material.uniforms.t.value=now/1000;T3.shadowMap.autoUpdate=false;T3.shadowMap.needsUpdate=HQ||(SHF++%3==0);T3.clear();T3.render(SC3,CAM);if(HQ)T3.render(FX3,FXC);g.drawImage(T3.domElement,0,0,W,H);return 1}
// soft contact shadow so fighters sit on the floor
function groundShadows(){g.save();for(const f of [P1,BOT]){const S=f.scr;if(!S)continue;const k=Math.max(.4,1-(f.y||0)/400);g.fillStyle=`rgba(30,15,5,${.38*k})`;g.beginPath();g.ellipse(S.x,S.gy,52*S.sc*k,15*S.sc*k,0,0,7);g.fill()}g.restore()}
// redraws the walls and props standing nearer the camera than a fighter, so they cover that fighter
function occlude(){if(!T3||!WORLD)return;if(Math.abs(cam.a||0)>.04||(cam.p!=null&&cam.p<PITCH-.04))return;const sa=Math.sin(cam.a||0),ca=Math.cos(cam.a||0),dep=(x,z)=>(x-cam.mx)*sa+(z-cam.mz)*ca,bg=SC3.background,all=[...SC3.children,...WORLD.children],was=all.map(o=>o.visible);
 SC3.background=null;T3.setClearColor(0,0);T3.shadowMap.autoUpdate=false;
 for(const f of [P1,BOT]){const fz=dep(f.p.x,f.p.z)+14,S=f.scr,front=WORLD.children.filter((o,i)=>was[SC3.children.length+i]&&!o.userData.bit&&dep(o.position.x,o.position.z)>fz&&Math.abs(proj(o.position.x,o.position.z).x-S.x)<200*S.sc);if(!front.length)continue;
  for(const o of SC3.children)o.visible=o===WORLD||!!o.isLight;for(const o of WORLD.children)o.visible=front.includes(o);
  const k3=T3.S||1,rx0=Math.max(0,Math.floor(S.x-110*S.sc)),ry0=Math.max(0,Math.floor(S.gy-(240+(f.y||0))*S.sc)),rx1=Math.min(W,Math.ceil(S.x+110*S.sc)),ry1=Math.min(H,Math.ceil(S.gy+15*S.sc));
  if(rx1<=rx0||ry1<=ry0)continue;
  // only the box around the fighter is drawn and copied, not the whole screen
  T3.setScissorTest(true);T3.setScissor(Math.floor(rx0*k3),Math.floor((H-ry1)*k3),Math.ceil((rx1-rx0)*k3),Math.ceil((ry1-ry0)*k3));T3.clear();T3.render(SC3,CAM);T3.setScissorTest(false);
  g.drawImage(T3.domElement,rx0*k3,ry0*k3,(rx1-rx0)*k3,(ry1-ry0)*k3,rx0,ry0,rx1-rx0,ry1-ry0);
  all.forEach((o,i)=>o.visible=was[i])}
 SC3.background=bg}
function setStage(k){stage=k;$('stg').textContent=$('stg2').textContent='Stage: '+STG[k];sprites();build()}
$('stg').onclick=$('stg2').onclick=()=>{const k=Object.keys(STG);setStage(k[(k.indexOf(stage)+1)%k.length])};
// ---------- fighter dolls, roster, character select ----------
// ---------- built once while loading, freed when the match is over ----------
// shaders are compiled and every texture uploaded behind the loading screen, so the first frame of a fight costs the same as the last
function warm3d(){try{if(T3&&SC3&&CAM){CAM.aspect=W/H;T3.compile(SC3,CAM)}}catch(e){}}
// after a match: loose rubble and broken walls are thrown away, the world is rebuilt fresh, and the effect caches are emptied
function releaseMatch(){for(const b of BITS)if(b.m.parent)b.m.parent.remove(b.m);BITS=[];resetWorld();if(typeof FXRELEASE=='function')FXRELEASE()}
addEventListener('DOMContentLoaded',()=>{if(typeof setMode!='function')return;const sm=setMode;let was='';
 setMode=function(m){const prev=was;was=m;const r=sm.apply(this,arguments);
  if(prev=='play'&&m!='play')releaseMatch();
  if(m=='play'&&prev!='play'){warm3d();if(typeof FXWARM=='function')FXWARM()}
  return r}});