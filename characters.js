// Fighter art, drawing editor, pose math, fighting styles, Fighter class, preset roster, how fighters are drawn
const P={head:{w:80,h:80,n:'Head'},torso:{w:70,h:70,n:'Torso'},hand:{w:36,h:36,n:'Hand'},foot:{w:50,h:50,n:'Feet'}};
const S=4,R=Math.PI/180,$=id=>document.getElementById(id),art={};
const mk=k=>{const c=document.createElement('canvas');c.width=P[k].w*S;c.height=P[k].h*S;return c};
// ---------- drawing: anime-style faces, hair and clothes, shared by the default fighter and the preset cast ----------
const ASSETS={},ASSET_DIR='assets/characters/'; // filled by loadFolder() at the bottom
const INK='#1b1035',EYES=['#3a8cff','#f2a31c','#38c46a','#e0344a','#9a5cff','#18b8c8'];
// blend hex colour h toward hex colour t by k (0..1)
const mixc=(h,t,k)=>{const n=v=>parseInt(v.length==3?v.replace(/./g,'$&$&'):v,16),a=n(h.slice(1)),b=n(t.slice(1)),f=s=>Math.round((a>>s&255)*(1-k)+(b>>s&255)*k);return'#'+((1<<24)+(f(16)<<16)+(f(8)<<8)+f(0)).toString(16).slice(1)};
// default fighter palette; top = hair style: spiky short band bald afro pony bun beard shades ninja mask
const DEF={skin:'#ffbf92',hair:'#2a1d4a',shirt:'#ff3e8a',trim:'#fff',glove:'#2a7fff',shoe:'#ffd23f',top:'spiky',band:'#ffd23f',eye:'#f2a31c'};
// a sharp "hunter" eye: almond shape, outer corner (-x) flicked up, full iris with slit pupil, heavy upper lash line. fl=-1 mirrors it for the far eye
function paintEye(q,x,y,sc,fl,iris){q.save();q.translate(x,y);q.scale(fl*sc,sc);
 const shape=()=>{q.beginPath();q.moveTo(34,6);q.quadraticCurveTo(2,-30,-38,-16);q.quadraticCurveTo(-4,18,34,6);q.closePath()};
 shape();q.fillStyle='#f4f2ff';q.fill();q.save();q.clip();
 const gr=q.createLinearGradient(0,-24,0,16);gr.addColorStop(0,mixc(iris,'#000',.6));gr.addColorStop(.5,iris);gr.addColorStop(1,mixc(iris,'#fff',.6));
 q.fillStyle=gr;q.beginPath();q.arc(8,-4,18,0,7);q.fill();
 q.fillStyle='#0c0818';q.beginPath();q.ellipse(8,-4,5.5,13,0,0,7);q.fill();
 q.fillStyle='rgba(30,10,60,.35)';q.fillRect(-44,-30,90,17);
 q.fillStyle='#fff';q.beginPath();q.arc(1,-11,4.6,0,7);q.fill();q.beginPath();q.arc(15,3,2.4,0,7);q.fill();q.restore();
 q.strokeStyle=INK;q.lineJoin=q.lineCap='round';
 q.lineWidth=7;q.beginPath();q.moveTo(36,7);q.quadraticCurveTo(2,-32,-40,-17);q.stroke();
 q.lineWidth=5;q.beginPath();q.moveTo(-38,-16);q.lineTo(-50,-27);q.stroke();
 q.lineWidth=3;q.beginPath();q.moveTo(30,8);q.quadraticCurveTo(-2,17,-30,0);q.stroke();q.restore()}
