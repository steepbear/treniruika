(()=>{
'use strict';
const updates=window.TRAINER_UPDATES||[], memory=new Set(), day=86400000;
const key=u=>'treniruika:new:'+u.module+':'+u.variant+':'+u.version;
function unseen(u){const t=Date.parse(u.publishedAt),age=Date.now()-t;if(!Number.isFinite(t)||age<0||age>=day)return false;try{return !memory.has(key(u))&&localStorage.getItem(key(u))!=='1'}catch(_){return !memory.has(key(u))}}
function matches(m,n){return updates.filter(u=>u.module===m&&(n==null||u.variant===n))}
function has(m,n){return matches(m,n).some(unseen)}
function seen(m,n){for(const u of matches(m,n)){if(!unseen(u))continue;memory.add(key(u));try{localStorage.setItem(key(u),'1')}catch(_){}}refresh()}
function draw(el){const old=Array.from(el.children).find(x=>x.classList.contains('tk-new-badge'));if(el._tkNewCheck()){if(!old){const b=document.createElement('span');b.className='tk-new-badge';b.textContent='NEW';el.append(b)}}else if(old)old.remove()}
function mark(el,check){if(!el)return;el._tkNewCheck=check;el.setAttribute('data-tk-new','');draw(el)}
function refresh(){document.querySelectorAll('[data-tk-new]').forEach(el=>{if(el._tkNewCheck)draw(el)})}
const path=location.pathname.match(/(?:^|\/)(trainers\/[^/]+\/[^/]+\/[^/]+\/)(?:index\.html|variant-\d+\.html)?$/), module=path?path[1]+'index.html':null;
function variantBadge(el,n){if(module&&el)mark(el.closest('.tk-menu-card,.variant-card')||el,()=>has(module,n))}
function open(n){if(module)seen(module,n)}
window.TrainerUpdates=Object.freeze({has,mark,variantBadge,open});
const direct=location.pathname.match(/\/variant-(\d+)\.html$/);if(direct)open(Number(direct[1]));
window.addEventListener('pageshow',refresh);window.addEventListener('storage',refresh);window.setInterval(refresh,1000);
})();