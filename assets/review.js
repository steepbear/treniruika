/* Shared post-completion review. Grading remains in the subject trainer. */
(function(){
  function mount(root){
    const host=root.querySelector('[data-review-controls]');
    if(!host)return;
    const cards=Array.from(root.querySelectorAll('[data-review-correct]'));
    const wrong=cards.filter(card=>card.dataset.reviewCorrect!=='true').length;
    host.replaceChildren();
    const bar=document.createElement('div');bar.className='tk-review-controls';
    const all=document.createElement('button'),errors=document.createElement('button');
    all.type=errors.type='button';all.textContent='Все задания ('+cards.length+')';errors.textContent='Только ошибки ('+wrong+')';
    bar.append(all,errors);host.append(bar);
    const empty=document.createElement('p');empty.className='tk-review-empty';empty.textContent='Ошибок нет!';empty.setAttribute('role','status');host.append(empty);
    function show(onlyErrors){
      all.setAttribute('aria-pressed',String(!onlyErrors));errors.setAttribute('aria-pressed',String(onlyErrors));
      cards.forEach(card=>{card.hidden=onlyErrors&&card.dataset.reviewCorrect==='true'});
      empty.hidden=!(onlyErrors&&wrong===0);
    }
    all.onclick=()=>show(false);errors.onclick=()=>show(true);show(false);
  }
  window.TrainerReview={mount};
})();