function paintHead(q,o){const {skin,hair,top,trim,eye}=o,band=o.band||(top=='band'||top=='ninja'?trim:0),hd=mixc(hair,'#000',.45),hl=mixc(hair,'#fff',.5),cover=top=='ninja'||top=='mask';
 q.lineJoin=q.lineCap='round';q.strokeStyle=INK;
 const fillp=(f,w=9)=>{q.fillStyle=f;q.fill();q.lineWidth=w;q.stroke()},
  poly=(f,p,w)=>{q.beginPath();for(let i=0;i<p.length;i+=2)q.lineTo(p[i],p[i+1]);q.closePath();fillp(f,w)},
  // jaw tapers to a soft point, small nose bump on the right profile
  face=()=>{q.beginPath();q.moveTo(160,34);q.bezierCurveTo(250,28,298,90,292,152);q.bezierCurveTo(294,168,298,182,306,196);q.bezierCurveTo(312,206,304,215,292,214);q.bezierCurveTo(292,222,290,228,286,234);q.bezierCurveTo(278,262,256,286,224,290);q.bezierCurveTo(190,300,138,284,104,250);q.bezierCurveTo(64,212,42,150,58,96);q.bezierCurveTo(70,56,110,34,160,34);q.closePath()},
  // anime hair shine and strand lines, clipped to the hair shape that was just filled
  gloss=()=>{q.save();q.clip();q.lineCap='round';q.strokeStyle=hl;q.globalAlpha=.5;q.lineWidth=14;q.beginPath();q.moveTo(76,104);q.quadraticCurveTo(160,28,262,66);q.stroke();
   q.strokeStyle=hd;q.globalAlpha=.5;q.lineWidth=4;for(const [a,b,c,d,e,f] of [[120,40,128,70,118,100],[190,22,196,60,184,92],[246,40,246,70,238,98],[70,110,76,140,66,168]]){q.beginPath();q.moveTo(a,b);q.quadraticCurveTo(c,d,e,f);q.stroke()}q.restore()};
 // hair behind the head
 if(top=='afro'){q.beginPath();q.arc(156,140,132,0,7);fillp(hair)}
 else if(top=='pony'){q.beginPath();q.moveTo(96,58);q.bezierCurveTo(40,20,-4,70,10,140);q.bezierCurveTo(18,196,52,214,70,186);q.bezierCurveTo(46,150,58,104,116,92);q.closePath();fillp(hair)}
 else if(top=='bun'){q.beginPath();q.arc(112,48,38,0,7);fillp(hair)}
 else if(top=='spiky')poly(hair,[92,60,16,44,52,98,6,124,56,150,24,188,92,178]);
 else if(top=='bald'){q.beginPath();q.ellipse(66,186,16,36,0,0,7);fillp(hair)}
 face();fillp(cover?hair:skin,10);
 if(top=='bald'){q.fillStyle='rgba(255,255,255,.35)';q.beginPath();q.ellipse(150,76,40,14,-.25,0,7);q.fill()}
 if(!cover){q.beginPath();q.ellipse(90,196,16,26,.12,0,7);fillp(skin,8);q.lineWidth=4;q.beginPath();q.arc(93,198,7,-1.3,1.5);q.stroke()}
 if(cover){face();q.save();q.clip();
  if(top=='ninja'){q.beginPath();q.roundRect(110,122,260,70,26);fillp(skin,8)}
  else{poly(trim,[118,150,176,104,252,108,306,150,300,186,246,216,172,218],8);q.beginPath();q.roundRect(176,228,110,58,22);fillp(skin,8)}
  q.restore()}
 if(top=='beard'){q.beginPath();q.moveTo(98,226);q.bezierCurveTo(108,284,190,310,232,292);q.bezierCurveTo(268,276,288,236,290,206);q.bezierCurveTo(274,238,246,254,214,254);q.bezierCurveTo(180,254,140,242,98,226);q.closePath();fillp(hair,9)}
 // nostril and a confident smirk
 q.strokeStyle=INK;q.lineWidth=5;q.beginPath();q.moveTo(284,206);q.quadraticCurveTo(290,210,296,207);q.stroke();
 q.lineWidth=6;q.beginPath();q.moveTo(212,244);q.quadraticCurveTo(240,256,268,240);q.stroke();q.lineWidth=5;q.beginPath();q.moveTo(268,240);q.lineTo(274,233);q.stroke();
 paintEye(q,190,194,1.25,1,eye);paintEye(q,258,188,.72,-1,eye);
 // front hair
 if(top=='spiky'){q.beginPath();q.moveTo(46,172);q.bezierCurveTo(10,70,110,-2,198,12);q.bezierCurveTo(270,22,302,80,296,138);
  for(const [x,y] of [[266,102],[264,128],[232,86],[228,118],[198,78],[190,114],[154,86],[144,118],[108,102],[102,148],[74,130],[66,178]])q.lineTo(x,y);q.closePath();fillp(hair);gloss()}
 else if(!cover&&top!='bald'){q.beginPath();q.moveTo(46,172);q.bezierCurveTo(10,70,110,-2,198,12);q.bezierCurveTo(270,22,302,80,296,138);q.bezierCurveTo(268,92,228,80,188,86);q.bezierCurveTo(148,94,112,108,100,142);q.bezierCurveTo(94,172,70,180,46,172);q.closePath();fillp(hair);gloss()}
 if(top=='pony'){q.beginPath();q.ellipse(98,74,15,12,-.7,0,7);fillp(trim,7)}
 if(band){poly(band,[62,110,4,82,30,124,4,170,66,138],7);q.beginPath();q.moveTo(50,102);q.bezierCurveTo(120,64,232,60,294,98);q.lineTo(294,126);q.bezierCurveTo(232,88,120,92,50,134);q.closePath();fillp(band,8)}
 // tapered, angry brows sitting clear above the eyes
 q.fillStyle=INK;q.beginPath();q.moveTo(130,146);q.quadraticCurveTo(184,128,232,160);q.quadraticCurveTo(184,144,130,156);q.closePath();q.fill();
 q.beginPath();q.moveTo(244,154);q.quadraticCurveTo(266,142,290,140);q.quadraticCurveTo(268,152,244,164);q.closePath();q.fill();
 if(top=='shades'){q.beginPath();q.roundRect(146,142,162,58,20);fillp('#15121f',8);q.lineWidth=7;q.beginPath();q.moveTo(146,160);q.lineTo(98,170);q.stroke();
  q.fillStyle='rgba(255,255,255,.5)';q.beginPath();q.moveTo(170,150);q.lineTo(200,150);q.lineTo(182,190);q.lineTo(158,190);q.closePath();q.fill();q.beginPath();q.moveTo(240,150);q.lineTo(262,150);q.lineTo(250,176);q.lineTo(232,176);q.closePath();q.fill()}}
function paintTorso(q,o,c){const W=c.width,H=c.height;q.lineJoin=q.lineCap='round';q.strokeStyle=INK;q.lineWidth=10;
 const body=()=>{q.beginPath();q.roundRect(16,16,W-32,H-32,70)};
 body();q.fillStyle=o.shirt;q.fill();q.stroke();
 q.save();body();q.clip();q.fillStyle=o.trim;q.fillRect(0,176,W,36);q.restore();
 q.lineWidth=7;q.beginPath();q.moveTo(20,176);q.lineTo(W-20,176);q.moveTo(20,212);q.lineTo(W-20,212);q.stroke();
 q.beginPath();q.moveTo(W*.33,18);q.lineTo(W*.5,92);q.lineTo(W*.67,18);q.closePath();q.fillStyle=o.skin;q.fill();q.stroke();
 // fabric folds
 q.lineWidth=5;q.strokeStyle='rgba(27,16,53,.38)';
 for(const [a,b,c2,d,e,f] of [[34,118,62,98,92,122],[W-34,130,W-64,106,W-92,136],[W*.5,100,W*.5-6,140,W*.5,172]]){q.beginPath();q.moveTo(a,b);q.quadraticCurveTo(c2,d,e,f);q.stroke()}
 q.lineWidth=6;q.strokeStyle=INK;q.beginPath();q.roundRect(W/2-15,180,30,28,6);q.fillStyle='#d9a521';q.fill();q.stroke()}
function paintHand(q,o){q.lineJoin=q.lineCap='round';q.strokeStyle=INK;q.lineWidth=10;
 const rr=(x,y,w,h,r,f)=>{q.beginPath();q.roundRect(x,y,w,h,r);q.fillStyle=f;q.fill();q.stroke()};
 rr(6,42,38,60,10,o.trim);q.beginPath();q.arc(84,72,52,0,7);q.fillStyle=o.glove;q.fill();q.stroke();
 q.lineWidth=5;for(const y of [54,72,90]){q.beginPath();q.moveTo(98,y);q.quadraticCurveTo(112,y-5,126,y-1);q.stroke()}
 q.lineWidth=10;rr(50,16,54,36,16,o.glove)}
