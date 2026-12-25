// LP is a topic within the existing guide catalog. Hash links work offline too.
const lpURL=goal=>goal==='pay'?'#lp/pay':'#lp'
const lpGoalName=goal=>tr(goal==='pay'?'支付落地页':'获客落地页')
const lpArticle=(id,goal,play=false)=>'#g/'+id+'/lp-'+goal+(play?'/video':'')
const lpStepIDs=goal=>DB.landing[goal].steps.flatMap(s=>s.slice(1))
const lpTerms=/^(lp|landingpage|landingpages|落地页|落地页专题|랜딩페이지|หน้าแลนดิ้ง|trangdich)$/
function lpPromotion(){
 return '<a class="lp-promo" href="#lp"><span class="sym">'+icon('Layers',22)+'</span><span><b>'+tr('落地页实战指南')+'</b><small>'+tr('从一条广告到一笔订单，按活动目标选择配置步骤和验收方法。')+'</small></span><b aria-hidden="true">→</b></a>'
}
function lpIllustration(pay){
 return '<div class="lp-art" aria-hidden="true"><div class="lp-desktop"><div class="lp-window"><i></i><i></i><i></i></div><div class="lp-composition"><div class="lp-mountains"><span></span></div><b>'+tr('周末体验课')+'</b><i></i><i></i><div class="lp-cta">'+tr(pay?'查看商品与价格':'课程排期咨询')+'</div></div></div>'+
 '<div class="lp-mobile"><div class="lp-mountains"><span></span></div><b>'+tr('周末体验课')+'</b>'+(pay?'<strong>80 <s>100</s></strong>':'<i></i>')+'<div class="lp-cta">'+tr(pay?'选购体验包':'登记体验意向')+'</div></div><div class="lp-float">'+icon(pay?'ReceiptText':'UserRoundPlus',27)+'</div></div>'
}
function lpStepCards(goal){
 return DB.landing[goal].steps.map(([key,id,...helpers],n)=>{
  const d=G[id]
  return '<section class="lp-step panel"><div class="lp-num">0'+(n+1)+'</div><div><h3><a href="'+lpArticle(id,goal)+'">'+tr(key)+' <span aria-hidden="true">→</span></a></h3><p>'+esc(d.summary)+'</p>'+
  '<div class="lp-links">'+[id,...helpers].map(k=>'<a href="'+lpArticle(k,goal)+'">'+icon(DB.movies[k]?'CirclePlay':'BookOpen',16)+esc(G[k].title)+'</a>').join('')+'</div></div></section>'
 }).join('')
}
const lpChecks=goal=>DB.landing[goal].check.map((_,i)=>!!state.launch?.[goal]?.[i])
function lpChecklist(goal){
 const checked=lpChecks(goal)
 return '<div class="lp-check panel" id="lp-check"><div class="lp-row"><h2>'+tr('投放前检查')+'</h2><b aria-live="polite" id="lp-count"></b></div><progress aria-label="'+tr('投放前检查')+'" id="lp-progress" max="'+checked.length+'" value="0"></progress>'+
 DB.landing[goal].check.map((key,i)=>'<label><input type="checkbox" data-check="'+i+'" '+(checked[i]?'checked':'')+'><span>'+tr(key)+'</span></label>').join('')+
 '<small>'+tr('清单按目标保存在本机，仅供人工核对。')+'</small><button class="link" id="lp-clear">'+tr('重新检查')+'</button></div>'
}
function bindChecklist(goal){
 const inputs=Array.from(document.querySelectorAll('[data-check]')),reset=$('#lp-clear')
 let restore=null
 function update(commit){
  const values=inputs.map(b=>b.checked)
  const count=values.filter(Boolean).length
  $('#lp-count').textContent=count+' / '+values.length
  $('#lp-progress').value=count
  reset.disabled=!count&&!restore
  reset.textContent=tr(restore?'撤销重置':'重新检查')
  if(commit){state.launch={...state.launch,[goal]:values};save()}
 }
 for(const b of inputs)b.onchange=()=>{restore=null;update(true)}
 reset.onclick=()=>{
  if(restore){inputs.forEach((b,i)=>b.checked=restore[i]);restore=null}
  else{restore=inputs.map(b=>b.checked);inputs.forEach(b=>b.checked=false)}
  update(true)
 }
 update(false)
}
function landingPage(q){
 const pay=q==='pay',goal=pay?'pay':'lead'
 const config=DB.landing[goal]
 main.innerHTML='<div class="lp-topic '+(pay?'lp-pay':'lp-lead')+'">'+
 '<section class="lp-hero"><div class="lp-copy"><div class="lp-kicker">'+icon('Layers',18)+' LANDING PAGE</div><h1>'+tr('落地页实战指南')+'</h1><p>'+tr('从一条广告到一笔订单，按活动目标选择配置步骤和验收方法。')+'</p>'+
 '<div class="lp-goals">'+['lead','pay'].map((k,i)=>'<a '+(k===goal?'aria-current="page" ':'')+'href="'+lpURL(k)+'">'+icon(i?'ReceiptText':'UserRoundPlus',19)+tr(i?'我想直接收款':'我想获取线索')+'</a>').join('')+'</div></div>'+lpIllustration(pay)+'</section>'+
 '<section class="lp-example panel"><div><small>'+tr('实战示例')+' · '+lpGoalName(goal)+'</small><h2>'+tr(pay?'让家长按广告里的价格买到对应课包':'先让家长了解排期，再由销售联系')+'</h2>'+
 '<p>'+tr(pay?'支付页展示渠道关联的全部 SKU。逐项核对商品与优惠，登录后再看一次实际报价。':'用获客页收集意向或引导下载。先约定谁接手，再决定哪些信息值得让用户填写。')+'</p>'+
 '<div class="outcome">'+icon('ChartNoAxesCombined',19)+tr(pay?'看实付金额、结清用户和失败原因':'看新增注册、接通和确认预约的人数')+'</div></div>'+
 '<div class="lp-actions"><a class="primary" href="'+lpArticle('L-01',goal)+'">'+tr('开始配置')+' →</a><button data-goto="lp-check">'+tr('投放前检查')+'</button><button data-goto="lp-movies">'+icon('CirclePlay',17)+' '+tr('落地页演示')+'</button></div></section>'+
 '<div class="title"><h2>'+tr('操作路线')+'</h2><button class="link" data-share="1">'+icon('Link',16)+' '+tr('复制链接')+'</button></div>'+
 '<div class="lp-columns"><div class="lp-timeline">'+lpStepCards(goal)+'</div><div>'+lpChecklist(goal)+
 '<div class="lp-related"><div class="title"><h2>'+tr('问题排查')+'</h2></div><div class="panel">'+config.issues.map(n=>problemLink(issues[n]).replace('#case/'+n+'"','#case/'+n+'?lp='+goal+'"')).join('')+'</div></div></div></div>'+
 '<div class="title" id="lp-movies"><h2>'+tr('落地页演示')+'</h2><a href="#demo">'+tr('全部演示')+'</a></div><div class="lp-films">'+
 DB.landing.films.map(k=>'<a class="panel moviecard" href="'+lpArticle(k,goal,true)+'"><div class="film"><img decoding="async" loading="lazy" src="'+DB.posters[k]+'" alt=""><span>'+icon('Play',22)+'</span></div><div class="filmtext"><small>'+DB.seconds[k]*DB.demos[k].length+' '+tr('秒 · 全页示意')+'</small><b>'+esc(G[k].title)+'</b></div></a>').join('')+'</div></div>'
 bindChecklist(goal)
}
function lpGuidePath(d){
 const path=location.hash.match(/^#g\/[A-Z]-\d{2}\/lp-(pay|lead)(?:\/video)?$/)
 if(!path){
   if(/^L-/.test(d.id)||DB.landing.films.includes(d.id))$('.crumb').insertAdjacentHTML('beforeend','　/　<a href="#lp">'+tr('落地页专题')+'</a>')
   return
 }
 const goal=path[1],steps=DB.landing[goal].steps
 const index=steps.findIndex(s=>s.slice(1).includes(d.id))
 if(index<0)return
 const back='<a href="'+lpURL(goal)+'">← '+lpGoalName(goal)+'</a>'
 $('.crumb').innerHTML=back+'　/　'+(index+1)+' / '+steps.length+'　'+tr(steps[index][0])
 const links=steps[index].slice(1).filter(id=>id!==d.id)
 const more=links.length?'<div class="lp-links">'+links.map(id=>'<a href="'+lpArticle(id,goal)+'">'+icon(DB.movies[id]?'CirclePlay':'BookOpen',16)+esc(G[id].title)+'</a>').join('')+'</div>':''
 document.querySelectorAll('article a[href^="#g/"]').forEach(a=>{
   const id=a.hash.split('/')[1]
   if(lpStepIDs(goal).includes(id))a.href=lpArticle(id,goal)
 })
 const next=steps[index+1]
 $('.next-guide').innerHTML=more+'<div class="lp-row">'+back+(next?'<a href="'+lpArticle(next[1],goal)+'">'+tr(next[0])+' →</a>':'<a href="'+lpURL(goal)+'">'+tr('返回专题')+' →</a>')+'</div>'
 $('.crumb').insertAdjacentHTML('afterend','<div class="storyline">'+steps.map(([key,id],i)=>'<a '+(i===index?'aria-current="step" ':'')+'href="'+lpArticle(id,goal)+'">'+(i+1)+'　'+tr(key)+'</a>').join('')+'</div>')
}
function lpVideoFocus(){
 if(/^#g\/[A-Z]-\d{2}\/lp-(pay|lead)\/video$/.test(location.hash))$('#guide-movie')?.scrollIntoView({block:'start'})
}
