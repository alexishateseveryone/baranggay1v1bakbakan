// money, shop prices, story ladder and locks
const SLOT_PRICE=50000,FREE_SLOTS=3;
// [name, gold price, style key, level]
const STAGES=[['Brawler',0,'brawler'],['Boxer',0,'boxer'],['Sumo',0,'sumo'],['Drunken',0,'drunken'],['Capoeira',0,'capoeira'],['Basketball',0,'streetball'],['Karate',0,'karate'],['Taekwondo',0,'taekwondo'],['Arnis',0,'arnis'],['Kung Fu',0,'kungfu'],['Muay Thai',0,'muay'],
['Kickboxer',499,'kickbox'],['Showboat',299,'cocky'],['Wrestling',299,'wrestler'],['Lucha Libre',299,'lucha'],['Ninjutsu',499,'ninja'],['Wing Chun',599,'wingchun'],['Jiu Jitsu',599,'jiujitsu'],['Jujutsu',599,'jujutsu'],['Sepak Takraw',599,'sepak'],['Street Boxing',299,'streetbox'],['Samurai',499,'samurai'],
['Qigong',999,'qigong'],['Solar Fist',999,'solar'],['Storm Fist',999,'storm'],['Ember Kempo',999,'ember'],['Void Step',999,'void'],['Claw',999,'claw'],['Oni',999,'oni'],['Freedom',999,'freedom']]
;
const plain=x=>x.toLowerCase().replace(/[^a-z]/g,''),used=new Set();
STAGES.forEach((r,i)=>{const free=x=>!used.has(x),all=Object.keys(ST).filter(free),n=plain(r[0]);
 r[2]=all.includes(r[2])?r[2]:all.find(x=>plain(ST[x].n)==n)||all.find(x=>plain(ST[x].n).includes(n))||null;r[3]=i<11?1:i<21?2:3;used.add(r[2])});
for(const k in ST)if(!used.has(k))STAGES.push([ST[k].n,999,k,3]);
STAGES.splice(0,STAGES.length,...STAGES.filter(r=>r[2]).map(([n,price,key,lv])=>({n,price,key,lv})));
const ECO=Object.assign({p:0,g:0,t:0,own:{},beat:{},slots:{},pot:{p:0,g:0,t:0,got:[]}},JSON.parse(lsGet('gb-eco')||'{}'));
const stageOf=k=>STAGES.find(s=>s.key==k);
const FREE_CHARS=['Brawler','Kickboxer','Wrestling'].map(n=>STAGES.find(s=>s.n==n)?.key);
// styles: free ones open when beaten, paid ones only when bought. Characters open when beaten (or the 3 free ones).
const styleOpen=k=>{const s=stageOf(k);return !s||k==STAGES[0].key||(s.price?!!ECO.own[k]:!!ECO.beat[k])};
const castOpen=e=>FREE_CHARS.includes(e.style)||!!ECO.beat[e.style];
// story: seven stages, normals in random order, then the boss(es)
const LEVELS=[[['Brawler','Drunken','Sumo','Basketball'],['Boxer']],[['Capoeira','Kickboxer','Taekwondo','Karate'],['Kung Fu']],[['Lucha Libre','Wrestling','Showboat','Arnis'],['Samurai']],[['Jiu Jitsu','Jujutsu','Ninjutsu','Wing Chun'],['Muay Thai']],[[],['Sepak Takraw','Street Boxing']],[['Qigong','Solar Fist','Storm Fist','Ember Kempo','Void Step'],['Claw','Oni']],[[],['Freedom']]];
let RUN=[];
function buildRun(){const f=n=>STAGES.find(s=>s.n==n);RUN=[];
 LEVELS.forEach((L,li)=>{L[0].map(f).filter(Boolean).sort(()=>Math.random()-.5).sort((a,b)=>!!ECO.beat[b.key]-!!ECO.beat[a.key]).forEach(s=>RUN.push({s,lv:li+1,boss:0}));L[1].map(f).filter(Boolean).forEach(s=>RUN.push({s,lv:li+1,boss:1}))});
 LADDER.length=0;RUN.forEach((r,i)=>LADDER.push(i%10))}
buildRun();
const slotOpen=i=>i<FREE_SLOTS||!!ECO.slots[i]||!!heroes[i];
document.querySelector('.soon[data-p=shop]').outerHTML='<div id="shop" data-p="shop" hidden></div>';
// the shop lists only what can be bought right now
function renderShop(){const items=STAGES.filter(s=>s.price&&!ECO.own[s.key]).map(s=>({n:s.n,tag:s.price+' gold',go:()=>buy(s.key,s.price,'g',s.n,()=>ECO.own[s.key]=1)}));
 const i=heroes.findIndex((h,i)=>!slotOpen(i));if(i>=0)items.unshift({n:'Character slot '+(i+1),tag:'₱'+SLOT_PRICE.toLocaleString(),go:()=>buy('slot'+i,SLOT_PRICE,'p','slot '+(i+1),()=>ECO.slots[i]=1)});
 $('shop').innerHTML=items.length?'':'<p>Nothing left to buy.</p>';
 for(const it of items){const b=mkb('shop',`<span>${it.n}</span><b>${it.tag}</b>`,it.go)}}