function paintFoot(q,o){q.lineJoin=q.lineCap='round';q.strokeStyle=INK;q.lineWidth=10;
 const rr=(x,y,w,h,r,f)=>{q.beginPath();q.roundRect(x,y,w,h,r);q.fillStyle=f;q.fill();q.stroke()};
 rr(10,18,180,78,40,o.shoe);
 q.lineWidth=5;q.beginPath();q.moveTo(146,26);q.quadraticCurveTo(160,58,146,90);q.stroke();
 for(let i=0;i<3;i++){q.beginPath();q.moveTo(64+i*22,30+i*2);q.lineTo(76+i*22,46+i*2);q.stroke()}
 q.lineWidth=10;rr(8,84,186,28,12,o.trim);
 q.lineWidth=4;q.strokeStyle='rgba(27,16,53,.4)';for(let x=30;x<190;x+=26){q.beginPath();q.moveTo(x,92);q.lineTo(x,108);q.stroke()}}
// the torso and feet drawings were designed for non-square canvases: paint at that size, then centre
const NATIVE={torso:[248,280],foot:[200,120]},FOOT_LIFT=15;
const fitPart=(q,im,c)=>q.drawImage(im,(c.width-im.width)/2,(c.height-im.height)/2);
function paintPart(k,c,o){const n=document.createElement('canvas');[n.width,n.height]=NATIVE[k]||[c.width,c.height];const q=n.getContext('2d');
 if(k=='head')paintHead(q,o);if(k=='torso')paintTorso(q,o,n);if(k=='hand')paintHand(q,o);if(k=='foot')paintFoot(q,o);fitPart(c.getContext('2d'),n,c)}
function defArt(k,c){const q=c.getContext('2d'),W=c.width,H=c.height;q.clearRect(0,0,W,H);
 const b=ASSETS.default&&P[k]&&buildPart(null,k,DEF);if(b){q.drawImage(b,0,0);return}
 if(P[k])paintPart(k,c,DEF);
 if(k=='arm'||k=='leg'){q.fillStyle=k=='arm'?'#ffb36b':'#5b3fd1';q.fillRect(0,0,W,H);q.fillStyle=INK;q.fillRect(0,0,8,H);q.fillRect(W-8,0,8,H)}}
for(const k in P){art[k]=mk(k);defArt(k,art[k])}
// ---------- editor ----------
let dirty=0,cur='head',undo=[],redo=[];const wrap=$('wrap');
function pick(k){cur=k;[...$('parts').children].forEach(b=>b.classList.toggle('on',b.dataset.k==k));wrap.querySelector('canvas')?.remove();wrap.append(art[k]);
 $('hint').textContent='Draw this part centered on the red dot, facing right.'+(k=='hand'||k=='foot'?' The back one reuses this art.':'')}
for(const k in P){const b=document.createElement('button');b.textContent=P[k].n;b.dataset.k=k;b.onclick=()=>pick(k);$('parts').append(b)}
const out={tc:{}};let OL=1,HQ=1;
function tint(n,f,set=out){const key=n+'|'+f;let c=set.tc[key];if(!c){const a=set[n];c=set.tc[key]=document.createElement('canvas');c.width=a.width/2;c.height=a.height/2;const x=c.getContext('2d');x.imageSmoothingEnabled=false;if(f)x.filter=f;x.drawImage(a,0,0,c.width,c.height)}return c}
// ---------- procedural shading: works on any part, default art, preset cast or hand-drawn, because it only reads the alpha shape ----------
let SH=0; // built-in sprite shading (ambient occlusion, rim light) is off
function shade(a){const w=a.width,h=a.height,mkc=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},s=mkc(),x=s.getContext('2d');x.drawImage(a,0,0);
 const sil=mkc(),y=sil.getContext('2d');y.drawImage(a,0,0);y.globalCompositeOperation='source-in';y.fillStyle='#000';y.fillRect(0,0,w,h);
 // band along one edge = shape minus the shape nudged the other way
 const band=(dx,dy,col)=>{const b=mkc(),z=b.getContext('2d');z.drawImage(sil,0,0);z.globalCompositeOperation='destination-out';z.drawImage(sil,dx,dy);z.globalCompositeOperation='source-in';z.fillStyle=col;z.fillRect(0,0,w,h);return b};
 x.globalCompositeOperation='source-atop';
 // soft ambient occlusion: darker near the silhouette edge, rounds flat drawings into volumes
 const ao=mkc(),e=ao.getContext('2d');e.fillStyle='#240a48';e.fillRect(0,0,w,h);e.globalCompositeOperation='destination-out';e.filter='blur('+Math.round(w/16)+'px)';e.drawImage(sil,0,0);
 x.globalAlpha=.5;x.drawImage(ao,0,0);
 // light from the upper left: cool shadow crescent lower right, warm rim light upper left
 x.globalAlpha=.42;x.drawImage(band(-w/22,-h/22,'#2a1264'),0,0);
 x.globalAlpha=.34;x.drawImage(band(w/40,h/40,'#fff3d0'),0,0);
 // top-down ramp
 const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,.14)');gr.addColorStop(.55,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(30,8,60,.3)');x.globalAlpha=1;x.fillStyle=gr;x.fillRect(0,0,w,h);
 x.globalCompositeOperation='source-over';return s}
// the outline takes a dark version of the part's own colour instead of one fixed blue
function inkOf(a){try{const s=document.createElement('canvas');s.width=s.height=16;const x=s.getContext('2d');x.drawImage(a,0,0,16,16);const d=x.getImageData(0,0,16,16).data;let r=0,g_=0,b=0,n=0;
 for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;r+=d[i];g_+=d[i+1];b+=d[i+2];n++}if(!n)return'#14082a';const k=.3;return'rgb('+(r/n*k|0)+','+(g_/n*k|0)+','+(b/n*k|0)+')'}catch(e){return'#14082a'}}
