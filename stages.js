// Camera projection and the 3D stages
function camUpdate(dt){const A=P1.p,B=BOT.p,k=Math.min(1,dt*.006),U=ULT&&ULT.f;
 cam.mx+=((A.x+B.x)/2-cam.mx)*k;cam.mz+=((A.z+B.z)/2-cam.mz)*k;cam.z+=((U?.8:Math.min(.64,440/(Math.hypot(B.x-A.x,B.z-A.z)+480)))-cam.z)*k}
// cam.a yaw, cam.p pitch, cam.oy shifts the picture down (used by the select-screen director)
function proj(x,z){const a=cam.a||0,p=cam.p||PITCH,dx=x-cam.mx,dz=z-cam.mz,rx=dx*Math.cos(a)-dz*Math.sin(a),rz=dx*Math.sin(a)+dz*Math.cos(a),d=Math.max(60,DIST-rz*Math.cos(p)),F=cam.z*DIST;return{x:W/2+(cam.ox||0)+F*rx/d,gy:H/2+(cam.oy||0)+F*rz*Math.sin(p)/d,sc:F/d,d}}
function arena(){g.fillStyle='#b08a5a';g.fillRect(0,0,W,H);g.beginPath();for(let i=0;i<=48;i++){const a=i/48*6.283,q=proj(Math.cos(a)*356,Math.sin(a)*356);g.lineTo(q.x,q.gy)}g.fillStyle='#c9a06a';g.fill();g.lineWidth=6;g.strokeStyle='#ffd23f';g.stroke()}
// ---------- 3D stages (top-down) ----------
const STG={lote:'Bakanteng lote',court:'Basketball court',kalye:'Kalye',rooftop:'Rooftop',beach:'Tabing dagat'};let stage='lote',T3,SC3,CAM,SUN,FX3,FXC,props=[],flags=[];
const tex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return new THREE.CanvasTexture(c)};
const MC={},mat=c=>MC[c]||(MC[c]=new THREE.MeshLambertMaterial({color:c}));
function mesh(p,geo,c,x,y,z){const m=new THREE.Mesh(geo,c.isMaterial?c:mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
const box=(p,w,h,d,c,x,y,z)=>mesh(p,new THREE.BoxGeometry(w,h,d),c,x,y+h/2,z),cyl=(p,r,h,c,x,y,z,r2=r)=>mesh(p,new THREE.CylinderGeometry(r2,r,h,10),c,x,y+h/2,z),ball=(p,r,c,x,y,z)=>mesh(p,new THREE.SphereGeometry(r,9,7),c,x,y,z);
const sign=(p,t,w,h,x,y,z,bg='#fff',fg='#c4161c')=>mesh(p,new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex(512,Math.round(512*h/w),(q,W,H)=>{q.fillStyle=bg;q.fillRect(0,0,W,H);q.fillStyle=fg;q.font=Math.min(H*.55,W/t.length*1.5)+'px Bungee, Impact';q.textAlign='center';q.textBaseline='middle';q.fillText(t,W/2,H/2)})}),x,y,z);
const rnd=(a,b)=>a+Math.random()*(b-a),pickC=a=>a[Math.random()*a.length|0],COL=['#e0405a','#2a7fff','#ffd23f','#35c96b','#fff'];
const palm=p=>{p.userData.sway=1;cyl(p,12,190,'#8a6a3a',0,0,0,7);for(let i=0;i<7;i++){const l=box(p,120,5,28,i%2?'#2f9e4f':'#42b862',Math.cos(i*.9)*52,184,Math.sin(i*.9)*52);l.rotation.y=-i*.9;l.rotation.z=-.25}ball(p,12,'#6b4a22',10,180,8)};
const tree=p=>{p.userData.sway=1;cyl(p,16,90,'#6f4a2a',0,0,0,10);for(const [x,y,z,r] of [[0,150,0,65],[-45,120,15,42],[48,125,-10,45],[8,185,5,40]])ball(p,r,y>140?'#4c9a3d':'#3b7f35',x,y,z);for(let i=0;i<7;i++)ball(p,7,'#ffc933',rnd(-60,60),rnd(90,160),rnd(35,65))};
const post=p=>{cyl(p,9,300,'#77685a',0,0,0,7);box(p,90,7,7,'#5a4c40',0,270,0);for(const x of [-38,0,38])box(p,3,3,420,'#222',x,276,0);box(p,22,30,18,'#8a9098',0,215,12)};
const person=(p,x,y,z)=>{cyl(p,14,38,pickC(COL),x,y,z,10);ball(p,13,pickC(['#e8a878','#c98a5c','#a86f47']),x,y+50,z)};
const crate=(p,x,z,s=34)=>{box(p,s,s,s,'#b5803f',x,0,z);box(p,s+2,6,s+2,'#7d5426',x,s/2-3,z)};
const chicken=p=>{ball(p,13,'#fff',0,15,0);ball(p,7,'#fff',12,28,0);box(p,7,4,4,'#ff9a1f',19,25,0);box(p,3,8,3,'#e0405a',12,34,0)};
const BASE={lote:'#b08a5a',court:'#c9784a',kalye:'#77797f',rooftop:'#8b8894',beach:'#ecd28f'};
function floorTex(){return tex(1024,1024,(q,W)=>{q.fillStyle=BASE[stage];q.fillRect(0,0,W,W);
 for(let i=0;i<260;i++){q.fillStyle=pickC(['#0000000d','#ffffff0d','#6a3a1a10']);q.beginPath();q.ellipse(rnd(0,W),rnd(0,W),rnd(15,80),rnd(10,50),rnd(0,3),0,7);q.fill()}
 for(let i=0;i<7000;i++){q.fillStyle=Math.random()<.5?'#0003':'#fff3';q.fillRect(rnd(0,W),rnd(0,W),3,3)}
 q.strokeStyle='#0004';q.lineWidth=2;for(let i=0;i<40;i++){let x=rnd(0,W),y=rnd(0,W);q.beginPath();q.moveTo(x,y);for(let j=0;j<5;j++)q.lineTo(x+=rnd(-25,25),y+=rnd(-8,25));q.stroke()}
 q.strokeStyle='#fff';q.lineWidth=7;const C=(x,y,r,a=0,b=7)=>{q.beginPath();q.arc(x,y,r,a,b);q.stroke()};
 if(stage=='court'){q.fillStyle='#2f6fb5';for(const x of [212,692])q.fillRect(x,432,120,160);q.strokeRect(212,342,600,340);q.beginPath();q.moveTo(512,342);q.lineTo(512,682);q.stroke();C(512,512,60);C(212,512,140,-1.57,1.57);C(812,512,140,1.57,4.71)}
 else{q.strokeStyle='#ffffff99';q.setLineDash([22,18]);C(512,512,150);q.setLineDash([])}
 if(stage=='lote')for(let i=0;i<500;i++){const x=rnd(0,W),y=rnd(0,W);if(Math.hypot(x-512,y-512)<120)continue;q.strokeStyle=pickC(['#5f9a3c','#80b04a','#4a7d2e']);q.lineWidth=3;for(let j=-1;j<2;j++){q.beginPath();q.moveTo(x,y);q.lineTo(x+j*7,y-rnd(8,18));q.stroke()}}
 if(stage=='kalye'){q.fillStyle='#ffd23f';for(let x=0;x<W;x+=90)q.fillRect(x,505,50,12);q.fillStyle='#4a4c52';for(const [x,y] of [[300,330],[720,690]]){q.beginPath();q.arc(x,y,34,0,7);q.fill()}}
 if(stage=='rooftop'||stage=='court'){q.strokeStyle='#0002';q.lineWidth=3;for(let v=0;v<W;v+=128){q.strokeRect(v,-5,128,W+10);q.strokeRect(-5,v,W+10,128)}}})}
