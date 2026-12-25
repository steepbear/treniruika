import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const read=p=>fs.readFileSync(p,'utf8');
const walk=p=>fs.readdirSync(p,{withFileTypes:true}).flatMap(e=>e.name.startsWith('.')?[]:e.isDirectory()?walk(path.join(p,e.name)):[path.join(p,e.name)]);
const files=walk('.'); let checked=0;
for(const p of files.filter(p=>/\.(js|html|css)$/.test(p))){
 const s=read(p);
 assert(!/data:image\/[^;]+;base64,/i.test(s),p+' embedded image');
 if(p.endsWith('.js'))new vm.Script(s,{filename:p});
 if(p.endsWith('.html'))for(const m of s.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/\bsrc=/.test(m[1]))new vm.Script(m[2],{filename:p});
 if(p.endsWith('.html'))for(const m of s.matchAll(/\b(?:src|href)=["']([^"'<>\x60]+)["']/g)){
  const u=m[1];if(/^(https?:|#|data:|mailto:|\/)|[$\{\}]/.test(u))continue;
  assert(fs.existsSync(path.resolve(path.dirname(p),decodeURIComponent(u.split(/[?#]/)[0]))),p+' missing '+u);
 }
 checked++;
}
const box={window:{},document:{querySelector:()=>({}),getElementById:()=>({})},localStorage:{getItem:()=>null},console};
function evalCode(s,expr){const c=vm.createContext({...box,window:{addEventListener(){}}});return vm.runInContext(s+'\n'+expr,c);}
const catalog=evalCode(read('catalog.js'),'window.TRAINER_CATALOG');
for(const [subject,variants] of [['russian',5],['math',4],['world',3]])assert.equal(catalog.modules.find(m=>m.url==='trainers/2/'+subject+'/4/index.html')?.variants,variants);
assert.equal(new Set(catalog.modules.map(m=>m.url)).size,catalog.modules.length);
for(const m of catalog.modules){assert(fs.existsSync(m.url));assert(catalog.grades.includes(m.grade));assert(catalog.subjects.some(s=>s.id===m.subject));}
const root='trainers/2/';
const core=read('assets/trainer-core.js')+'\n';
const dataFor=(subject,count)=>Array.from({length:count},(_,i)=>read(root+subject+'/4/questions/variant-'+(i+1)+'.js')).join('\n')+'\n';
const russian=core+dataFor('russian',5)+read(root+'russian/4/trainer.js').replace(/home\(\);\s*$/,'');
assert.deepEqual(Array.from(evalCode(core,"[TrainerCore.count([1,2,3],x=>x>1),TrainerCore.progress(3,4),TrainerCore.clampIndex(99,15),TrainerCore.nextLabel(15,15),TrainerCore.nextLabel(0,15)]")),[2,75,14,'Завершить работу','Дальше →']);
const rn=evalCode(russian,'DATA.map(v=>v.map(q=>[correct(q,q.ans),answered(q,q.ans),correct(q,initial(q))]))');
assert.equal(rn.length,5);for(const v of rn){assert.equal(v.length,18);for(const row of v)assert.deepEqual(Array.from(row),[true,true,false]);}
const math=core+dataFor('math',4)+read(root+'math/4/trainer.js').replace(/\$\('#menuButton'\)\.onclick=menu;\s*render\(\);\s*$/,'');
const mn=evalCode(math,`variants.map(v=>v.map(q=>{let a;switch(q.type){
case 'match':a=Object.fromEntries(q.left.map((l,i)=>[i,l.answer]));break;
case 'checkbox':a=q.options.flatMap((o,i)=>o.correct?[i]:[]);break;
case 'radio':a=q.options.findIndex(o=>o.correct);break;
case 'diagram':a=q.correct;break;
case 'equation':a={a:q.a,b:q.b,op:q.op,result:q.result,answer:q.result};break;
case 'numeric':a=q.answer;break;
case 'barEquation':a={op:'−',answer:q.answer};break;
case 'unknown':a={total:String(q.total),short:'?',difference:String(q.diff)};break;
case 'sentences':a=Object.fromEntries(q.rows.map((r,i)=>[i,r.answer]));break;
case 'table':a=Object.fromEntries(q.blanks.map(k=>[k,q.columns[Number(k[2])][Number(k[0])]]));break;
default:throw Error(q.type)}
return [correct(q,a),questionComplete(q,a),correct(q,undefined)]}))`);
assert.equal(mn.length,4);for(const v of mn){assert.equal(v.length,15);for(const row of v)assert.deepEqual(Array.from(row),[true,true,false]);}
const world=core+dataFor('world',2)+read(root+'world/4/trainer.js').replace(/document\.getElementById\('worldHome'\)\.onclick=[^\n]+home\(\);\s*$/,'');
const wn=evalCode(world,'BANK.map(v=>{questions=v;answers=v.map(q=>q.t==="p"?Object.fromEntries(q.rows):q.a);return v.map((q,i)=>{const good=correct(i)&&complete(i);answers[i]=q.t==="p"?{}:[];return [good,correct(i)]})})');
assert.equal(wn.length,2);for(const v of wn){assert.equal(v.length,20);for(const row of v)assert.deepEqual(Array.from(row),[true,false]);}
const vp=root+'world/4/variant-3.html';
const vscript=core+read(root+'world/4/questions/variant-3.js')+'\n'+read(root+'world/4/variant-3.js').replace(/home\(\);\s*$/,'');
const vn=evalCode(vscript,'Q.filter(q=>q.kind!=="learn").map(q=>[correct(q,q.ans),correct(q,undefined)])');
assert.equal(vn.length,52);for(const row of vn)assert.deepEqual(Array.from(row),[true,false]);
const imgs=evalCode(vscript,'Q.flatMap(q=>[q.img,...(q.images||[])].filter(Boolean))');for(const img of imgs)assert(fs.existsSync(path.join(path.dirname(vp),decodeURIComponent(img))),img);
new vm.Script(read('templates/trainer/trainer.js.tpl'));new vm.Script(read('templates/trainer/questions/variant-1.js.tpl'));
console.log('Static checks:',checked,'files; 12 variants; 242 answer-key / empty-answer checks (not independent source verification).');

const readingRoot='trainers/2/reading/1/';
assert.equal(catalog.modules.find(m=>m.url===readingRoot+'index.html')?.variants,2);
const reading=evalCode(read(readingRoot+'questions/bank.js')+'\n'+read(readingRoot+'questions/variants.js'),'window.READING_VARIANTS');
assert.equal(reading.length,2);
const rq=reading.flatMap(v=>v.questions);assert.equal(rq.length,40);assert.equal(new Set(rq.map(q=>q.id)).size,40);assert.equal(new Set(rq.map(q=>q.text)).size,40);
for(const v of reading){assert.equal(v.questions.length,20);for(const q of v.questions){assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4);assert.notEqual(q.answer,null);}}
console.log('Reading: 2 variants, 40 unique questions; valid answer indices (not independent source verification).');
