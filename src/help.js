let groups=[...new Set(DB.issues.map(i=>i[0]))],groupIcons=['Headphones','UserRoundCheck','CalendarClock','Megaphone','ShieldCheck','ReceiptText'];
function problemLink(r){
 return '<a class="problem" href="#case/'+issues.indexOf(r)+'">'+icon('CircleHelp',19)+'<span>'+r[1]+'</span><small>'+r[0]+'</small></a>'
}
function support(q){
 const category=groups.includes(q)?q:''
 main.innerHTML='<div class="slim"><div class="fb-ask"><h1>'+tr('问题排查')+'</h1>'+feedbackButton('ask','反馈问题','secondary')+'</div><p class="desc">'+tr('从遇到的现象开始，按提示逐项检查。这里不会修改 CRM 数据。')+'</p><div id="search" class="filter">'+icon('Search',22)+'<input placeholder="'+tr('搜索现象，例如「打不了电话」')+'" aria-label="'+tr('搜索排查问题')+'" id="filter" maxlength="120"></div><div class="chips"><a href="#help" class="'+(!category?'chosen':'')+'">'+tr('全部问题')+'</a>'+groups.map((v,i)=>'<a href="#help/'+v+'" class="'+(category===v?'chosen':'')+'">'+icon(groupIcons[i],16)+' '+v+'</a>').join('')+'</div><div id="matches"></div><div class="fallback"><div><b>'+tr('没有符合的情况？')+'</b><small>'+tr('在 Lark 中描述遇到的问题，提交后由手册团队接收。')+'</small></div><button class="secondary" id="ask-help" data-feedback="ask">'+tr('向手册团队提问')+'</button></div></div>'
 function filter(){
 let t=$('#filter').value.trim(),arr=issues.filter(i=>!t?(!category||i[0]===category):problemScore(i,t)>0).sort((a,b)=>problemScore(b,t)-problemScore(a,t))
 const ask=$('#ask-help')
 ask.dataset.feedback=t?(arr.length?'results':'miss'):'ask'
 ask.textContent=tr(t?(arr.length?'反馈搜索结果':'提交未收录的问题'):'向手册团队提问')
 $('#matches').innerHTML='<div class="title"><h2>'+(t?tr('匹配的问题'):category||tr('常见问题'))+'</h2><small>'+arr.length+' '+tr('个场景')+'</small></div>'+(arr.length?'<div class="panel">'+arr.map(problemLink).join('')+'</div>':'<div class="empty">'+tr('没找到答案？')+'</div>')
 }
 $('#filter').oninput=filter;filter()
}
function problemScore(r,t){
 const key=norm(t);if(!key)return 0;
 if(norm(r[1]+' '+r[2]).includes(key))return 200
 if(i18nCall(r,key))return 180
 return score({title:r[1]+' '+r[2],summary:r[0],body:'',id:'?'},t)
}
function solve(i){
 const r=issues[i];if(!Array.isArray(r))return support('')
 const [cat,title,kw,g,question,yes,no,admin,owner]=r
 const [st,branch]=location.hash.split('/').slice(2)
 const k=['y','n','u'].includes(st)?st:''
 const pick={y:tr('是'),n:tr('否'),u:tr('不确定')}[k]
 const action=k==='y'?yes:k==='n'?no:tr('先核对以下两种情况，再选择符合的一项。')
 const origin=location.hash.split('/')[1]?.split('?lp=')[1]
 const fromLP=origin==='pay'||origin==='lead'
 const url='#case/'+i+(fromLP?'?lp='+origin:'')
 const ended=branch==='done'
 main.innerHTML='<div class="slim solve"><div class="crumb"><a href="#help">'+tr('问题排查')+'</a> / <a href="#help/'+cat+'">'+cat+'</a></div><h1>'+title+'</h1><div class="trail">'+[tr('确认现象'),tr('处理建议'),tr('核对结果')].map((s,j)=>'<span class="'+(j<=(ended?2:k?1:0)?'lit':'')+'">'+(j+1)+'　'+s+'</span>').join('')+'</div><div class="panel pad">'+
 (!k?'<h2>'+question+'</h2><div class="choices"><a class="primary" href="'+url+'/y">'+tr('是')+'</a><a class="secondary" href="'+url+'/n">'+tr('否')+'</a><a class="secondary" href="'+url+'/u">'+tr('不确定')+'</a></div>':
 ended?'<h2>'+icon('CircleCheck',25)+' '+tr('已解决')+'</h2><p>'+tr('本次结果已记录在当前浏览器。遇到相同情况，可以重新进行排查。')+'</p><div class="choices"><a class="link" href="#help">'+tr('返回问题排查')+'</a><button class="secondary" data-feedback="solved" data-issue="'+i+'" data-branch="'+k+'">'+tr('分享解决方法')+'</button></div>':
 '<small>'+question+'　'+pick+'　<a class="link" href="'+url+'">'+tr('重选')+'</a></small><h2>'+action+'</h2>'+
 (k==='u'?'<p><b>'+tr('是')+'</b>　'+yes+'</p><p><b>'+tr('否')+'</b>　'+no+'</p>':'')+
 (state.role>=3?'<aside><b>'+tr('管理员检查')+'</b>　'+admin+'</aside>':'<p>'+tr('仍有问题时，请联系')+owner+'</p>')+
 (DB.notes[g]?.[0]===tr('待确认')?'<small>'+tr('相关规则仍待核实，先查看实际记录。')+'</small>':'')+
 '<div class="choices"><a href="'+url+'/'+k+'/done" class="primary" data-solved="'+i+'">'+tr('已解决')+'</a><button class="secondary" data-feedback="stuck" data-issue="'+i+'" data-branch="'+k+'">'+tr('仍未解决，反馈问题')+'</button></div>')+
 '</div><div class="title"><h2>'+tr('对应操作指南')+'</h2></div><div class="panel">'+row(G[g])+'</div><div class="title"><h2>'+tr('其他相关问题')+'</h2></div><div class="panel">'+issues.filter(x=>x!==r&&x[0]===cat).slice(0,3).map(problemLink).join('')+'</div></div>'
 if(fromLP){
   $('.crumb').insertAdjacentHTML('afterbegin','<a href="'+lpURL(origin)+'">← '+lpGoalName(origin)+'</a> / ')
   if(lpStepIDs(origin).includes(g))$('.solve .row').href=lpArticle(g,origin)
 }
}
function popup(title,body){
 dia.innerHTML='<div class="dialogtop"><h2 id="dialog-title">'+title+'</h2><button aria-label="'+tr('关闭')+'" data-close="1">'+icon('X')+'</button></div>'+body
 dia.setAttribute('aria-labelledby','dialog-title')
 if(!dia.open)dia.showModal()
 dia.scrollTop=0
}
async function copyText(s){
 try{await navigator.clipboard.writeText(s);if(dia.open)dia.close();toast(tr('已复制'))}catch{popup(tr('请手动复制'),'<textarea aria-label="'+tr('待复制内容')+'" rows="8">'+esc(s)+'</textarea>');dia.querySelector('textarea').select()}
}
document.addEventListener('click',e=>{
 const solved=e.target.closest('[data-solved]');if(solved){state.feedback['case-'+solved.dataset.solved]='已解决';save()}
 let b=e.target.closest('button');if(!b)return
 if(b.dataset.close)dia.close()
 if(b.dataset.copy)copyText(b.closest('details').querySelector('textarea').value)
})

function i18nCall(r,q){
 const v={en:['cantcall','cannotcall','callfailed','unabletocall','can’tcall',"can'tcall"],ko:['전화가안돼요','전화안됨','전화가안됨'],vi:['khonggoiduoc'],th:['โทรไม่ได้']}
 return r[3]==='S-02'&&v[lang]?.includes(q)
}
