// Scenario content is part of the offline catalog. No customer data or model calls.
function storyPanel(index=0){
 const entries=DB.stories, i=entries[index]?index:0
 const [ids,tag,title,description,outcome,...steps]=entries[i]
 return '<div class="story-tabs">'+entries.map((v,n)=>'<a href="#story/'+n+'" '+(n===i?'aria-current="true"':'')+'>'+esc(v[1])+'</a>').join('')+
 '</div><div class="story-example" aria-live="polite"><div><h3>'+esc(title)+'</h3><p>'+esc(description)+'</p><div class="outcome">'+icon('CheckCheck',18)+'<span>'+esc(outcome)+'</span></div></div>'+
 '<ol>'+ids.map((id,n)=>'<li><a href="#g/'+id+'/s'+i+'"><strong>0'+(n+1)+'</strong><span>'+esc(steps[n])+'</span><small>'+esc(G[id].module)+'</small></a></li>').join('')+'</ol></div>'
}
function showStories(index){
 const position=$('.hero')
 if(!position)return
 const chosen=Number.isInteger(index)?index:[0,0,2,3,4][state.role]
 position.insertAdjacentHTML('afterend','<section id="stories"><div class="title"><h2>'+tr('业务场景')+'</h2></div><div class="panel stories">'+storyPanel(chosen)+'</div></section>')
}
function practice(d,video){
 const [situation,advice,proof,next]=d.practice
 return '<section class="practice"><small>'+tr('实战示例')+'</small>'+(situation?'<h3>'+esc(situation)+'</h3>':'')+'<p>'+esc(advice)+'</p>'+
 (proof?'<div class="outcome">'+icon('CheckCheck',18)+'<span><b>'+tr('如何判断做对了')+'</b>　'+esc(proof)+'</span></div>':'')+
 '</section><div class="quicksteps">'+(d.id==='S-03'?'<button data-goto="decide">'+tr('跟进怎么选')+'</button>':'')+'<button data-goto="'+(d.id==='S-03'&&d.toc.length>1?'h2':'h1')+'">'+tr('看操作步骤')+'</button>'+
 (video?'<button data-goto="guide-movie">'+icon('CirclePlay',17)+' '+tr('看全页示意')+'</button>':'')+'</div>'
}
function followup(){
 const headings={action:'按客户反馈选操作',stage:'读懂当前阶段',intent:'判断购买意向'}
 return '<section id="decide"><h2>'+tr('跟进怎么选')+'</h2><small>'+tr('以下为判断建议。「下一步操作」按待外呼样本核对，其他阶段请以实际菜单为准。')+'</small><div class="decision-tabs">'+
 Object.keys(headings).map((key,i)=>'<button type="button" data-group="'+key+'" aria-pressed="'+!i+'">'+tr(headings[key])+'</button>').join('')+'</div>'+
 Object.entries(headings).map(([key,heading],i)=>'<div class="decision-set" data-set="'+key+'" '+(i?'hidden':'')+'><h3>'+tr(heading)+'</h3>'+
 DB.decisions[key].map(([q,a],j)=>'<details '+(j?'':'open')+'><summary>'+esc(q)+'</summary><p>'+esc(a)+'</p></details>').join('')+'</div>').join('')+'</section>'
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-group]')
 if(!b)return
 document.querySelectorAll('[data-group]').forEach(btn=>btn.setAttribute('aria-pressed',btn===b))
 document.querySelectorAll('[data-set]').forEach(set=>set.hidden=set.dataset.set!==b.dataset.group)
})

function caseLink(d,q){
 if(d.id!=='S-03'||!q||norm(q).length<2)return ''
 const n=norm(q)
 const hits=[]
 for(const [key,pairs] of Object.entries(DB.decisions)){
  pairs.forEach(([label,tip],index)=>{
   const title=norm(label),body=norm(tip),reason=norm(tip.split(/[。.？]/)[0])
   const score=title===n?8:key==='action'&&reason.split('→').at(-1)===n?7:title.includes(n)?6:reason.includes(n)?5:body.includes(n)?3:0
   if(score)hits.push({score,link:'/'+key+'-'+index})
  })
 }
 const best=hits.sort((a,b)=>b.score-a.score)[0]
 if(best?.score>=7)return best.link
 const suggestion=suggested(q)
 if(suggestion?.[2])return '/'+suggestion[2]
 return best?.link||''
}
function decisionFocus(){
 const match=location.hash.match(/^#g\/S-03\/(action|stage|intent)-(\d+)$/)
 if(!match)return
 const group=$('[data-set="'+match[1]+'"]'),detail=group?.querySelectorAll('details')[+match[2]]
 if(!detail)return
 $('[data-group="'+match[1]+'"]').click()
 group.querySelectorAll('details').forEach(other=>other.open=other===detail)
 detail.scrollIntoView({block:'center'})
}
function casePath(d){
 const match=location.hash.match(/^#g\/[A-Z]-\d{2}\/s([0-4])$/)
 if(!match)return
 const i=Number(match[1]),[ids,tag,title,,, ...steps]=DB.stories[i],n=ids.indexOf(d.id)
 if(n<0)return
 const back='<a href="#story/'+i+'">← '+esc(tag)+'</a>'
 const links=ids.map((id,j)=>'<a '+(j===n?'aria-current="step" ':'')+'href="#g/'+id+'/s'+i+'">'+(j+1)+'　'+esc(steps[j])+'</a>').join('')
 $('.crumb').innerHTML=back+'　/　'+esc(title)
 $('.crumb').insertAdjacentHTML('afterend','<div class="storyline">'+links+'</div>')
 $('.next-guide').innerHTML=back+'<div class="storyline">'+links+'</div>'
}
