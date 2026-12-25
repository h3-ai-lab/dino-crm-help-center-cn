// Keep the example entirely local. URL steps preserve context on guide visits.
const sceneURL=i=>'#journey/'+i
function journeyPage(index){
 const i=Number.isInteger(index)&&DB.journey[index]?index:0
 const [ids,answer,name,question,a,b,why,method,effect]=DB.journey[i]
 const choice=location.hash.split('/')[2]
 const next=DB.journey[i+1]
 const outcomes=['0','1','show'].includes(choice)
 const answerText=answer?b:a
 function feedback(value){
  const headline=value==='show'?esc(answerText):+value===answer?tr('这一步选对了'):tr('建议先试另一个选项')+' · '+esc(answerText)
  return '<b>'+headline+'</b><p>'+esc(why)+'</p>'
 }
 const again='<a class="link" href="'+sceneURL(0)+'">'+tr('再走一遍')+'</a>'
 main.innerHTML='<div class="journey"><div class="crumb"><a href="#home">'+tr('首页')+'</a>　/　'+tr('业务体验')+'</div>'+
 '<div class="lp-row"><h1>'+tr('从一条线索到一笔成交')+'</h1><small>'+tr('周末体验课 · 虚构案例')+'</small></div>'+
 '<div class="journey-rail">'+DB.journey.map((item,j)=>'<a '+(i===j?'aria-current="step" ':'')+'href="'+sceneURL(j)+'"><b>'+(j+1)+'</b>'+esc(item[2])+'</a>').join('')+'</div>'+
 '<section class="panel journey-focus"><div><small>'+tr('第')+' '+(i+1)+' / '+DB.journey.length+' '+tr('步')+'　·　'+esc(name)+'</small><h2>'+esc(question)+'</h2>'+
 '<div class="journey-pick">'+[a,b].map((label,n)=>'<button type="button" aria-pressed="'+(choice===String(n))+'" data-pick="'+n+'"><b>'+(n?'B':'A')+'</b>'+esc(label)+'</button>').join('')+'</div>'+
 '<button class="link" data-pick="show">'+tr('先看建议')+'</button>'+
 '<div aria-live="polite" class="journey-answer">'+(outcomes?feedback(choice):'')+'</div></div>'+
 '<div class="journey-how"><h3>'+icon('Compass')+tr('在 CRM 里怎么做')+'</h3><p>'+esc(method)+'</p>'+
 '<h3>'+icon('CheckCheck')+tr('这样做的好处')+'</h3><p>'+esc(effect)+'</p>'+
 '<div class="journey-links">'+ids.map(id=>'<a href="#g/'+id+'/j'+i+'">'+icon(DB.movies[id]?'CirclePlay':'BookOpen',17)+'<span>'+esc(G[id].title)+'</span> →</a>').join('')+'</div></div></section>'+
 '<div class="lp-row journey-bottom">'+(i?'<a href="'+sceneURL(i-1)+'">← '+esc(DB.journey[i-1][2])+'</a>':'<a href="#lp">'+tr('落地页实战指南')+'</a>')+
 (next?'<a class="primary" href="'+sceneURL(i+1)+'">'+tr('下一幕')+' · '+esc(next[2])+' →</a>':again+'<a class="primary" href="#story/0">'+tr('试试另一个场景')+' →</a>')+'</div></div>'
 document.querySelectorAll('[data-pick]').forEach(btn=>btn.onclick=()=>{
   const value=btn.dataset.pick
   const dest=sceneURL(i)+'/'+value
   try{history.replaceState(null,'',dest)}catch{location.hash=dest;return}
   document.querySelectorAll('[data-pick][aria-pressed]').forEach(x=>x.setAttribute('aria-pressed',String(x===btn)))
   const result=$('.journey-answer')
   result.innerHTML=feedback(value)
   if(result.getBoundingClientRect().bottom>innerHeight)result.scrollIntoView({block:'center'})
 })
}
function journeyGuide(d){
 const part=location.hash.match(/^#g\/[A-Z]-\d{2}\/j([0-5])$/)
 if(!part)return
 const i=Number(part[1]),[ids,,name]=DB.journey[i]
 if(!ids.includes(d.id))return
 const back='<a href="'+sceneURL(i)+'/show">← '+tr('回到案例')+' · '+esc(name)+'</a>'
 const next=DB.journey[i+1]
 $('.crumb').innerHTML=back+'　/　'+esc(d.module)
 $('.next-guide').innerHTML='<div class="lp-row">'+back+(next?'<a href="'+sceneURL(i+1)+'">'+tr('下一幕')+' · '+esc(next[2])+' →</a>':'<a href="#story/0">'+tr('试试另一个场景')+' →</a>')+'</div>'
}
