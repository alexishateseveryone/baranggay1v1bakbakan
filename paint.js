// Sprite editor screen (Paint style) and picture import with cropping and background removal
// wrapped in a function so none of these names can collide with the other game scripts
(()=>{'use strict';
const side=()=>art[cur].width,ctx=()=>art[cur].getContext('2d');
let tool='pen',op=null;
// ---------- lab preview ----------
function preview(){const c=$('pv'),q=c.getContext('2d');q.clearRect(0,0,c.width,c.height);if(out[cur])q.drawImage(out[cur],0,0,c.width,c.height)}
{const o=outline;outline=k=>{o(k);if(k==cur)preview()}}
function tabs(){[...$('ptabs').children].forEach(b=>b.classList.toggle('on',b.dataset.k==cur))}
{const p=pick;pick=k=>{p(k);outline(k);tabs()}}
for(const k in P)mkb('ptabs',P[k].n,()=>pick(k)).dataset.k=k;
tabs();preview();
const open_=()=>{pick(cur);$('paint').classList.remove('hide')},close_=()=>{op=null;$('paint').classList.add('hide')};
$('pEdit').onclick=$('pv').onclick=open_;$('pDone').onclick=close_;
// ---------- history ----------
const grab=k=>[k,art[k].getContext('2d').getImageData(0,0,art[k].width,art[k].height)];
function snap(){undo.push(grab(cur));if(undo.length>30)undo.shift();redo=[];dirty=1}
function travel(from,to){const u=from.pop();if(!u)return;to.push(grab(u[0]));art[u[0]].getContext('2d').putImageData(u[1],0,0);dirty=1;pick(u[0])}
$('undoB').onclick=()=>travel(undo,redo);$('redoB').onclick=()=>travel(redo,undo);
$('clr').onclick=()=>{snap();ctx().clearRect(0,0,side(),side());outline(cur)};
$('rst').onclick=()=>{snap();defArt(cur,art[cur]);outline(cur)};
// ---------- tools ----------
const setTool=t=>{tool=t;document.querySelectorAll('[data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool==t))};
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>setTool(b.dataset.tool));
const at=e=>{const c=art[cur],r=c.getBoundingClientRect();return[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};
function pen(g){g.strokeStyle=g.fillStyle=$('col').value;g.lineWidth=+$('sz').value;g.lineCap=g.lineJoin='round'}
function shape(a,b){const g=ctx();g.save();pen(g);if(tool=='erase')g.globalCompositeOperation='destination-out';g.beginPath();
 if(tool=='box')g.rect(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]));
 else if(tool=='oval')g.ellipse((a[0]+b[0])/2,(a[1]+b[1])/2,Math.abs(b[0]-a[0])/2,Math.abs(b[1]-a[1])/2,0,0,7);
 else{g.moveTo(...a);g.lineTo(...b)}
 g.stroke();g.restore()}
function fill(x,y){const n=side(),g=ctx(),img=g.getImageData(0,0,n,n),d=img.data,start=y*n+x,from=d.slice(start*4,start*4+4),hex=$('col').value,
  col=[1,3,5].map(i=>parseInt(hex.substr(i,2),16)),mask=new Uint8Array(n*n),todo=[start];mask[start]=1;
 const near=i=>from[3]<32?d[i*4+3]<128:d[i*4+3]>127&&Math.abs(d[i*4]-from[0])+Math.abs(d[i*4+1]-from[1])+Math.abs(d[i*4+2]-from[2])<80;
 const around=(i,fn)=>{const px=i%n;if(px)fn(i-1);if(px<n-1)fn(i+1);if(i>=n)fn(i-n);if(i<n*(n-1))fn(i+n)};
 while(todo.length)around(todo.pop(),j=>{if(!mask[j]&&near(j)){mask[j]=1;todo.push(j)}});
 const rim=[];for(let i=0;i<n*n;i++)if(mask[i])around(i,j=>{if(!mask[j]){mask[j]=2;rim.push(j)}});
 for(let i=0;i<n*n;i++)if(mask[i]==1)d.set([...col,255],i*4);
 // one pixel further, painted underneath, so no pale halo is left along smooth edges
 for(const i of rim){const a=d[i*4+3]/255;for(let c=0;c<3;c++)d[i*4+c]=d[i*4+c]*a+col[c]*(1-a);d[i*4+3]=255}
 g.putImageData(img,0,0)}
wrap.addEventListener('pointerdown',e=>{if(e.target!==art[cur]||op||e.button>0)return;e.preventDefault();const p=at(e),n=side(),x=Math.max(0,Math.min(n-1,p[0]|0)),y=Math.max(0,Math.min(n-1,p[1]|0));
 if(tool=='pick'){const d=ctx().getImageData(x,y,1,1).data;if(d[3]){$('col').value='#'+[0,1,2].map(i=>d[i].toString(16).padStart(2,'0')).join('');setTool('pen')}return}
 snap();wrap.classList.remove('done');
 if(tool=='fill'){fill(x,y);outline(cur);return}
 wrap.setPointerCapture(e.pointerId);op={id:e.pointerId,first:p,last:p,base:ctx().getImageData(0,0,n,n)};if(tool=='pen'||tool=='erase')shape(p,p)});
wrap.addEventListener('pointermove',e=>{if(!op||e.pointerId!=op.id)return;const p=at(e);
 if(tool=='pen'||tool=='erase')shape(op.last,p);else{ctx().putImageData(op.base,0,0);shape(op.first,p)}op.last=p});
const end=e=>{if(!op||e.pointerId!=op.id)return;op=null;outline(cur)};
addEventListener('pointerup',end);addEventListener('pointercancel',end);
// ---------- import: crop, then remove the background ----------
const src=document.createElement('canvas'),orig=document.createElement('canvas');let box={x:0,y:0,w:1,h:1},seeds=[],result=document.createElement('canvas'),drag=null,queued=0;
$('pImport').onclick=$('pImport2').onclick=()=>$('file').click();
$('file').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const im=new Image(),url=URL.createObjectURL(f);
 im.onload=()=>{const s=Math.min(1,1200/Math.max(im.width,im.height));src.width=Math.max(1,Math.round(im.width*s));src.height=Math.max(1,Math.round(im.height*s));
  src.getContext('2d').drawImage(im,0,0,src.width,src.height);URL.revokeObjectURL(url);copy(src,orig);$('cBg').checked=true;$('cTol').value=35;resetCrop();$('crop').classList.remove('hide')};
 im.onerror=()=>{URL.revokeObjectURL(url);toast('That file is not a picture I can open')};im.src=url};
function copy(from,to){to.width=from.width;to.height=from.height;to.getContext('2d').drawImage(from,0,0)}
// turn or mirror the whole picture, carrying the crop box and tapped spots along with it
function turn(kind){const was=document.createElement('canvas');copy(src,was);const w=was.width,h=was.height,side=kind=='left'||kind=='right';
 const move={left:(x,y)=>[y,w-x],right:(x,y)=>[h-y,x],flipx:(x,y)=>[w-x,y],flipy:(x,y)=>[x,h-y]}[kind];
 src.width=side?h:w;src.height=side?w:h;const q=src.getContext('2d'),o=move(0,0),ax=move(1,0),ay=move(0,1);
 q.setTransform(ax[0]-o[0],ax[1]-o[1],ay[0]-o[0],ay[1]-o[1],o[0],o[1]);q.drawImage(was,0,0);q.setTransform(1,0,0,1,0,0);
 const a=move(box.x,box.y),b=move(box.x+box.w,box.y+box.h);box={x:Math.min(a[0],b[0]),y:Math.min(a[1],b[1]),w:Math.abs(b[0]-a[0]),h:Math.abs(b[1]-a[1])};
 seeds=seeds.map(p=>move(...p));view=null;redraw()}
document.querySelectorAll('[data-turn]').forEach(b=>b.onclick=()=>turn(b.dataset.turn));
function resetCrop(){box={x:0,y:0,w:src.width,h:src.height};seeds=[];view=null;redraw()}
// view is the part of the picture on screen. It glides to the crop box, and holds still during a drag so the finger stays put
let view=null,stale=false;
const shown={k:1,x:0,y:0}; // picture to canvas pixels: scale and offset
const redraw=(recut=true)=>{stale=stale||recut;if(!queued)queued=requestAnimationFrame(frame)};
function frame(){queued=0;const dragging=drag&&drag.moved;if(stale&&!dragging){cutOut();stale=false}
 const m=Math.max(box.w,box.h)*(box.w>=src.width&&box.h>=src.height?.03:.14),to={x:box.x-m,y:box.y-m,w:box.w+2*m,h:box.h+2*m};
 let moving=false;
 if(!view)view=to;else if(!drag)for(const n in to){const d=to[n]-view[n];if(Math.abs(d)>.5){view[n]+=d*.22;moving=true}else view[n]=to[n]}
 draw();if(moving)redraw(false)}
// size of a screen pixel in picture pixels, so handles stay finger sized
const unit=()=>(devicePixelRatio||1)/shown.k;
function draw(){const c=$('cSrc'),dp=devicePixelRatio||1,cw=Math.round(c.clientWidth*dp),ch=Math.round(c.clientHeight*dp);if(!cw||!ch)return;
 if(c.width!=cw||c.height!=ch){c.width=cw;c.height=ch}
 const q=c.getContext('2d'),k=shown.k=Math.min(cw/view.w,ch/view.h);shown.x=cw/2-(view.x+view.w/2)*k;shown.y=ch/2-(view.y+view.h/2)*k;
 q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,cw,ch);q.setTransform(k,0,0,k,shown.x,shown.y);q.drawImage(src,0,0);
 q.fillStyle='#000a';q.beginPath();q.rect(0,0,src.width,src.height);q.rect(box.x,box.y,box.w,box.h);q.fill('evenodd');
 // while the box is being dragged the plain picture shows, the cut-out comes back on release
 if(!drag||!drag.moved){q.clearRect(box.x,box.y,box.w,box.h);q.drawImage(result,box.x,box.y,box.w,box.h)}
 // hide the see-through pattern around the picture
 q.fillStyle='#14080a';q.beginPath();q.rect(-shown.x/k,-shown.y/k,cw/k,ch/k);q.rect(0,0,src.width,src.height);q.fill('evenodd');
 const u=unit();q.strokeStyle='#ffcf66';q.lineWidth=2*u;q.strokeRect(box.x,box.y,box.w,box.h);q.fillStyle='#ffcf66';
 for(const x of [box.x,box.x+box.w])for(const y of [box.y,box.y+box.h])q.fillRect(x-8*u,y-8*u,16*u,16*u)}