// the colour of a sprite part, ignoring its dark outline, used for trails
function spriteCol(a){try{const s=document.createElement('canvas');s.width=s.height=16;const x=s.getContext('2d');x.drawImage(a,0,0,16,16);const d=x.getImageData(0,0,16,16).data;let r=0,g_=0,b=0,n=0;
 for(let i=0;i<d.length;i+=4){if(d[i+3]<200||Math.max(d[i],d[i+1],d[i+2])<80)continue;r+=d[i];g_+=d[i+1];b+=d[i+2];n++}if(!n)return'#4aa8ff';const L=m=>('0'+Math.min(255,m|0).toString(16)).slice(-2),lift=v=>v+(255-v)*.12;return'#'+L(lift(r/n))+L(lift(g_/n))+L(lift(b/n))}catch(e){return'#4aa8ff'}}
// boosted (power gauge full): both fists pulse with a hot glow and a ring
function boostFist(f){const t=FXT*.001,x0=X.h2x,y0=X.h2y,ph=(t*7.5)%1,sw=ph*ph,fl=FXT/50|0,R=(a,k)=>seeded(a+fl*k)-.5,x=x0+R(1,3)*8*(.4+sw),y=y0+R(2,3)*8*(.4+sw),r=24+38*sw+6*Math.sin(t*110);
 g.save();g.globalCompositeOperation='lighter';
 glowAt(x,y,r*1.5,r*1.5,ARC,.45+.4*sw);glowAt(x,y,r*.8,r*.8,ARC,.8);glowAt(x,y,r*.38*(.8+.4*seeded(fl)),r*.38*(.8+.4*seeded(fl)),'#ffffff',.6+.4*sw);
 // energy dragged into the fist as it swells
 for(let i=0;i<6;i++){const a=i*1.047+t*9,d=(1-((ph*1.3+i/6)%1)),L=18+d*52;g.globalAlpha=(1-d)*.9;g.fillStyle=i%2?'#ffffff':ARC;needle(x+Math.cos(a)*(L+16),y+Math.sin(a)*(L+16),x+Math.cos(a)*L*.8,y+Math.sin(a)*L*.8,2.2)}
 // cracks of light, more and longer the closer it gets to going off
 g.globalAlpha=.5+.5*sw;g.lineCap='round';g.lineJoin='round';
 for(let k=0;k<2+(sw*3|0);k++){const a=seeded(k*5+fl)*6.283,L=22+sw*34+seeded(k+fl*7)*16;g.beginPath();g.moveTo(x,y);for(let s=1;s<=3;s++){const q=s/3,o=R(k*9+s,11)*18;g.lineTo(x+Math.cos(a)*L*q-Math.sin(a)*o,y+Math.sin(a)*L*q+Math.cos(a)*o)}
  g.strokeStyle=ARC;g.lineWidth=3.4;g.stroke();g.strokeStyle='#ffffff';g.lineWidth=1.2;g.stroke()}
 // anime power-up zaps: random bolts leave the fist and hit the ground around the fighter, a different set every few frames
 {const w=FXT/55|0,gy=f.y,n=seeded(w*1.7)<.2?0:1+(seeded(w*3.1)>.55)+(seeded(w*5.3)>.85);
  for(let k=0;k<n;k++){const s=w*13+k*41,sd=seeded(s)<.5?-1:1,gx=X.tx+sd*(30+seeded(s+1)*120),bx=x+(seeded(s+2)-.5)*14,by=y+(seeded(s+3)-.5)*14,B=boltPath(bx,by,gx,gy+seeded(s+4)*6-3,34+seeded(s+5)*30,s),a2=.7+.3*seeded(s+6);
   g.lineJoin='round';for(const [lw,col,al] of [[9,ARC,.35],[3.4,ARC,.9],[1.4,'#ffffff',1]]){g.globalAlpha=al*a2;g.strokeStyle=col;g.lineWidth=lw;g.beginPath();for(const p of B)g.lineTo(p[0],p[1]);g.stroke()}
   // a side branch off the middle of the bolt
   const m=B[(B.length*(.3+seeded(s+7)*.4))|0],br=boltPath(m[0],m[1],m[0]+sd*(20+seeded(s+8)*50),m[1]+(10+seeded(s+9)*50),16,s+3);g.globalAlpha=.7*a2;g.strokeStyle='#ffffff';g.lineWidth=1.2;g.beginPath();for(const p of br)g.lineTo(p[0],p[1]);g.stroke();
   // where it lands: a flat flash on the floor, a crackle that runs along it, and sparks
   g.globalAlpha=1;glowAt(gx,gy,38,12,ARC,.9);glowAt(gx,gy,14,5,'#ffffff',.9);
   g.globalAlpha=.8*a2;g.strokeStyle=ARC;g.lineWidth=1.6;g.beginPath();g.moveTo(gx,gy);for(let q=1;q<=4;q++)g.lineTo(gx+sd*q*(7+seeded(s+10+q)*7),gy+(seeded(s+20+q)-.5)*5);g.stroke();
   for(let q=0;q<3;q++){const an=-.4-seeded(s+30+q)*2.3,L=6+seeded(s+40+q)*14;g.globalAlpha=.9;g.fillStyle=q%2?'#ffffff':ARC;needle(gx,gy,gx+Math.cos(an)*L,gy+Math.sin(an)*L,1.6)}}}
 // the small blast when each swell peaks
 if(ph<.18){const q=ph/.18;g.globalAlpha=1-q;g.strokeStyle='#ffffff';g.lineWidth=3*(1-q)+.5;g.beginPath();g.arc(x,y,20+q*48,0,6.283);g.stroke()}
 g.restore()}
