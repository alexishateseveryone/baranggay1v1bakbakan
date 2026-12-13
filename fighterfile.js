// .fighter files: a plain zip holding fighter.json plus one PNG per body part
// wrapped in a function so none of these names can collide with the other game scripts
(()=>{'use strict';
const CRC=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
const crc32=a=>{let c=~0;for(const b of a)c=CRC[(c^b)&255]^(c>>>8);return~c>>>0};
// little-endian record: [value, byte count] pairs
const rec=(...f)=>{const a=new Uint8Array(f.reduce((s,x)=>s+x[1],0));let p=0;for(const [v,n] of f)for(let i=0;i<n;i++)a[p++]=v>>>(8*i);return a};
function zip(files){const out=[],dir=[];let at=0;
 for(const [name,data] of files){const n=new TextEncoder().encode(name),same=[[20,2],[0,2],[0,2],[0,2],[33,2],[crc32(data),4],[data.length,4],[data.length,4],[n.length,2],[0,2]];
  out.push(rec([0x04034b50,4],...same),n,data);dir.push(rec([0x02014b50,4],[20,2],...same,[0,2],[0,2],[0,2],[0,4],[at,4]),n);at+=30+n.length+data.length}
 const size=dir.reduce((s,a)=>s+a.length,0);
 return new Blob([...out,...dir,rec([0x06054b50,4],[0,2],[0,2],[files.length,2],[files.length,2],[size,4],[at,4],[0,2])],{type:'application/zip'})}
async function unzip(buf){const v=new DataView(buf),files={};let e=buf.byteLength-22;
 while(e>=0&&v.getUint32(e,true)!=0x06054b50)e--;
 if(e<0)throw 0;
 let p=v.getUint32(e+16,true);
 for(let i=Math.min(32,v.getUint16(e+10,true));i>0;i--){const method=v.getUint16(p+10,true),csize=v.getUint32(p+20,true),usize=v.getUint32(p+24,true),n=v.getUint16(p+28,true),off=v.getUint32(p+42,true),
   name=new TextDecoder().decode(new Uint8Array(buf,p+46,n)).split('/').pop(),start=off+30+v.getUint16(off+26,true)+v.getUint16(off+28,true);
  p+=46+n+v.getUint16(p+30,true)+v.getUint16(p+32,true);
  if(usize>5e6)throw 0;
  let data=new Uint8Array(buf,start,csize);
  // method 8: someone unpacked the file and zipped it again
  if(method==8)data=new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());else if(method)throw 0;
  files[name]=data}
 return files}
// ---------- export ----------
const bytes=url=>Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0));
$('hExport').onclick=()=>{const h=heroes[sel];if(!h)return;
 const info={format:'bakbakan-fighter',version:1,name:h.name||'',style:h.style,ult:h.ult|0},files=[['fighter.json',new TextEncoder().encode(JSON.stringify(info))]];
 for(const k in P)if(h.parts&&h.parts[k])files.push([k+'.png',bytes(h.parts[k])]);
 const a=document.createElement('a'),url=URL.createObjectURL(zip(files));a.href=url;
 a.download=((h.name||'').replace(/[^\p{L}\p{N} _.-]/gu,'').trim()||'fighter')+'.fighter';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);toast('Exported '+a.download)};
// ---------- import ----------
// every picture is redrawn onto a part canvas, so only clean PNGs of the right size are ever stored
async function readFighter(file){if(file.size>1e7)throw 0;
 const files=await unzip(await file.arrayBuffer()),info=JSON.parse(new TextDecoder().decode(files['fighter.json']));
 if(info.format!='bakbakan-fighter')throw 0;
 const d={name:String(info.name||'').slice(0,16),style:Object.hasOwn(ST,info.style)?info.style:'brawler',outline:1,ult:[1,2].includes(info.ult)?info.ult:0,parts:{}};
 for(const k in P){const png=files[k+'.png'];if(!png)continue;
  const im=await createImageBitmap(new Blob([png],{type:'image/png'})),c=mk(k),s=Math.min(1,c.width/im.width,c.height/im.height),w=im.width*s,h=im.height*s;
  c.getContext('2d').drawImage(im,(c.width-w)/2,(c.height-h)/2,w,h);d.parts[k]=c.toDataURL()}
 if(!Object.keys(d.parts).length)throw 0;
 const c=document.createElement('canvas');c.width=c.height=150;doll(c.getContext('2d'),d.style,(await heroEntry(d)).set,68,142,.68,1,0);d.thumb=c.toDataURL();
 return d}
async function importFighter(file){let d;
 try{d=await readFighter(file)}catch(e){toast('That is not a working .fighter file');return}
 // the slot on screen if it is empty, otherwise the first free one; never over unsaved drawing
 const busy=unsaved(),free=i=>!heroes[i]&&!(busy&&i==slot),i=free(sel)?sel:heroes.findIndex((h,j)=>free(j));
 if(i<0){toast('All 50 slots are full. Delete one first.');return}
 if(!await write(i,d)){toast('Saving failed: browser storage is full or blocked');return}
 heroes[i]=d;if(i==slot)await loadHero(i);
 sel=i;renderHall();toast((d.name||'Unnamed')+' added to slot '+(i+1))}
// ---------- the Add button's choices ----------
const box=$('addBox'),fresh=$('addNew'),shut=()=>box.classList.add('hide');let sureNew=false;
$('hNew').onclick=()=>{sureNew=false;fresh.textContent='Create new fighter';box.classList.remove('hide')};
fresh.onclick=async()=>{const i=heroes[sel]?firstEmpty():sel;
 if(i<0){shut();toast('All 50 slots are full. Delete one first.');return}
 if(unsaved()&&!sureNew){sureNew=true;fresh.textContent='Discard unsaved changes?';return}
 shut();await loadHero(i);closeHall();if(mode!='edit')setMode('edit')};
$('addFile').onclick=()=>{shut();$('fighterIn').click()};
$('addNo').onclick=shut;
$('fighterIn').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)importFighter(f)};
addEventListener('keydown',e=>{if(e.key=='Escape')shut()});
})();