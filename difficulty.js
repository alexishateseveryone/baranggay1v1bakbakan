// VS CPU difficulty picker
(function(){
// ---------- difficulty picker ----------
document.head.append(Object.assign(document.createElement('style'),{textContent:
'#dif{position:fixed;inset:0;z-index:8;display:flex;align-items:center;justify-content:center;background:#14080ae6;overflow:auto}#dif.hide{display:none}#dif>div{display:flex;flex-direction:column;gap:8px;width:min(340px,86vw);margin:auto;padding:12px 0;text-align:center;color:#fff;font:20px VT323,monospace}#dif h2{margin:0;font:28px Anton,Impact,sans-serif;color:#ffd400}#dif button{font:20px Anton,Impact,sans-serif;padding:8px;border:3px solid #000;cursor:pointer;background:#f4f4f4;color:#14100a}#dif button small{display:block;font:16px VT323,monospace}#dif button.on{background:#ffd400}#dif button[data-d=tarantado]{background:#d8202a;color:#fff}#dif button[data-d=tarantado].on{outline:4px solid #ffd400}'}));
const LIST_=[['easy','Easy','Pang warm up'],['medium','Medium','Blocks and punishes sometimes'],['hard','Hard','Reads you, uses the new combos'],['tarantado','Tarantado, di moko kaya','Final boss level']];
document.body.insertAdjacentHTML('beforeend','<div id="dif" class="hide" role="dialog" aria-modal="true" aria-label="Difficulty"><div><h2>Choose difficulty</h2>'+LIST_.map(([k,n,d])=>`<button data-d="${k}">${n}<small>${d}</small></button>`).join('')+'<button data-d="">Back</button></div></div>');
const box=$('dif'),close=()=>box.classList.add('hide');
$('goVs').onclick=()=>{for(const b of box.querySelectorAll('button'))b.classList.toggle('on',b.dataset.d==VSDIF);box.classList.remove('hide');box.querySelector('.on').focus()};
box.onclick=e=>{const b=e.target.closest('button');if(!b)return;close();if(!b.dataset.d)return;VSDIF=b.dataset.d;lsSet('gb-dif',VSDIF);PVP=0;CAMP.on=0;openSelect(0,0,0)};
addEventListener('keydown',e=>{if(box.classList.contains('hide'))return;e.stopImmediatePropagation();if(e.key=='Escape')close()},true);
})();