function build(){if(!window.THREE)return;if(!T3){try{T3=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'})}catch(e){return}T3.shadowMap.type=THREE.PCFSoftShadowMap;T3.autoClear=false;CAM=new THREE.PerspectiveCamera(40,1.6,20,6000);
  // sunlight shader: drifting light shafts, sun glow, warm to cool grade
  FXC=new THREE.OrthographicCamera(-1,1,1,-1,0,1);FX3=new THREE.Scene();FX3.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},c:{value:new THREE.Color()},k:{value:1}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'uniform float t,k;uniform vec3 c;varying vec2 v;void main(){vec2 d=v-vec2(.05,1.12);float a=atan(d.y,d.x),r=length(d);float s=pow(max(0.,sin(a*23.+t*.35)*.5+sin(a*41.-t*.22)*.5),2.);float glow=exp(-r*2.6)*.75;gl_FragColor=vec4(c*(glow+s*.22*smoothstep(1.5,.1,r))*k,1.);}'})));}
 T3.shadowMap.enabled=!!HQ;for(const k in MC)delete MC[k];SC3=new THREE.Scene();props=[];flags=[];const night=stage=='rooftop',sky={lote:'#bfe0f0',court:'#f7b267',kalye:'#a9d2ee',rooftop:'#1d1840',beach:'#8fe0f0'}[stage];SC3.background=new THREE.Color(sky);SC3.fog=new THREE.Fog(sky,1e5,2e5);
 const u=FX3.children[0].material.uniforms;u.c.value.set(night?'#7f9cff':stage=='court'?'#ff9a4d':'#ffd78a');u.k.value=night?.55:.8;
 SC3.add(new THREE.HemisphereLight(night?'#8fa0ff':'#e8f2ff','#6b5238',night?.6:.7));SUN=new THREE.DirectionalLight(night?'#aebcff':stage=='court'?'#ffbd7a':'#fff0c8',night?.55:.75);SUN.position.set(-500,800,-250);SUN.castShadow=true;const sc=SUN.shadow.camera;sc.left=sc.bottom=-900;sc.right=sc.top=900;sc.far=2500;SUN.shadow.mapSize.set(1024,1024);SUN.shadow.bias=-.0008;SC3.add(SUN);
 const gm=mesh(SC3,new THREE.PlaneGeometry(2400,2400),new THREE.MeshLambertMaterial({map:floorTex()}),0,0,0);gm.rotation.x=-Math.PI/2;gm.castShadow=false;
 const bgm=mesh(SC3,new THREE.PlaneGeometry(16000,16000),{beach:'#1f8fc4',rooftop:'#16122e'}[stage]||BASE[stage],0,-1,0);bgm.rotation.x=-Math.PI/2;bgm.castShadow=bgm.receiveShadow=false;
 const curb=mesh(SC3,new THREE.TorusGeometry(356,5,6,64),'#ffd23f',0,2,0);curb.rotation.x=Math.PI/2;
 const put=(x,z,fn,i=0)=>{const p=new THREE.Group();p.position.set(x,0,z);p.rotation.y=Math.atan2(-x,-z);fn(p,i);SC3.add(p);props.push(p)};
 const ring=(n,r,fn,off=0)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2+off;put(Math.cos(a)*r,Math.sin(a)*r,fn,i)}};
 // small litter on the ground
 for(let i=0;i<(HQ?130:30);i++){const a=rnd(0,7),r=rnd(370,720),x=Math.cos(a)*r,z=Math.sin(a)*r;if(stage=='lote'&&i%2)for(let j=0;j<4;j++)box(SC3,3,rnd(10,24),3,'#5f9a3c',x+j*5,0,z+j%2*5);else ball(SC3,rnd(2,7),stage=='beach'?pickC(['#fff','#f4a6a0','#b9996a']):'#8d877d',x,3,z)}
 // fiesta banderitas
 if(!night&&stage!='beach')for(const z of [-430,-520])for(let x=-600;x<600;x+=36){const y=210-Math.cos(x/600*Math.PI/2)*40;box(SC3,36,2,2,'#333',x,y,z);const f=mesh(SC3,new THREE.ConeGeometry(14,30,3),COL[(x+600)/36%5],x,y-14,z);f.rotation.x=Math.PI;flags.push(f)}
 if(stage=='lote'){ring(18,600,(p,i)=>{const h=80+i%3*18;box(p,200,h,26,'#a8a29a',0,0,0);for(let y=20;y<h;y+=24){box(p,200,2,28,'#77726c',0,y,0);for(let x=-80;x<100;x+=50)box(p,2,24,28,'#77726c',x+(y%48?25:0),y-22,0)}if(i%6==1)sign(p,'BAWAL UMIHI DITO',170,50,0,52,15)});
  ring(12,470,(p,i)=>{const k=i%6;if(k==0){cyl(p,28,70,'#b5532f',0,0,0);cyl(p,30,6,'#6f3320',0,34,0);cyl(p,28,62,'#3f6f8f',55,0,18)}else if(k==1)for(let j=0;j<4;j++){const t=mesh(p,new THREE.TorusGeometry(28,11,8,16),'#222228',j==3?55:0,j==3?11:11+j*21,0);t.rotation.x=Math.PI/2}else if(k==2){crate(p,0,0,44);crate(p,45,12);crate(p,8,5,28);p.children[4].position.y+=44}else if(k==3){chicken(p)}else if(k==4){for(const x of [-70,70])cyl(p,4,110,'#6f4a2a',x,0,0);box(p,140,2,2,'#333',0,105,0);for(let j=0;j<4;j++)box(p,26,rnd(30,50),3,pickC(COL),j*33-50,60,0)}else for(let j=0;j<6;j++)box(p,90,5,14,'#9c7142',rnd(-12,12),j*6,j*3).rotation.y=rnd(-.2,.2)},.3);
  ring(7,760,(p,i)=>(i%2?tree:palm)(p),.5);ring(4,660,post,.9)}
 if(stage=='court'){for(const s of [-1,1])put(s*470,0,p=>{cyl(p,10,250,'#444',0,0,-40);box(p,150,95,8,'#fff',0,200,0);box(p,60,40,10,'#c4161c',0,208,1);const t=mesh(p,new THREE.TorusGeometry(30,4,8,20),'#ff6a00',0,208,38);t.rotation.x=Math.PI/2});
  ring(10,640,(p,i)=>{for(let j=0;j<4;j++){box(p,300,26,50,j%2?'#d9d3c8':'#bfb8ab',0,j*26,-j*50);for(let k=-2;k<3;k++)if((i+j+k)%3)person(p,k*55,j*26+26,-j*50)}},.31);
  ring(4,520,(p,i)=>{box(p,130,10,34,'#2a7fff',0,26,0);for(const x of [-52,52])box(p,10,26,30,'#333',x,0,0);cyl(p,12,32,'#9fe0ff',90,0,0)},.8);
  put(0,-560,p=>{box(p,320,100,20,'#1b1035',0,130,0);sign(p,'BARANGAY LIGA 2026',300,70,0,180,12,'#ffd23f','#1b1035');for(const x of [-130,130])cyl(p,8,130,'#555',x,0,0)});ring(6,880,(p,i)=>(i%2?tree:post)(p),.2)}
 if(stage=='kalye'){ring(14,680,(p,i)=>{const c=['#e8a15a','#5ab7c9','#d9657a','#8fbf6a'][i%4],h=110+i%3*50;box(p,170,h,120,c,0,0,0);box(p,190,14,140,i%2?'#8d5b4c':'#9aa4ad',0,h,0);box(p,150,6,40,pickC(COL),0,66,75);box(p,34,56,4,'#6f4a2a',-45,0,61);for(const x of [20,60])box(p,30,34,4,'#26324f',x,h-60,61)});
  ring(6,480,(p,i)=>{if(i==1||i==4){box(p,200,70,90,i==1?'#d92f3a':'#c9ced6',0,20,0);box(p,140,45,92,'#cfd8e3',-20,90,0);box(p,210,10,100,'#eee',0,135,0);for(const x of [-65,65])for(const z of [-46,46])ball(p,22,'#1c1c22',x,22,z);sign(p,'SAKAY NA',110,28,0,55,47)}else if(i==2){box(p,180,100,80,'#4f9d69',0,0,0);sign(p,'SARI-SARI STORE',170,38,0,82,41);for(let j=-60;j<70;j+=30)cyl(p,9,24,pickC(COL),j,36,48)}else{for(const x of [-35,35]){cyl(p,16,26,'#b5532f',x,0,0,20);ball(p,24,'#3b7f35',x,45,0)}}},.4);ring(6,600,post,.1)}
 if(stage=='rooftop'){ring(22,600,p=>{box(p,170,45,24,'#6a6674',0,0,0);box(p,176,8,32,'#8e8a9a',0,45,0)});ring(16,1050,(p,i)=>{const h=100+i*97%260;box(p,220,h,160,'#262052',0,0,0);for(let y=20;y<h-10;y+=36)for(let x=-80;x<90;x+=40)if((x+y+i)%3)box(p,16,18,4,new THREE.MeshBasicMaterial({color:'#ffd86b'}),x,y,81)});
  ring(8,490,(p,i)=>{const k=i%4;if(k==0){cyl(p,45,80,'#7d8a96',0,40,0);for(const x of [-30,30])cyl(p,5,40,'#333',x,0,0)}else if(k==1){box(p,70,45,50,'#c9ced6',0,0,0);cyl(p,18,4,'#444',0,45,0)}else if(k==2){cyl(p,3,170,'#999',0,0,0);for(const y of [130,150,168])box(p,60,3,3,'#999',0,y,0)}else{cyl(p,12,170,'#8a9098',0,6,0).rotation.z=Math.PI/2;crate(p,0,40)}},.7)}
 if(stage=='beach'){const sea=mesh(SC3,new THREE.RingGeometry(740,3000,48),'#1f8fc4',0,3,0);sea.rotation.x=-Math.PI/2;const foam=mesh(SC3,new THREE.RingGeometry(720,742,64),'#fff',0,4,0);foam.rotation.x=-Math.PI/2;ring(9,640,palm);
  ring(8,480,(p,i)=>{const k=i%4;if(k==0){cyl(p,4,110,'#ddd',0,0,0);cyl(p,90,35,COL[i%3],0,105,0,2);box(p,50,3,100,'#ff7ab8',60,0,10)}else if(k==1){box(p,150,28,45,'#2a7fff',0,8,0);box(p,150,6,47,'#fff',0,36,0);for(const z of [-55,55]){box(p,160,6,8,'#8a6a3a',0,20,z);box(p,6,6,60,'#8a6a3a',30,26,z/2)}}else if(k==2){for(const x of [-45,45])for(const z of [-35,35])cyl(p,5,80,'#8a6a3a',x,0,z);const r=mesh(p,new THREE.ConeGeometry(90,55,4),'#b98b46',0,107,0);r.rotation.y=.78}else{ball(p,20,'#fff',0,20,0);ball(p,28,'#8d877d',45,10,10)}},.3)}}
