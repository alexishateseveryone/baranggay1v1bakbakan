// main menu: tile art, popups, trophies and the flame flare
(()=>{const pop=$('tpop'),nav=$('tiles'),tiles=[...nav.querySelectorAll('.tile')],phone=matchMedia('(pointer:coarse)').matches;
const HEAD={main:'Main Menu',vs:'Versus',friend:'Versus Friend',set:'Settings'},UP={vs:'main',friend:'vs',set:'main'};let page='main';
const say=s=>$('tdesc').textContent=s;
let swap=0;
function show(p){page=p;clearTimeout(swap);nav.classList.add('leaving');swap=setTimeout(()=>{nav.classList.remove('leaving');nav.dataset.page=p;for(const e of nav.children)e.hidden=e.dataset.p!=p||(phone&&e.id=='nKb')},60);
 $('thead').textContent=HEAD[p];$('tback').hidden=p=='main';say('')}
// card art comes from img/menu/<name>.png; a fighter portrait stands in until the file exists
const ART={goPlay:'story',nBak:'bakbakan',nVs:'vs',goTrain:'train',goWatch:'watch',goTrophy:'trophy',goCustom:'customise',goVs:'fightbot',nFriend:'friend',nKb:'keyboard',nNet:'network'},cast=castList();
tiles.forEach((b,i)=>{const im=b.querySelector('img');im.onerror=()=>{im.onerror=null;im.className='stand';im.src=cast[i%cast.length].img};im.src='img/menu/'+ART[b.id]+'.png';
 b.onpointerenter=b.onfocus=()=>say(b.dataset.d)});
for(const b of tiles.filter(b=>b.classList.contains('lock')))b.onclick=()=>{say('Locked for now');b.classList.remove('no');b.offsetWidth;b.classList.add('no')};
$('nVs').onclick=()=>show('vs');$('nFriend').onclick=()=>show('friend');
const multi=id=>()=>{$('goMulti').click();$(id).click()};$('nKb').onclick=multi('mpKb');$('nNet').onclick=multi('mpP2P');
$('goSet').onclick=()=>show(page=='set'?'main':'set');$('tback').onclick=()=>show(UP[page]);
$('goHelp').onclick=()=>{$('tbody').innerHTML=$('list').innerHTML;pop.classList.remove('hide');$('tclose').focus()};
$('tclose').onclick=()=>pop.classList.add('hide');
addEventListener('keydown',e=>{if(e.key!='Escape'||mode!='title')return;if(!pop.classList.contains('hide'))pop.classList.add('hide');else if(page!='main')show(UP[page])});
$('tsnd').onclick=()=>{$('snd').click();$('tsnd').textContent=$('snd').textContent};
// story progress is saved already, ready for when Trophy unlocks
setInterval(()=>{if(mode!='title'&&page!='main')show('main');if(CAMP.on&&mode=='play'&&R_.ph=='end'&&!R_.win&&CAMP.lvl+1>(+lsGet('gb-trophy')||0))lsSet('gb-trophy',CAMP.lvl+1)},500);
// flames: additive particles on a small canvas, so overlaps burn yellow-white
const c=$('flare'),q=c.getContext('2d'),P=[],still=matchMedia('(prefers-reduced-motion:reduce)').matches;let last=0;
function tick(now){requestAnimationFrame(tick);if(mode!='title'||now-last<33)return;last=now;
 const w=Math.ceil(innerWidth/3),h=Math.ceil(innerHeight/3);if(c.width!=w||c.height!=h){c.width=w;c.height=h}
 q.globalCompositeOperation='source-over';q.clearRect(0,0,w,h);q.globalCompositeOperation='lighter';
 if(!still)for(let i=0;i<9;i++){const side=Math.random(),x=side<.4?Math.random()*w*.22:side<.8?w-Math.random()*w*.22:Math.random()*w,ember=Math.random()<.2;
  P.push({x,y:h+4,vx:(Math.random()-.5)*1.2,vy:-(ember?2.6:1.3)-Math.random()*1.6,r:ember?1:h*(side<.8?.09:.045)*(.5+Math.random()),a:1,d:ember?.014:.035+Math.random()*.02,ember})}
 for(let i=P.length;i--;){const p=P[i];p.a-=p.d;if(p.a<=0){P.splice(i,1);continue}p.x+=p.vx+Math.sin(now/160+p.y/14)*.7;p.y+=p.vy;
  const r=p.ember?2.5:p.r*(.35+p.a*.65),gr=q.createRadialGradient(p.x,p.y,0,p.x,p.y,r),G=40+p.a*p.a*170|0;
  gr.addColorStop(0,`rgba(255,${p.ember?220:G},20,${p.a*(p.ember?1:.55)})`);gr.addColorStop(1,'rgba(200,30,0,0)');q.fillStyle=gr;
  q.save();q.translate(p.x,p.y);q.scale(1,p.ember?1:1.7);q.translate(-p.x,-p.y);q.fillRect(p.x-r,p.y-r,r*2,r*2);q.restore()}
 // lens flare drifting across the top
 const fx=w*(.5+.4*Math.sin(now/5000)),fy=h*.12;
 for(const [rx,ry,al] of [[w*.35,2,.7],[h*.14,h*.14,.45]]){q.save();q.translate(fx,fy);q.scale(1,ry/rx);const gr=q.createRadialGradient(0,0,0,0,0,rx);gr.addColorStop(0,`rgba(255,225,160,${al})`);gr.addColorStop(1,'rgba(255,120,20,0)');q.fillStyle=gr;q.fillRect(-rx,-rx,rx*2,rx*2);q.restore()}}
requestAnimationFrame(tick)})();