function trailCols(f){const S=f.set,k=f.alt?1:0,C=S.cc||(S.cc={});if(!C[k]){const fl=f.alt?'hue-rotate(150deg) ':'';try{C[k]={h:spriteCol(tint('hand',fl,S)),f:spriteCol(tint('foot',fl,S))}}catch(e){C[k]={h:'#4aa8ff',f:'#4aa8ff'}}}return C[k]}
// chunky pixel outline: every block of the outline is a darker shade of the part colour right next to it
const OUT_PX=8,OUT_DARK=.58; // block size in art pixels (bigger = thicker), and how dark (lower = darker)
function pixelOutline(v,w,h){const B=OUT_PX,cw=Math.ceil(w/B),ch=Math.ceil(h/B),N=cw*ch,solid=new Uint8Array(N),any=new Float64Array(N*4),lit=new Float64Array(N*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(!v[i+3])continue;const c=(y/B|0)*cw+(x/B|0),bright=Math.max(v[i],v[i+1],v[i+2])>70;
  for(const t of bright?[any,lit]:[any]){t[c*4]+=v[i];t[c*4+1]+=v[i+1];t[c*4+2]+=v[i+2];t[c*4+3]++}}
 for(let c=0;c<N;c++)solid[c]=any[c*4+3]>=B*B*.25?1:0;
 // colour from the closest blocks, skipping black line art so the outline follows the fill colour
 const colour=(x,y)=>{for(const t of [lit,any])for(let d=0;d<=3;d++){let r=0,g_=0,b=0,n=0;
   for(let j=Math.max(0,y-d);j<=Math.min(ch-1,y+d);j++)for(let i=Math.max(0,x-d);i<=Math.min(cw-1,x+d);i++){const k=(j*cw+i)*4;r+=t[k];g_+=t[k+1];b+=t[k+2];n+=t[k+3]}
   if(n)return[r/n*OUT_DARK,g_/n*OUT_DARK,b/n*OUT_DARK]}return null};
 for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const c=y*cw+x;
  if(!(solid[c]||(x&&solid[c-1])||(x<cw-1&&solid[c+1])||(y&&solid[c-cw])||(y<ch-1&&solid[c+cw])))continue;
  let col;for(let py=y*B;py<Math.min(h,y*B+B);py++)for(let px=x*B;px<Math.min(w,x*B+B);px++){const i=(py*w+px)*4;if(v[i+3])continue;
   col=col||colour(x,y);if(!col)continue;v[i]=col[0];v[i+1]=col[1];v[i+2]=col[2];v[i+3]=255}}}
// the art itself is kept as drawn, with hard edges (every pixel is fully there or not there)
function bakeOutline(a,c,ol,sh=SH){const p=12;c.width=a.width+p*2;c.height=a.height+p*2;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
 x.drawImage(sh?shade(a):a,p,p);
 try{const d=x.getImageData(0,0,c.width,c.height),v=d.data;for(let i=3;i<v.length;i+=4)v[i]=v[i]>110?255:0;if(ol)pixelOutline(v,c.width,c.height);x.putImageData(d,0,0)}catch(e){}
 return c}
