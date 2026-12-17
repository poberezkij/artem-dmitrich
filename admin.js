const dates=['23.06','04.07','12.07','18.08','25.09']
;['Helper','Helper','Administrator','Administrator · Dep. EMS'].forEach((role,i)=>document.querySelector('#admin').insertAdjacentHTML('beforeend','<article><div><strong>'+role+'</strong><p>'+Math.min(i+1,3)+'-й уровень · Artem Dmitrich</p></div><time>'+dates[i]+'.2022 — '+dates[i+1]+'.2022</time></article>'))
const stages = document.querySelectorAll('#admin article').length
document.querySelector('#stages').textContent = stages
document.querySelector('#stageNoun').textContent = plural(stages,'этап','этапа','этапов')