function draw3d(now){if(!T3)return;const size=HQ?Math.min(1.5,1600/W):640/W;if(T3.W!==W||T3.H!==H){T3.W=W;T3.H=H;T3.setSize(Math.round(W*size),Math.round(H*size),false)}
 CAM.aspect=W/H;CAM.fov=2*Math.atan(H/2/(cam.z*DIST))/R;const ya=cam.a||0,pt=cam.p||PITCH,ca=Math.cos(ya),sa=Math.sin(ya);if(cam.oy||cam.ox)CAM.setViewOffset(W,H,-(cam.ox||0),-(cam.oy||0),W,H);else CAM.clearViewOffset();
 CAM.position.set(cam.mx+DIST*Math.cos(pt)*sa,DIST*Math.sin(pt),cam.mz+DIST*Math.cos(pt)*ca);CAM.lookAt(cam.mx,0,cam.mz);
 // cut away tall scenery between the camera and the fight
 for(const p of props){const rz=(p.position.x-cam.mx)*sa+(p.position.z-cam.mz)*ca;p.scale.y=Math.max(.3,Math.min(1,1-(rz-170)/70*.7))}
 if(SC3.fog){const sel=mode=='select';SC3.fog.near=sel?1900:1e5;SC3.fog.far=sel?4300:2e5}
 const wg=WIND.g;for(const p of props)if(p.userData.sway){p.rotation.order='ZYX';p.rotation.z=-(.012+.05*wg)*(1+Math.sin(now/520+p.position.x*.013)*.6)}for(const f of flags)f.rotation.z=Math.sin(now/130+f.position.x*.4)*(.15+.6*wg);
 FX3.children[0].material.uniforms.t.value=now/1000;T3.clear();T3.render(SC3,CAM);if(HQ)T3.render(FX3,FXC);g.drawImage(T3.domElement,0,0,W,H);return 1}
function setStage(k){stage=k;$('stg').textContent=$('stg2').textContent='Stage: '+STG[k];sprites();build()}
$('stg').onclick=$('stg2').onclick=()=>{const k=Object.keys(STG);setStage(k[(k.indexOf(stage)+1)%k.length])};
// ---------- fighter dolls, roster, character select ----------