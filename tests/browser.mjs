import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
const base='http://127.0.0.1:8765/';
const errors=[];
try{
 for(const width of [1440,390]){
  for(const [subject,count,total] of [['russian',5,18],['math',4,15],['world',3,20],['reading',2,20]]){
   for(let v=0;v<count;v++){
    const ctx=await browser.newContext({viewport:{width,height:900}});
    await ctx.addInitScript(()=>{window.__goals=[];window.ym=(id,method,name,params,cb)=>{if(method==='reachGoal'){window.__goals.push({name,params});if(cb)cb()}};});
    await ctx.route('https://mc.yandex.ru/**',route=>route.abort());
    const page=await ctx.newPage();page.setDefaultTimeout(8000);
    const prefix=width+' '+subject+' '+(v+1);
    let accept=false;page.on('dialog',d=>accept?d.accept():d.dismiss());
    page.on('pageerror',e=>errors.push(prefix+' JS '+e.message));
    try{
     await page.goto(base+'index.html');
     await page.locator('#subjects button').filter({hasText:subject==='reading'?'Лидер чтения':subject==='math'?'Математика':subject==='world'?'Окружающий мир':'Русский язык'}).click();
     await page.locator('.trainer-button').click();
     await page.waitForURL('**/trainers/2/'+subject+'/'+(subject==='reading'?'1':'4')+'/index.html');
     const special=subject==='world'&&v===2;
     if(special){await page.locator('.tk-menu-card').nth(2).locator('button').click();await page.getByRole('button',{name:/Начать всю работу/}).click();}
     else await page.locator(subject==='math'?'[data-start="'+v+'"]':'[data-tk-start="'+v+'"]').click();
     const nav=page.locator(special?'.dots button':'.tk-work-numbers button');
     assert(await nav.count()>=total,prefix+' navigation');
     await nav.nth(2).click();
     if(subject==='math')assert(await page.locator('.math-hint').isVisible());
     await nav.first().click();
     assert.equal(await page.locator('[data-review-correct]').count(),0);
     const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
     if(overflow)errors.push(prefix+' horizontal overflow');
     const finish=page.locator(special?'.finish-row button':'.tk-work-finish button');
     await finish.click();
     assert.equal(await page.locator('[data-review-correct]').count(),0,prefix+' cancel');
     accept=true;await finish.click();
     const rows=page.locator('[data-review-correct]');
     const expected=special?52:total;
     assert.equal(await rows.count(),expected);
     assert.equal(await page.locator('[data-review-correct="false"]').count(),expected);
     await page.getByRole('button',{name:/Только ошибки/}).click();
     assert.equal(await page.locator('[data-review-correct]:visible').count(),expected);
     await page.getByRole('button',{name:/Все задания/}).click();
     await page.getByRole('button',{name:/Пройти (вариант )?ещё раз/}).first().click();
     assert.equal(await page.locator('[data-review-correct]').count(),0);
     const goals=await page.evaluate(()=>window.__goals);
     for(const name of ['training_start','training_finish','training_retry'])assert(goals.some(x=>x.name===name),prefix+' '+name);
     assert.equal(goals.filter(x=>x.name==='training_finish').length,1);
     for(const g of goals)assert(g.params===undefined || (g.params!==null && typeof g.params==='object' && Object.keys(g.params).length===0),prefix+' unexpected goal payload');
     console.log('PASS',prefix,'navigation, cancel, empty result, filter, retry, mocked goals');
    }catch(e){errors.push(prefix+' '+e.message)}finally{await ctx.close()}
   }
  }
 }
}finally{await browser.close()}
if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}