addEventListener('resize',()=>{if(!$('crop').classList.contains('hide'))redraw(false)});
function cutOut(){const s=Math.min(1,600/Math.max(box.w,box.h)),c=result;c.width=Math.max(1,Math.round(box.w*s));c.height=Math.max(1,Math.round(box.h*s));
 const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(src,box.x,box.y,box.w,box.h,0,0,c.width,c.height);
 if($('cBg').checked){const img=q.getImageData(0,0,c.width,c.height);
  cutBackground(img,+$('cTol').value,seeds.map(p=>[Math.round((p[0]-box.x)*s),Math.round((p[1]-box.y)*s)]).filter(([x,y])=>x>=0&&y>=0&&x<c.width&&y<c.height));q.putImageData(img,0,0)}}
// flood inwards from the edges through colours that match the border, plus from any spot the user tapped
function cutBackground(img,strength,taps){const{data:d,width:w,height:h}=img,n=w*h,tol=8+strength*1.1,gone=new Uint8Array(n),edge=[];
 for(let x=0;x<w;x++)edge.push(x,(h-1)*w+x);for(let y=1;y<h-1;y++)edge.push(y*w,y*w+w-1);
 const dist=(i,c)=>Math.hypot(d[i*4]-c[0],d[i*4+1]-c[1],d[i*4+2]-c[2]),rgb=i=>[d[i*4],d[i*4+1],d[i*4+2]];
 const flood=(starts,colors)=>{const near=i=>Math.min(...colors.map(c=>dist(i,c))),todo=[];
  for(const i of starts)if(!gone[i]&&(d[i*4+3]<16||near(i)<tol)){gone[i]=1;todo.push(i)}
  while(todo.length){const i=todo.pop(),x=i%w,from=rgb(i);
   for(const j of [x?i-1:-1,x<w-1?i+1:-1,i-w,i+w]){if(j<0||j>=n||gone[j])continue;
    let ok=d[j*4+3]<16;if(!ok){const m=near(j);ok=m<tol||(m<tol*2.2&&dist(j,from)<tol*.22)} // the second test follows soft gradients and shadows
    if(ok){gone[j]=1;todo.push(j)}}}};
 // the background colours are whatever is common around the border
 const solid=edge.filter(i=>d[i*4+3]>=16),bins={},found=[];
 for(const i of solid){const k=(d[i*4]>>4)+','+(d[i*4+1]>>4)+','+(d[i*4+2]>>4),b=bins[k]||(bins[k]=[0,0,0,0]);b[0]+=d[i*4];b[1]+=d[i*4+1];b[2]+=d[i*4+2];b[3]++}
 // a mostly see-through border means the picture is already cut out
 if(solid.length>edge.length/2){const list=Object.values(bins).sort((a,b)=>b[3]-a[3]);
  for(const b of list.slice(0,4))if(!found.length||b[3]>solid.length*.08)found.push([b[0]/b[3],b[1]/b[3],b[2]/b[3]])}
 const colors=[...found];
 if(found.length)flood(edge,found);
 for(const [x,y] of taps){const i=y*w+x,c=rgb(i);colors.push(c);gone[i]=0;flood([i],[c])}
 // fade the fringe that still carries background colour
 const fade=[];if(colors.length)for(let i=0;i<n;i++){if(gone[i])continue;const x=i%w;if((x&&gone[i-1])||(x<w-1&&gone[i+1])||gone[i-w]||gone[i+w]){const m=Math.min(...colors.map(c=>dist(i,c)));if(m<tol*1.8)fade.push([i,Math.max(.15,Math.min(1,(m-tol)/(tol*.8)))])}}
 for(let i=0;i<n;i++)if(gone[i])d[i*4+3]=0;
 for(const [i,a] of fade)d[i*4+3]*=a}
{const c=$('cSrc');
 const where=e=>{const r=c.getBoundingClientRect(),dp=devicePixelRatio||1,x=((e.clientX-r.left-c.clientLeft)*dp-shown.x)/shown.k,y=((e.clientY-r.top-c.clientTop)*dp-shown.y)/shown.k;
  return[Math.max(0,Math.min(src.width,x)),Math.max(0,Math.min(src.height,y))]};
 c.onpointerdown=e=>{const[x,y]=where(e),near=22*unit(),x2=box.x+box.w,y2=box.y+box.h,full=box.w==src.width&&box.h==src.height;
  const l=Math.abs(x-box.x)<near,r=Math.abs(x-x2)<near,t=Math.abs(y-box.y)<near,b=Math.abs(y-y2)<near;
  if((l||r)&&(t||b))drag={fx:l?x2:box.x,fy:t?y2:box.y}; // a corner: the opposite one stays put
  else if(!full&&x>box.x&&x<x2&&y>box.y&&y<y2)drag={move:[x-box.x,y-box.y]};
  else drag={fx:x,fy:y};
  drag.at=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};
 c.onpointermove=e=>{if(!drag)return;const[x,y]=where(e);
  // a few pixels of wobble is still a tap
  if(!drag.moved&&Math.hypot(e.clientX-drag.at[0],e.clientY-drag.at[1])<7)return;drag.moved=1;
  if(drag.move){box.x=Math.max(0,Math.min(src.width-box.w,x-drag.move[0]));box.y=Math.max(0,Math.min(src.height-box.h,y-drag.move[1]))}
  else if(Math.abs(x-drag.fx)>=8&&Math.abs(y-drag.fy)>=8)box={x:Math.min(x,drag.fx),y:Math.min(y,drag.fy),w:Math.abs(x-drag.fx),h:Math.abs(y-drag.fy)};
  redraw()};
 c.onpointerup=e=>{if(!drag)return;const[x,y]=where(e);
  if(!drag.moved&&$('cBg').checked&&x>box.x&&x<box.x+box.w&&y>box.y&&y<box.y+box.h)seeds.push([x,y]); // tap: remove that colour
  drag=null;redraw()};
 c.onpointercancel=()=>{drag=null;redraw()}}