function outline(k){delete out.cc;for(const q in out.tc)if(q.startsWith(k+'|'))delete out.tc[q];bakeOutline(art[k],out[k]||(out[k]=document.createElement('canvas')),OL);wrap.classList.toggle('done',!!OL)}
const outAll=()=>{for(const k in P)outline(k)};
pick('head');outAll();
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
class Fighter{constructor(dir,bot){Object.assign(this,{bot,style:'brawler',set:out,alt:0,name:'',c:0,V:{},trail:{h1:[],h2:[],f1:[],f2:[],h:[]},pv:null});this.reset(0,dir)}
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
function limb(j,n,dark){const vx=V[j+'x'],vy=V[j+'y'],sp=Math.hypot(vx,vy),sk=TRAIL_DARK&&j=='h2'?5.5:0;part(n,X[j+'x']+(sk?(Math.random()-.5)*sk:0),X[j+'y']-(n=='foot'?FOOT_LIFT:0)+(sk?(Math.random()-.5)*sk:0),X[j+'r'],dark,1+Math.min(.45,sp/2600),Math.atan2(vy,vx),BIG&&BIG.j==j?BIG.k:1)}
function arm(i,dark){limb('h'+i,'hand',dark)}
function leg(i,dark){limb('f'+i,'foot',dark)}
function stick(i){g.save();g.translate(X['h'+i+'x'],X['h'+i+'y']);g.rotate((X['h'+i+'r']-35)*R);g.lineCap='round';for(const [w,c] of [[13,'#14082a'],[8,'#c8873a']]){g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(-8,6);g.lineTo(66,-20);g.stroke()}g.restore()}
function drawProp(q,style,x,y,r){if(style!='samurai'&&style!='streetball')return;q.save();q.translate(x,y);q.lineCap='round';
 const line=(w,c,f)=>{q.lineWidth=w;q.strokeStyle=c;q.beginPath();f();q.stroke()};
 if(style=='samurai'){q.rotate((r-35)*Math.PI/180);const blade=()=>{q.moveTo(12,-4);q.quadraticCurveTo(62,-18,108,-44)};
  line(11,'#14082a',blade);line(5,'#e8f1ff',blade);line(10,'#14082a',()=>{q.moveTo(-16,6);q.lineTo(12,-4)});line(5,'#8f1f2a',()=>{q.moveTo(-16,6);q.lineTo(10,-4)});line(6,'#ffd23f',()=>{q.moveTo(8,-12);q.lineTo(16,6)})}
 else{q.translate(14,4);q.fillStyle='#e8701c';q.beginPath();q.arc(0,0,18,0,7);q.fill();line(3,'#2a1004',()=>{q.arc(0,0,18,0,7);q.moveTo(-18,0);q.lineTo(18,0);q.moveTo(0,-18);q.lineTo(0,18)})}
 q.restore()}
// ---------- shadow: the fighter's own silhouette laid on the floor ----------
let SHADOWED=0;
const SHC=document.createElement('canvas');SHC.width=800;SHC.height=640;
const SH_FLAT=.3; // how far the shadow stretches along the floor
function fighterShadow(f){if(!f.X||!f.scr||f.ghost)return;const p=f.X,S=f.scr,q=SHC.getContext('2d');
 q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.clearRect(0,0,SHC.width,SHC.height);q.imageSmoothingEnabled=false;
 q.translate(400,500);q.scale(S.dir,1);
 // same body turns as drawF, so the shadow jumps, spins and lies down with the fighter
 if(f.hp>0||f.state=='crit'||f.state=='skid'){if(f.state=='down'||f.state=='skid'){q.translate(40,-26);q.rotate(-Math.PI/2)}else if(f.state){const a=f.state=='slam'||f.state=='crit'?-1.4:-Math.max(-.2,Math.min(1.3,(1000-f.vy)/1100));q.translate(0,-70);q.rotate(a);q.translate(0,70)}}
 if(!f.state&&f.hp>0){q.translate(0,-(p.ly||0));if(p.rz){q.translate(0,-70);q.rotate(p.rz*R);q.translate(0,70)}}
 q.translate(p.tx,0);q.scale((p.fl<0?-1:1)*Math.max(.35,Math.abs(p.fl)),1);q.translate(-p.tx,0);
 const put=(n,x,y,r,sx=1,sy=1)=>{const d=P[n];q.save();q.translate(x,y);q.rotate(r*R);q.scale(sx,sy);q.drawImage(tint(n,'',f.set),-d.w/2-3,-d.h/2-3,d.w+6,d.h+6);q.restore()};
 put('foot',p.f1x,p.f1y-FOOT_LIFT,p.f1r);put('hand',p.h1x,p.h1y,p.h1r);put('torso',p.tx,p.ty,p.tr,2-p.ts,p.ts);put('foot',p.f2x,p.f2y-FOOT_LIFT,p.f2r);put('head',p.hx,p.hy,p.hr);put('hand',p.h2x,p.h2y,p.h2r);
 if(window.drawProp)drawProp(q,f.style,p.h2x,p.h2y,p.h2r);
 q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#10081f';q.fillRect(0,0,SHC.width,SHC.height);
 // the light sits above the middle of the screen: the shadow leans away from it as the fighter moves
 const lean=.25+Math.max(-.5,Math.min(.5,S.x/(typeof W=='number'?W:800)-.5))*1.3;
 g.save();g.imageSmoothingEnabled=false;g.translate(S.x,S.gy);g.scale(S.sc,S.sc);g.transform(1,0,-lean,SH_FLAT,0,0);
 g.globalAlpha=.42*(1-Math.min(.6,f.y/500))*(f.alpha||1);g.drawImage(SHC,-400,-500-f.y);g.restore()}
function drawF(f){if(!f.X)return;X=f.X;V=f.V;SET=f.set;BIG=f.big;TINT=(f.ghost?'brightness(.35) ':'')+(f.alt?'hue-rotate(150deg) ':'')+(f.hurt>0?'brightness(1.8)':'');const S=f.scr;if(!SHADOWED)fighterShadow(f);g.save();g.imageSmoothingEnabled=false;g.translate(S.x,S.gy);g.scale(S.sc*S.dir,S.sc);
 g.globalAlpha=f.ghost||f.alpha||1;
 g.translate(0,-f.y);if(f.hp>0||f.state=='crit'||f.state=='skid'){if(f.state=='down'||f.state=='skid'){g.translate(40,-26);g.rotate(-Math.PI/2)}else if(f.state){const a=f.state=='slam'||f.state=='crit'?-1.4:-Math.max(-.2,Math.min(1.3,(1000-f.vy)/1100));g.translate(0,-70);g.rotate(a);g.translate(0,70)}}if(!f.state&&f.hp>0){g.translate(0,-(X.ly||0));if(X.rz){g.translate(0,-70);g.rotate(X.rz*R);g.translate(0,70)}}trails=f.trail;const tc=trailCols(f);ARC=ULT&&ULT.f.style==f.style&&f.atk&&f.atk.n=='special'?SPECIAL[f.style][1]:tc.h;ARCF=ULT&&ULT.f.style==f.style&&f.atk&&f.atk.n=='special'?SPECIAL[f.style][1]:tc.f;TRAIL_DARK=!f.ghost&&f.meter>=100&&f.hp>0&&(typeof mode=='undefined'||mode=='play')?1:0;ARC_ON=f.ghost?null:smearLimbs(f);
 g.save();g.translate(X.tx,0);g.scale((X.fl<0?-1:1)*Math.max(.35,Math.abs(X.fl)),1);g.translate(-X.tx,0);leg(1,1);arm(1,1);
 const tw=P.torso.w,th=P.torso.h;g.save();g.translate(X.tx,X.ty);g.rotate(X.tr*R);g.scale(2-X.ts,X.ts);g.drawImage(tint('torso',TINT,SET),-tw/2-3,-th/2-3,tw+6,th+6);g.restore();
 leg(2,0);part('head',X.hx,X.hy,X.hr,0,1,0,BIG&&BIG.j=='h'?BIG.k:1);if(f.style=='arnis')stick(1);arm(2,0);if(f.style=='arnis')stick(2);if(window.drawProp)drawProp(g,f.style,X.h2x,X.h2y,X.h2r);g.restore();['f1','h1','f2','h2','h'].forEach(j=>{if(trails&&trails[j])trail(j)});if(TRAIL_DARK&&f.meter>=100&&!f.ghost)boostFist(f);g.restore();if(f.dizzy>0&&f.stun>0&&!f.state)dizzyStars(f);TINT='';TRAIL_DARK=0}
let myStyle='brawler';
function doll(q,style,set,x,y,sc,dir,t,filter=''){const p=resolve(full(ST[style].idle(t)));q.save();q.imageSmoothingEnabled=false;q.translate(x,y);q.scale(sc*dir,sc);
 q.fillStyle='#0007';q.beginPath();q.ellipse(0,3,48,8,0,0,7);q.fill();
 const part=(n,px,py,r,dark)=>{const d=P[n];q.save();q.translate(px,py);q.rotate(r*R);q.drawImage(tint(n,(dark?'brightness(0.68) ':'')+filter,set),-d.w/2-3,-d.h/2-3,d.w+6,d.h+6);q.restore()};
 const stick=(px,py,r)=>{if(style!='arnis')return;q.save();q.translate(px,py);q.rotate((r-35)*R);q.lineCap='round';for(const [w,c] of [[13,'#14082a'],[8,'#c8873a']]){q.lineWidth=w;q.strokeStyle=c;q.beginPath();q.moveTo(-8,6);q.lineTo(66,-20);q.stroke()}q.restore()};
 part('foot',p.f1x,p.f1y-15,p.f1r,1);part('hand',p.h1x,p.h1y,p.h1r,1);stick(p.h1x,p.h1y,p.h1r);part('torso',p.tx,p.ty,p.tr);part('foot',p.f2x,p.f2y-15,p.f2r);part('head',p.hx,p.hy,p.hr);part('hand',p.h2x,p.h2y,p.h2r);if(window.drawProp)drawProp(q,style,p.h2x,p.h2y,p.h2r);stick(p.h2x,p.h2y,p.h2r);q.restore()}
// preset fighters: name, style, skin, shirt, trim, gloves, shoes, hair color, hair style
const CAST=[['Totoy','brawler','#e8a878','#e03a3a','#fff','#7a4a2a','#333','#1b1035','spiky'],['Alexandro','boxer','#c98a5c','#222','#ffd400','#e03a3a','#fff','#1b1035','short'],
 ['Sensei Mar','karate','#f0bc8c','#f4f4f4','#111','#f0bc8c','#e8d8b8','#1b1035','band'],['Nok','muay','#b9784a','#2451c9','#e03a3a','#e03a3a','#b9784a','#1b1035','band'],
 ['Luz','capoeira','#a86f47','#ffd400','#2f9e4f','#a86f47','#fff','#3a1f12','afro'],['Tatay Berting','drunken','#d99a6c','#8a9aa8','#6b4a2a','#d99a6c','#6b4a2a','#b8b8b8','bald'],
 ['DJ Jepoy','cocky','#e8a878','#a45cff','#27d8ff','#fff','#ff3e8a','#ffd400','shades'],['Mika','taekwondo','#ffd0a8','#f4f4f4','#2451c9','#2451c9','#e03a3a','#5a2a1a','pony'],
 ['Master Wu','kungfu','#f0bc8c','#d9a020','#8f2a1f','#f0bc8c','#222','#e8e8e8','beard'],['Lakan','arnis','#b9784a','#8f1f2a','#ffd400','#5a3a22','#3a2412','#1b1035','pony'],
 ['Tank Rodel','wrestler','#c98a5c','#1f8f6a','#fff','#222','#222','#1b1035','bald'],['Bryan','sumo','#ffc9a0','#2c2c55','#fff','#ffc9a0','#ffc9a0','#1b1035','bun'],
 ['Shiryu','ninja','#d99a6c','#23233a','#e03a3a','#23233a','#111','#23233a','ninja'],['Bruno','kickbox','#8a5636','#ff7a00','#111','#111','#8a5636','#ffd400','spiky'],
 ['Alysa','wingchun','#f0bc8c','#2a7f8f','#fff','#f0bc8c','#222','#1b1035','bun'],['El Kidlat','lucha','#c98a5c','#e03a3a','#ffd400','#ffd400','#2451c9','#2451c9','mask']];
const eyeFor=n=>EYES[[...n].reduce((s,ch)=>s+ch.charCodeAt(0),0)%EYES.length];
// ---------- recolouring your art ----------
// the main skin colour is read from default/head.png; every pixel of that skin (and its darker shading) becomes the character's skin
const hsv=(r,g_,b)=>{const v=Math.max(r,g_,b),d=v-Math.min(r,g_,b);let h=0;if(d)h=v==r?(g_-b)/d:v==g_?2+(b-r)/d:4+(r-g_)/d;return[(h*60+360)%360,v?d/v:0,v]};
const pixels=im=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const q=c.getContext('2d');q.drawImage(im,0,0);return[c,q,q.getImageData(0,0,c.width,c.height)]};
let SKIN; // [r,g,b] of the skin in your art
function mainSkin(){if(SKIN!==undefined)return SKIN;const D=ASSETS.default||{},im=D.head||D.hand;if(!im)return null;
 try{const v=pixels(im)[2].data,n={};let best=null;
  for(let i=0;i<v.length;i+=4){if(v[i+3]<250)continue;const [h,s,l]=hsv(v[i],v[i+1],v[i+2]);if(h>50||s<.15||s>.75||l<90)continue; // skin tones only
   const k=(v[i]>>3)+','+(v[i+1]>>3)+','+(v[i+2]>>3),b=n[k]||(n[k]=[0,0,0,0]);b[0]+=v[i];b[1]+=v[i+1];b[2]+=v[i+2];b[3]++;if(!best||b[3]>best[3])best=b}
  return SKIN=best&&[best[0]/best[3],best[1]/best[3],best[2]/best[3]]}catch(e){return SKIN=null} // file:// blocks reading pixels
}
function swapSkin(im,col){const base=mainSkin();if(!base)return im;
 try{const [c,q,d]=pixels(im),v=d.data,[bh,bs,bv]=hsv(...base),to=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16));let found=0;
  for(let i=0;i<v.length;i+=4){if(!v[i+3])continue;const [h,s,l]=hsv(v[i],v[i+1],v[i+2]),dh=Math.abs((h-bh+540)%360-180);
   if(dh>12||Math.abs(s-bs)>.16||l<bv*.55||l>bv*1.18)continue;
   for(let k=0;k<3;k++)v[i+k]=Math.min(255,to[k]*v[i+k]/base[k]);found++}
  if(!found)return im;q.putImageData(d,0,0);return c}catch(e){return im}}
