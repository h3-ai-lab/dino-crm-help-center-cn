const groups=[...new Set(DB.issues.map(i=>i[0]))],groupIcons=['Headphones','UserRoundCheck','CalendarClock','Megaphone','ShieldCheck','ReceiptText'];
function problemLink(r){
 return '<a class="problem" href="#case/'+issues.indexOf(r)+'">'+icon('CircleHelp',19)+'<span>'+r[1]+'</span><small>'+r[0]+'</small></a>'
}
function support(q){
 const category=groups.includes(q)?q:''
 main.innerHTML='<div class="slim"><h1>问题排查</h1><p class="desc">从遇到的现象开始，按提示逐项检查。这里不会修改 CRM 数据。</p><div id="search" class="filter">'+icon('Search',22)+'<input placeholder="搜索现象，例如「打不了电话」" aria-label="搜索排查问题" id="filter"></div><div class="chips"><a href="#help" class="'+(!category?'chosen':'')+'">全部问题</a>'+groups.map((v,i)=>'<a href="#help/'+v+'" class="'+(category===v?'chosen':'')+'">'+icon(groupIcons[i],16)+' '+v+'</a>').join('')+'</div><div id="matches"></div><div class="fallback"><div><b>没有符合的情况？</b><small>生成一份脱敏反馈提纲，交给负责同事。</small></div><button class="secondary" data-report="other">整理问题</button></div></div>'
 function filter(){
 let t=$('#filter').value.trim(),arr=issues.filter(i=>!t?(!category||i[0]===category):problemScore(i,t)>0).sort((a,b)=>problemScore(b,t)-problemScore(a,t))
 $('#matches').innerHTML='<div class="title"><h2>'+(t?'匹配的问题':category||'常见问题')+'</h2><small>'+arr.length+' 个场景</small></div>'+(arr.length?'<div class="panel">'+arr.map(problemLink).join('')+'</div>':'<div class="empty">没有找到相关问题，可使用下方反馈提纲。</div>')
 }
 $('#filter').oninput=filter;filter()
}
function problemScore(r,t){
 const key=norm(t);if(!key)return 0;
 if(norm(r[1]+' '+r[2]).includes(key))return 200
 return score({title:r[1]+' '+r[2],summary:r[0],body:'',id:'?'},t)
}
function solve(i){
 const r=issues[i];if(!Array.isArray(r))return support('')
 const [cat,title,kw,g,question,yes,no,admin,owner]=r
 const [st,branch]=location.hash.split('/').slice(2)
 const k=['y','n','u'].includes(st)?st:''
 const pick={y:'是',n:'否',u:'不确定'}[k]
 const action=k==='y'?yes:k==='n'?no:'先核对以下两种情况，再选择符合的一项。'
 const url='#case/'+i
 const ended=branch==='done'
 main.innerHTML='<div class="slim solve"><div class="crumb"><a href="#help">问题排查</a> / <a href="#help/'+cat+'">'+cat+'</a></div><h1>'+title+'</h1><div class="trail">'+['确认现象','处理建议','核对结果'].map((s,j)=>'<span class="'+(j<=(ended?2:k?1:0)?'lit':'')+'">'+(j+1)+'　'+s+'</span>').join('')+'</div><div class="panel pad">'+
 (!k?'<h2>'+question+'</h2><div class="choices"><a class="primary" href="'+url+'/y">是</a><a class="secondary" href="'+url+'/n">否</a><a class="secondary" href="'+url+'/u">不确定</a></div>':
 ended?'<h2>'+icon('CircleCheck',25)+' 已解决</h2><p>本次结果已记录在当前浏览器。遇到相同情况，可以重新进行排查。</p><a class="link" href="#help">返回问题排查</a>':
 '<small>'+question+'　'+pick+'　<a class="link" href="'+url+'">重选</a></small><h2>'+action+'</h2>'+
 (k==='u'?'<p><b>是</b>　'+yes+'</p><p><b>否</b>　'+no+'</p>':'')+
 (state.role>=3?'<aside><b>管理员检查</b>　'+admin+'</aside>':'<p>仍有问题时，请联系'+owner+'。</p>')+
 (DB.notes[g]?.[0]==='待确认'?'<small>相关规则仍待核实，先查看实际记录。</small>':'')+
 '<div class="choices"><a href="'+url+'/'+k+'/done" class="primary" data-solved="'+i+'">已解决</a><button class="secondary" data-report="'+i+'" data-branch="'+k+'">仍未解决，整理反馈</button></div>')+
 '</div><div class="title"><h2>对应操作指南</h2></div><div class="panel">'+row(G[g])+'</div><div class="title"><h2>其他相关问题</h2></div><div class="panel">'+issues.filter(x=>x!==r&&x[0]===cat).slice(0,3).map(problemLink).join('')+'</div></div>'
 
}
function popup(title,body){
 dia.innerHTML='<div class="dialogtop"><h2>'+title+'</h2><button aria-label="关闭" data-close="1">'+icon('X')+'</button></div>'+body
 if(!dia.open)dia.showModal()
}
function report(i,k){
 const r=issues[i],line=String.fromCharCode(10),checks=r?(k==='y'?r[5]:k==='n'?r[6]:'需要协助核查「'+r[4]+'」'):'请补充重现步骤'
 const text=['【CRM 问题反馈】'+(r?r[1]:'其他问题'),'建议接收人　'+(r?r[8]:'对应模块负责人'),'角色　'+(state.role?roles[state.role]:'待补充'),'业务线、时间及时区　待补充','所在页面　'+(r?G[r[3]].module:'待补充'),r?r[4]+'　'+({y:'是',n:'否',u:'不确定'}[k]||'未核对'):'出现的现象　待补充','排查建议　'+checks,'已尝试的步骤与结果　待补充','错误提示（脱敏）　待补充'].join(line)
 popup('问题反馈提纲','<p>请勿填写完整手机号、验证码、链接或支付凭证。内容只供复制，不会自动发送。</p><textarea id="report" aria-label="反馈内容" rows="10">'+esc(text)+'</textarea><button class="primary" data-copy="report">复制反馈</button>')
 state.feedback['case-'+i]='待跟进';save()
}
async function copyText(s){
 try{await navigator.clipboard.writeText(s);if(dia.open)dia.close();toast('已复制')}catch{popup('请手动复制','<textarea aria-label="待复制内容" rows="8">'+esc(s)+'</textarea>');dia.querySelector('textarea').select()}
}
document.addEventListener('click',e=>{
 const solved=e.target.closest('[data-solved]');if(solved){state.feedback['case-'+solved.dataset.solved]='已解决';save()}
 let b=e.target.closest('button');if(!b)return
 if(b.dataset.close)dia.close()
 if(b.dataset.report)report(b.dataset.report,b.dataset.branch)
 if(b.dataset.copy)copyText($('#report').value)
})