$('cBg').onchange=$('cTol').oninput=redraw;$('cReset').onclick=()=>{copy(orig,src);resetCrop()};
const shut=()=>$('crop').classList.add('hide');$('cCancel').onclick=shut;
$('cUse').onclick=()=>{cutOut();const c=result,d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let l=c.width,t=c.height,r=0,b=0;
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>16){l=Math.min(l,x);r=Math.max(r,x+1);t=Math.min(t,y);b=Math.max(b,y+1)}
 if(r<=l){toast('Nothing left. Lower the strength.');return}
 // trim the empty border so the picture fills the square
 snap();const n=side(),s=Math.min(n/(r-l),n/(b-t)),w=(r-l)*s,h=(b-t)*s,g=ctx();g.clearRect(0,0,n,n);g.drawImage(c,l,t,r-l,b-t,(n-w)/2,(n-h)/2,w,h);shut();outline(cur)};
// while either screen is up, keys belong to it and not to the fighter behind
addEventListener('keydown',e=>{const cropping=!$('crop').classList.contains('hide');if(!cropping&&$('paint').classList.contains('hide'))return;
 e.stopImmediatePropagation();const k=e.key.toLowerCase();
 if(k=='escape')cropping?shut():close_();
 else if(!cropping&&(e.ctrlKey||e.metaKey)&&(k=='z'||k=='y')){e.preventDefault();k=='y'||e.shiftKey?travel(redo,undo):travel(undo,redo)}},true);
})();