function wallet(){renderShop();lsSet('gb-eco',JSON.stringify(ECO));$('wallet').innerHTML=`<span>₱ <b>${ECO.p.toLocaleString()}</b></span><span>Gold <b>${ECO.g}</b></span><span>Tickets <b>${ECO.t}</b></span>`}
const storyStart=()=>{buildRun();const i=RUN.findIndex(r=>!ECO.beat[r.s.key]);return i<0?0:i};
const storyLabel=()=>{const r=RUN[CAMP.lvl],n=RUN.filter(x=>x.lv==r.lv);return 'STAGE '+r.lv+' · '+(r.boss?'BOSS ':'FIGHT ')+(n.indexOf(r)+1)+'/'+n.length};
function storyFoe(i){const r=RUN[i],c=castList().find(x=>x.style==r.s.key)||castList()[i%10];return{...c,style:r.s.key,name:(r.boss?'BOSS ':'')+(c.style==r.s.key?c.name:r.s.n)}}
// CPU skill rises with the stage; bosses are sharper, Freedom is past the normal scale
function storySkill(){const r=RUN[Math.min(CAMP.lvl,RUN.length-1)];if(r.lv==7)return 1.2;const n=RUN.filter(x=>x.lv==r.lv&&!x.boss),j=n.indexOf(r),st=r.lv-1;
 return Math.min(1.2,.35+.09*st+.02*(r.boss?n.length+(RUN.filter(x=>x.lv==r.lv&&x.boss).indexOf(r)):j)+(r.boss?.18:0))}
const storyDmg=()=>{const r=RUN[CAMP.lvl];return r.lv==7?.25:r.lv==6?.12:0};
function matchEnd(){if(window.ONL&&ONL.on||PVP||WATCH||train||R_.win)return;
 if(!CAMP.on){reward('Victory!',{p:500,g:0,t:0,got:[]});return}
 const r=RUN[CAMP.lvl],m=r.boss?3:1,o=ECO.pot;if(!ECO.beat[r.s.key])o.got.push(r.s.n);ECO.beat[r.s.key]=1;
 o.p+=r.lv*700*m;o.g+=r.lv*70*m;if(r.boss)o.t++;
 if(RUN[CAMP.lvl+1]?.lv!=r.lv)payout('Stage '+r.lv+' cleared!');else{wallet();mark();toast('Reward added to your bag')}}
function payout(title){const o=ECO.pot;if(!o.p)return;ECO.pot={p:0,g:0,t:0,got:[]};reward(title,o)}
function reward(title,o){ECO.p+=o.p;ECO.g+=o.g;ECO.t+=o.t;wallet();mark();
 $('rwT').textContent=title;$('rwB').innerHTML=`<p>₱ ${o.p.toLocaleString()}</p>`+(o.g?`<p>${o.g} gold</p>`:'')+(o.t?`<p>${o.t} ticket${o.t>1?'s':''}</p>`:'')+(o.got.length?`<small>Defeated: ${o.got.join(', ')}</small>`:'');
 $('reward').classList.remove('hide');$('rwOk').focus()}
function pickLocked(e){if(!e)return false;if(e.locked){toast('Not unlocked yet. Beat them in Story.');return true}
 if(e.hero&&!styleOpen(e.style)){toast('You do not own that fighting style');return true}return false}
// two taps to buy
let want='';
function buy(id,cost,coin,label,done){if(ECO[coin]<cost){toast('Not enough '+(coin=='p'?'pesos':'gold'));return}
 if(want!=id){want=id;toast('Tap again to buy '+label+' for '+(coin=='p'?'₱':'')+cost.toLocaleString()+(coin=='g'?' gold':''));return}
 want='';ECO[coin]-=cost;done();wallet();mark()}
function mark(){[...$('slots').children].forEach((b,i)=>{const lock=!slotOpen(i);b.classList.toggle('paid',lock);if(lock){const s=b.querySelector('small');if(s)s.textContent='₱50,000'}});
 for(const b of $('styles').children){const s=stageOf(b.dataset.s),lock=!styleOpen(b.dataset.s);b.classList.toggle('paid',lock);b.dataset.tag=lock&&s.price?s.price+' gold':''}}
{const r=renderHall;renderHall=function(){r();mark()}}
$('slots').addEventListener('click',e=>{const b=e.target.closest('.slot');if(!b)return;const i=[...$('slots').children].indexOf(b);if(slotOpen(i))return;
 e.stopPropagation();buy('slot'+i,SLOT_PRICE,'p','slot '+(i+1),()=>{ECO.slots[i]=1;renderHall()})},true);
$('styles').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||styleOpen(b.dataset.s))return;e.stopPropagation();const s=stageOf(b.dataset.s);
 if(!ECO.beat[s.key])toast('Beat '+s.n+' in Story first');else buy(s.key,s.price,'g',s.n,()=>ECO.own[s.key]=1)},true);
// late stages hit harder (stage 6: +12%, Freedom: +25%)
let lastHp=0;(function hard(){requestAnimationFrame(hard);if(!CAMP.on||mode!='play'||!storyDmg()){lastHp=0;return}
 if(P1.hp<lastHp)P1.hp=Math.max(0,P1.hp-(lastHp-P1.hp)*storyDmg());lastHp=P1.hp})();
$('mbox').querySelector('header').insertAdjacentHTML('afterend','<div id="wallet"></div>');wallet();mark();
document.body.insertAdjacentHTML('beforeend','<div id="reward" class="hide" role="dialog" aria-modal="true"><div><h2 id="rwT"></h2><div id="rwB"></div><button id="rwOk" class="pri">Claim</button></div></div>');
$('rwOk').onclick=()=>$('reward').classList.add('hide');
addEventListener('keydown',e=>{if($('reward').classList.contains('hide'))return;e.stopImmediatePropagation();if(e.key=='Escape')$('rwOk').click()},true);
// leaving the story run (giving up) pays out the bag; a locked style falls back to Brawler
setInterval(()=>{if(mode=='title'||mode=='select'||mode=='edit')payout('Story run ended');if((mode=='title'||mode=='edit')&&!styleOpen(myStyle))setStyle('brawler')},500);