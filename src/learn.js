const releaseLink=(id,idx)=>idx===0?'#feedback':id==='G-00'?'#journey/0':id==='L-01'?'#lp':'#g/'+id

function trailCard(p){
 const ids=p[3].split(' '),done=ids.filter(id=>state.done.includes(id)).length
 return '<a class="panel path" href="#path/'+DB.paths.indexOf(p)+'"><div class="spread"><span class="sym">'+icon(p[4],23)+'</span><small>'+p[0]+'</small></div><h3>'+p[1]+'</h3><p>'+p[2]+'</p><progress max="'+ids.length+'" value="'+done+'"></progress><div class="spread"><small>'+tr('完成')+' '+done+' / '+ids.length+'</small><b>'+(done===ids.length?tr('回顾课程'):done?tr('继续学习'):tr('开始学习'))+'</b></div></a>'
}
function pathList(){return DB.paths.filter(p=>!state.role||roles[state.role]===p[0])}
function learn(){
 main.innerHTML='<div class="slim"><h1>'+tr('学习中心')+'</h1><p class="desc">'+tr('按任务逐篇练习，在指南末尾标记完成。进度保留在此浏览器。')+'</p><div class="title"><h2>'+roles[state.role]+tr('的学习路径')+'</h2><a href="#my">'+tr('我的收藏与记录')+'</a></div><div class="course">'+pathList().map(trailCard).join('')+'</div></div>'
}
function pathPage(i){
 let p=DB.paths[i];if(!p)return learn()
 const ids=p[3].split(' '),next=ids.find(id=>!state.done.includes(id))
 main.innerHTML='<div class="slim"><div class="crumb"><a href="#learn">'+tr('学习中心')+'</a> / '+p[0]+'</div><h1>'+p[1]+'</h1><p class="desc">'+p[2]+'</p><div class="panel">'+ids.map((id,j)=>'<a class="row" href="#g/'+id+'/'+i+'"><span class="sym">'+(state.done.includes(id)?icon('Check'):j+1)+'</span><div><b>'+G[id].title+'</b><small>'+G[id].summary+'</small></div><em>'+(state.done.includes(id)?tr('已完成'):id===next?tr('下一篇'):tr('待学习'))+'</em></a>').join('')+'</div><div class="choices">'+(next?'<a class="primary" href="#g/'+next+'/'+i+'">'+tr('学习下一篇')+'</a>':'<b>'+tr('已完成本路径')+'</b>')+'<a class="secondary" href="#learn">'+tr('全部学习路径')+'</a></div></div>'
}
function logPage(){
 main.innerHTML='<div class="slim"><h1>'+tr('更新记录')+'</h1><p class="desc">'+tr('区分产品发布、验收进度和本帮助中心的更新。页面操作以测试站核对结果为准。')+'</p><div class="panel">'+DB.releases.map(([date,status,title,body,id],idx)=>'<a class="row logrow" href="'+releaseLink(id,idx)+'"><div><small>'+date+'　<strong>'+status+'</strong></small><b>'+title+'</b><p>'+body+'</p></div></a>').join('')+'</div><div class="title"><h2>'+tr('已确认的规则')+'</h2></div><div class="panel">'+['A-02','S-07'].map(id=>'<a href="#g/'+id+'" class="row"><div><b>'+G[id].title+'</b><p>'+DB.notes[id][1]+'</p></div></a>').join('')+'</div></div>'
}
function feedbackRecord(key){
 const result=state.feedback[key],guide=Object.hasOwn(G,key)?G[key]:null
 const i=/^case-\d+$/.test(key)?Number(key.slice(5)):-1
 const title=guide?.title||issues[i]?.[1]||tr('其他问题')
 const kind=guide?(result==='步骤不符'?'steps':result==='信息不全'?'missing':'ask'):issues[i]?(result==='已解决'?'solved':'stuck'):'ask'
 const button=result==='有帮助'?'':'<button class="fb-link" data-feedback="'+kind+'" '+(guide?'data-guide="'+guide.id+'"':issues[i]?'data-issue="'+i+'"':'')+'>'+tr(kind==='solved'?'分享解决方法':'反馈问题')+'</button>'
 return '<div class="fb-record"><span>'+esc(title)+'</span><small>'+esc(tr(result))+'</small>'+button+'</div>'
}
function mine(){
 const keys=Object.keys(state.feedback)
 main.innerHTML='<div class="slim"><h1>'+tr('我的记录')+'</h1><p class="desc">'+tr('只保存在当前浏览器。反馈不会自动发送，导出前请确认内容。')+'</p><div class="chips">'+[['saved',tr('收藏')],['recent',tr('最近阅读')],['done',tr('已学完')]].map(([k,t])=>'<button data-show="'+k+'">'+t+' · '+state[k].length+'</button>').join('')+'</div><div class="panel mylist"></div><div class="title"><h2>'+tr('本机反馈')+'</h2><button class="link" data-export="1">'+tr('导出反馈')+'</button></div><div class="panel pad"><p>'+tr('未命中搜索')+' '+(state.noResult||0)+' '+tr('次 · 反馈与排查记录')+' '+keys.length+' '+tr('条')+'</p><small>'+tr('只记录未命中次数，不保存搜索原文或反馈提纲。')+'</small>'+'<small>'+tr('以下仅为本机记录，不代表已提交。')+'</small>'+keys.map(feedbackRecord).join('')+'</div></div>';showMine('saved')
}
function showMine(k){
 document.querySelectorAll('[data-show]').forEach(b=>b.classList.toggle('chosen',b.dataset.show===k))
 $('.mylist').innerHTML=state[k].filter(i=>G[i]).map(i=>row(G[i])).join('')||'<div class="empty">'+tr('还没有记录。')+'<a class="link" href="#list">'+tr('浏览操作指南')+'</a></div>'
}
function enrich(d){
 let i=location.hash.split('/')[2],path=DB.paths[i],id=d.id
 if(!Array.isArray(path)||!path[3].split(' ').includes(id))path=null
 state.recent=[id,...state.recent.filter(k=>k!==id)].slice(0,12);save()
 const art=$('article'),related=issues.filter(x=>x[3]===id),same=all.filter(x=>x.id!==id&&x.module===d.module&&fit(x))
 const pathIds=path?path[3].split(' '):[],next=pathIds.slice(pathIds.indexOf(id)+1).find(k=>!state.done.includes(k))
 const done=state.done.includes(id),saved=state.saved.includes(id)
 if(path)$('.crumb').innerHTML='<a href="#learn">'+tr('学习中心')+'</a> / <a href="#path/'+i+'">'+path[1]+'</a> / '+(pathIds.indexOf(id)+1)+' '+tr('课')
 $('.crumb').insertAdjacentHTML('afterend','<div class="articletools">'+feedbackButton()+'<button data-book="'+id+'">'+icon(saved?'BookMarked':'Bookmark',17)+' '+(saved?tr('已收藏'):tr('收藏'))+'</button><button data-share="1">'+icon('Link',17)+' '+tr('复制链接')+'</button><button data-print="1">'+icon('Printer',17)+' '+tr('打印')+'</button></div>')
 if(!fit(d))$('.lead').insertAdjacentHTML('beforebegin','<small>'+tr('这篇内容面向其他角色。请按实际 CRM 授权操作。')+'</small>')
 if(d.toc.length>1)art.querySelector('#h1').insertAdjacentHTML('beforebegin','<div class="toc">'+d.toc.map((s,j)=>'<button data-goto="h'+(j+1)+'">'+s+'</button>').join('')+'</div>')
 art.insertAdjacentHTML('beforeend','<div class="after"><small>'+tr('核对日期')+'　'+d.updated+'　·　'+(id==='S-07'?tr('负责人确认'):id==='A-02'?tr('测试站入口及负责人确认'):tr('测试站页面与入口，未提交业务变更'))+'</small><div class="choices"><button data-done="'+id+'" class="'+(done?'secondary':'primary')+'">'+icon(done?'CheckCheck':'Check',17)+(done?tr('已学完 · 撤销'):tr('标记为已学完'))+'</button>'+(path?'<a class="secondary" href="'+(next?'#g/'+next+'/'+i:'#path/'+i)+'">'+(next?tr('下一课 ·')+' '+G[next].title:tr('查看学习进度'))+'</a>':'<a class="secondary" href="#learn">'+tr('查看学习路径')+'</a>')+'</div><div class="choices"><b>'+tr('这篇有帮助吗？')+'</b>'+['有帮助','步骤不符','信息不全'].map(t=>'<button class="feedback '+(state.feedback[id]===t?'chosen':'')+'" data-vote="'+t+'">'+tr(t)+'</button>').join('')+'</div></div>')
 $('.slim').insertAdjacentHTML('beforeend',(related.length?'<div class="title"><h2>'+tr('相关问题')+'</h2><a href="#help">'+tr('全部排查')+'</a></div><div class="panel">'+related.map(problemLink).join('')+'</div>':'')+(same.length?'<div class="title"><h2>'+tr('继续阅读')+'</h2></div><div class="panel">'+same.slice(0,3).map(row).join('')+'</div>':''))
}
function extras(){
 let a=pathList()[0]
 main.insertAdjacentHTML('beforeend','<div class="dual"><section><div class="title"><h2>'+tr('推荐学习')+'</h2><a href="#learn">'+tr('学习中心')+'</a></div>'+trailCard(a)+'</section><section><div class="title"><h2>'+tr('最近更新')+'</h2><a href="#log">'+tr('全部更新')+'</a></div><div class="panel">'+DB.releases.slice(0,3).map(([dt,s,t,b,id],idx)=>'<a class="row" href="'+releaseLink(id,idx)+'"><div><small>'+dt+'　'+s+'</small><b>'+t+'</b></div></a>').join('')+'</div></section></div>')
}
document.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b)return
 const d=b.dataset
 if(d.goto)document.getElementById(d.goto).scrollIntoView({block:'start'})
 if(d.share)copyText(location.href)
 if(d.print)window.print()
 if(d.show)showMine(d.show)
 if(d.export){
  const data={version:'3.6',misses:state.noResult||0,feedback:Object.entries(state.feedback).map(([k,v])=>({item:G[k]?.title||issues[Number(k.split('-')[1])]?.[1]||tr('其他问题'),result:tr(v)}))}
  let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download=tr('Dino-帮助反馈.json');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 if(d.vote){state.feedback[location.hash.split('/')[1]]=d.vote;save();document.querySelectorAll('[data-vote]').forEach(x=>x.classList.toggle('chosen',x===b));if(d.vote==='有帮助')toast(tr('已记在本机，可从「我的记录」导出'))
 else openFeedback(d.vote==='步骤不符'?'steps':'missing')}
 if(d.book||d.done){
 let key=d.book?'saved':'done',id=d.book||d.done,rem=state[key].includes(id)
 state[key]=rem?state[key].filter(x=>x!==id):[id,...state[key]];save()
 if(d.book)b.innerHTML=icon(rem?'Bookmark':'BookMarked',17)+' '+(rem?tr('收藏'):tr('已收藏'))
 else{b.className=rem?'primary':'secondary';b.innerHTML=icon(rem?'Check':'CheckCheck',17)+(rem?tr('标记为已学完'):tr('已学完 · 撤销'))}
 toast(d.book?(rem?tr('已取消收藏'):tr('已收藏到「我的记录」')):(rem?tr('已撤销学习标记'):tr('已保存学习进度')))
 }
})