// art drawn in white/grey can still be coloured (hair, shoes): white becomes the colour, black lines stay black
function isGrey(im){try{const v=pixels(im)[2].data;let n=0,grey=0;for(let i=0;i<v.length;i+=4){if(v[i+3]<200)continue;n++;if(hsv(v[i],v[i+1],v[i+2])[1]<.08)grey++}return n&&grey/n>.97}catch(e){return false}}
function colorize(im,col){const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const q=c.getContext('2d');q.drawImage(im,0,0);
 q.globalCompositeOperation='multiply';q.fillStyle=col;q.fillRect(0,0,c.width,c.height);q.globalCompositeOperation='destination-in';q.drawImage(im,0,0);return c}
// shoes: the main colour of your feet.png (and its shading) becomes the character's shoe colour; much lighter details such as laces stay
function swapShoe(im,col){try{const [c,q,d]=pixels(im),v=d.data,lum=i=>v[i]*.3+v[i+1]*.59+v[i+2]*.11,n={};let best=null;
  for(let i=0;i<v.length;i+=4){if(v[i+3]<250)continue;const k=(v[i]>>3)+','+(v[i+1]>>3)+','+(v[i+2]>>3),b=n[k]||(n[k]={c:0,l:0});b.c++;b.l+=lum(i);if(!best||b.c>best.c)best=b}
  if(!best)return im;const base=Math.max(8,best.l/best.c),to=[1,3,5].map(i=>parseInt((col.length==4?col.replace(/[0-9a-f]/gi,'$&$&'):col).slice(i,i+2),16));
  const pale=to[0]*.3+to[1]*.59+to[2]*.11>190; // on light shoes the sole and highlights go darker so they still show
  for(let i=0;i<v.length;i+=4){if(!v[i+3])continue;const r=lum(i)/base;if(r>2.3&&!pale)continue;
   for(let k=0;k<3;k++)v[i+k]=r<=1?to[k]*r:pale?to[k]*(1-Math.min(.4,(r-1)*.25)):to[k]+(255-to[k])*Math.min(1,(r-1)*.22)}
  q.putImageData(d,0,0);return c}catch(e){return im}}
