/* Shared pure mechanics; subject-specific answer validation stays local. */
(function(root){
function tkResult(score,total){const perfect=score===total;const pct=perfect?100:Math.min(99,Math.round(score/total*100));return `<div class="tk-result"><div class="tk-result-copy"><div class="tk-result-percent">${pct}%</div><div class="tk-result-stat">Всего заданий: ${total}<br>Правильных ответов: ${score}</div></div>${mascot(score,total)}</div>`;}
const mascot=(score,total)=>{const perfect=score===total;return `<img src="../../../../assets/mascots/${perfect?"10-cap-hurray":"11-cap-think"}.png" alt="${perfect?"Медвежонок радуется":"Медвежонок задумался"}">`;};
const count=(items,predicate)=>items.filter(predicate).length;
const progress=(done,total)=>total?done/total*100:0;
const clampIndex=(index,total)=>Math.max(0,Math.min(total-1,index));
const nextLabel=(done,total,atEnd=false)=>done===total||atEnd?'Завершить работу':'Дальше →';
const confirmFinish=()=>confirm('Завершить работу? Пропущенные и неполные задания будут считаться неверными.');
root.TrainerCore=Object.freeze({count,progress,clampIndex,nextLabel,confirmFinish,mascot,result:tkResult});
})(globalThis);
