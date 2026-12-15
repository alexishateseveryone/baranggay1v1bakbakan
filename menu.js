// main menu: card art, pages and bottom tabs
(()=>{const pop=$('tpop'),nav=$('tiles'),tiles=[...nav.querySelectorAll('.tile')],phone=matchMedia('(pointer:coarse)').matches;
const HEAD={main:'Game Mode',custom:'Customization',shop:'Shop',ach:'Achievement',vs:'Versus',friend:'Versus Friend',set:'Settings'},UP={custom:'main',shop:'main',ach:'main',vs:'main',friend:'vs',set:'main'};let page='main';
const say=s=>$('tdesc').textContent=s;
let swap=0;
function show(p){page=p;if(p!='custom'&&document.body.classList.contains('inhall'))closeHall();$('goCustom').classList.toggle('on',p=='custom');clearTimeout(swap);nav.classList.add('leaving');swap=setTimeout(()=>{nav.classList.remove('leaving');document.body.dataset.menu=['main','vs','friend'].includes(p)?'side':'full';document.body.classList.remove('intro');for(const e of nav.children)e.hidden=e.dataset.p!=p||(phone&&e.id=='nKb')},60);
 $('thead').textContent=HEAD[p];$('thead').hidden=['main','shop','ach','custom'].includes(p);$('tback').hidden=!['vs','friend','set'].includes(p);
 $('tMode').classList.toggle('on',['main','vs','friend'].includes(p));$('tShop').classList.toggle('on',p=='shop');$('tAch').classList.toggle('on',p=='ach');say('')}
// card art comes from img/menu/<name>.png; a fighter portrait stands in until the file exists
const ART={goPlay:'story',nBak:'bakbakan',nVs:'vs',goTrain:'train',goWatch:'watch',goVs:'fightbot',nFriend:'friend',nKb:'keyboard',nNet:'network'},cast=castList();
tiles.forEach((b,i)=>{const im=b.querySelector('img');im.onerror=()=>{im.onerror=null;im.className='stand';im.src=cast[i%cast.length].img};im.src='img/menu/'+ART[b.id]+'.png';
 b.onpointerenter=b.onfocus=()=>say(b.dataset.d)});
for(const b of tiles.filter(b=>b.classList.contains('lock')))b.onclick=()=>{say('Locked for now');b.classList.remove('no');b.offsetWidth;b.classList.add('no')};
$('nVs').onclick=()=>show('vs');$('nFriend').onclick=()=>show('friend');
const multi=id=>()=>{$('goMulti').click();$(id).click()};$('nKb').onclick=multi('mpKb');$('nNet').onclick=multi('mpP2P');
$('goSet').onclick=()=>show(page=='set'?'main':'set');$('tback').onclick=()=>show(UP[page]);
$('tMode').onclick=()=>show('main');$('tShop').onclick=()=>show('shop');$('tAch').onclick=()=>show('ach');$('tMode').classList.add('on');$('thead').hidden=true;
$('goHelp').onclick=()=>{$('tbody').innerHTML=$('list').innerHTML;pop.classList.remove('hide');$('tclose').focus()};
$('tclose').onclick=()=>pop.classList.add('hide');
addEventListener('keydown',e=>{if(e.key!='Escape'||mode!='title')return;if(!pop.classList.contains('hide'))pop.classList.add('hide');else if(page!='main')show(UP[page])});
$('tsnd').onclick=()=>{$('snd').click();$('tsnd').textContent=$('snd').textContent};
// story progress is saved already, ready for when Trophy unlocks
setInterval(()=>{if(mode!='title'&&page!='main')show('main');if(CAMP.on&&mode=='play'&&R_.ph=='end'&&!R_.win&&CAMP.lvl+1>(+lsGet('gb-trophy')||0))lsSet('gb-trophy',CAMP.lvl+1)},500);
// saved fighters open inside the Customization tab, under the top bar
const hall=$('hall');
new MutationObserver(()=>{const on=mode=='title'&&!hall.classList.contains('hide');document.body.classList.toggle('inhall',on);
 hall.style.top=on?$('mbox').querySelector('header').getBoundingClientRect().bottom+'px':'';
 if(on){if(page!='custom')show('custom')}else if(page=='custom')show('main')}).observe(hall,{attributes:true,attributeFilter:['class']});
})();