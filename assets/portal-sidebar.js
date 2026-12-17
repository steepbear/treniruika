/* Sidebar for full-page trainer shell. Existing trainer owns the attempt state. */
(()=>{
'use strict';
const base=document.body.dataset.portalBase;
const grade=Number(document.body.dataset.portalGrade),subject=document.body.dataset.portalSubject;
const c=window.TRAINER_CATALOG,by=id=>document.getElementById(id);
let leaving=false;
function active(){return subject!=='math'&&!!document.querySelector('#app .tk-work-card,#app .question-card')}
function allowed(){return !active()||confirm('Покинуть работу? Текущие ответы будут сброшены.')}
function go(g,s,event){
 if(!allowed())return;
 leaving=true;
 const u=new URL(base+'index.html',location.href);u.searchParams.set('grade',g);u.searchParams.set('subject',s);u.hash='catalog';
 if(event&&window.TrainerAnalytics)window.TrainerAnalytics.navigate(event,u.href);else location.assign(u.href);
}
function button(text){const b=document.createElement('button');b.type='button';b.textContent=text;return b}
by('grades').replaceChildren(...c.grades.map(g=>{const b=button(g+' класс');b.setAttribute('aria-pressed',String(g===grade));window.TrainerUpdates?.mark(b,()=>c.modules.some(m=>m.grade===g&&window.TrainerUpdates.has(m.url)));b.onclick=()=>go(g,subject,'grade_select');return b}));
const subjects=c.subjects.filter(s=>c.modules.some(m=>m.grade===grade&&m.subject===s.id));
by('subjects').replaceChildren(...subjects.map(s=>{const b=button('');const icon=document.createElement('span');icon.textContent=s.icon;b.append(icon,document.createTextNode(s.name));b.setAttribute('aria-pressed',String(s.id===subject));window.TrainerUpdates?.mark(b,()=>c.modules.some(m=>m.grade===grade&&m.subject===s.id&&window.TrainerUpdates.has(m.url)));b.onclick=()=>go(grade,s.id,'subject_select');return b}));
document.querySelector('.portal-back').addEventListener('click',e=>{e.preventDefault();go(grade,subject)});
const variantHome=document.querySelector('.tk-variant-main #worldHome');
if(variantHome){variantHome.removeAttribute('onclick');variantHome.addEventListener('click',()=>{if(!allowed())return;leaving=true;location.assign('index.html')})}
document.querySelector('body>header .brand').addEventListener('click',e=>{e.preventDefault();go(grade,subject)});
window.addEventListener('beforeunload',e=>{if(!leaving&&active()){e.preventDefault();e.returnValue=''}});
window.addEventListener('pageshow',()=>{leaving=false});
})();