// layers of each part, bottom to top, with the palette colour that recolours DEFAULT art (null = keep as drawn)
const PART_LAYERS={head:[['hair_back','hair'],['head','skin'],['face',null],['hair','hair']],torso:[['torso','shirt']],hand:[['hand','glove']],foot:[['feet','shoe']]};
const PART_BASE={head:'head',torso:'torso',hand:'hand',foot:'feet'};
// each layer comes from the style folder if it is there, otherwise from default/; skin is always swapped
function buildPart(style,k,o){const A=ASSETS[style]||{},D=ASSETS.default||{},pick=n=>A[n]||D[n];
 if(!pick(PART_BASE[k]))return null;
 const c=mk(k),q=c.getContext('2d');q.imageSmoothingEnabled=false;
 for(const [n,key] of PART_LAYERS[k]){let im=pick(n);if(!im)continue;im=n=='feet'?(A[n]?im:swapShoe(im,o.shoe)):!A[n]&&key&&isGrey(im)?colorize(im,o[key]):swapSkin(im,o.skin);
  const s=Math.min(c.width/im.width,c.height/im.height);q.drawImage(im,(c.width-im.width*s)/2,(c.height-im.height*s)/2,im.width*s,im.height*s)}
 return c}
function castSet([name,style,skin,shirt,trim,glove,shoe,hair,top]){const set={tc:{}},o={skin,shirt,trim,glove,shoe,hair,top,eye:eyeFor(name)};
 const cfg={...ASSETS.default?.cfg,...ASSETS[style]?.cfg};
 for(const k in P){const b=buildPart(style,k,o);if(b){set[k]=bakeOutline(b,document.createElement('canvas'),cfg.outline!==false,cfg.shade!==false&&SH);continue}
  const c=mk(k);paintPart(k,c,o);
  set[k]=bakeOutline(c,document.createElement('canvas'),1)}return set}
// head and shoulders, for the roster tiles
function face(set){const c=document.createElement('canvas');c.width=120;c.height=144;const q=c.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(set.torso,9,84,98,98);q.drawImage(set.head,2,4,116,116);try{return c.toDataURL()}catch(e){return''}}
let castCache=null;
const castList=()=>castCache||(castCache=CAST.map(a=>{const set=castSet(a);return{name:a[0],style:a[1],set,img:face(set,a[1])}}));
const imgFrom=src=>new Promise(done=>{const im=new Image();im.onload=()=>done(im);im.onerror=()=>done(null);im.src=src});
async function heroEntry(h){const set={tc:{}},style=ST[h.style]?h.style:'brawler';
 for(const k in P){const c=mk(k),im=h.parts&&h.parts[k]?await imgFrom(h.parts[k]):null;if(im)fitPart(c.getContext('2d'),im,c);else defArt(k,c);set[k]=bakeOutline(c,document.createElement('canvas'),1)}
 return{name:h.name||'Unnamed',style,set,img:face(set,style)}}
// keep roster portraits sharp when the page scales them
document.head?.insertAdjacentHTML('beforeend','<style>img[src^="data:image"]{image-rendering:pixelated}</style>');
// ---------- your own PNG art ----------
// assets/characters/default/  head.png (no face, no hair)  face.png (eyes, nose, mouth)  hair.png  torso.png  hand.png  feet.png
//   Use one skin colour in every PNG: the game swaps it (and its shading) for each character's skin.
//   Other colours stay as drawn. Plain white/grey default art (e.g. hair) is coloured per character.
// assets/characters/<style>/  face.png, plus anything else that style should have different.
// head.png, face.png, hair.png and hair_back.png are layered, so draw them on the same canvas size.
// A part missing from both falls back to the built-in drawing. config.json (optional): {"outline": false}
async function loadFolder(name){
 const get=async(...f)=>{for(const n of f){const im=await imgFrom(ASSET_DIR+name+'/'+n+'.png');if(im)return im}return null};
 const list=await Promise.all([get('hair_back','hairback'),get('head'),get('face','eyes'),get('hair'),get('torso'),get('hand'),get('feet','foot')]);
 const raw={};['hair_back','head','face','hair','torso','hand','feet'].forEach((n,i)=>raw[n]=list[i]);
 if(!Object.values(raw).some(Boolean))return;
 raw.cfg={};SKIN=undefined;try{const r=await fetch(ASSET_DIR+name+'/config.json');if(r.ok)raw.cfg=await r.json()}catch(e){}
 ASSETS[name]=raw}
// every style's PNGs are loaded and every fighter is built while the loading screen is still up
const loadArt=async()=>{
 try{await Promise.all(['default',...new Set(CAST.map(a=>a[1]))].map(loadFolder));
  if(Object.keys(ASSETS).length){castCache=null;if(ASSETS.default&&!dirty)for(const k in P)defArt(k,art[k]);outAll()}
  castList();
  // the title screen fight started before the art arrived, so restart it
  if(typeof mode!='undefined'&&mode=='title'&&typeof demoStart=='function')demoStart()}
 catch(e){console.error('Fighter art failed to load',e)}
 window.__boot&&__boot('art')};
// wait for the other scripts: movesets.js adds more styles to CAST after this file has run
document.readyState=='loading'?addEventListener('DOMContentLoaded',loadArt):loadArt();