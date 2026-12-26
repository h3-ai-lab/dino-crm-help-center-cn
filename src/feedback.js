// Only public catalog values and allowlisted choices may enter the form URL.
// Lark receives the description in its own form, never in this page's URL.
const feedbackReasons={
 ask:['主动提问','你想完成什么，卡在哪一步？'],
 miss:['搜索无结果','你想查什么？希望找到什么答案？'],
 results:['搜索建议','你想查什么？希望找到什么答案？'],
 steps:['指南纠错','第几步、哪个按钮和你看到的不一样？'],
 missing:['指南补充','你还需要了解哪些信息？'],
 movie:['视频反馈','从哪个画面开始跟不上？我们会附上当前播放时间。'],
 stuck:['排查未解决','你试过哪些办法？最后看到了什么？'],
 solved:['解决反馈','哪个步骤帮你解决了问题？']
}
function feedbackContext(kind,options={}){
 const [source,prompt]=feedbackReasons[kind]
 const {guide,branch,issue,seconds}=options
 const answer=({y:'是',n:'否',u:'不确定'})[branch]
 const item=Number.isInteger(issue)?issues[issue]:null
 const id=item?.[3]||guide
 const valid=Object.hasOwn(G,id)
 const role=Number.isInteger(state.role)&&roles[state.role]?state.role:0
 const selected=['全部角色','销售专员','销售组长','管理员','超级管理员'][role]
 const page=({help:'问题排查',find:'搜索结果',lp:'落地页',demo:'演示中心',list:'操作指南',journey:'跟一位家长走一遍',learn:'学习中心',my:'我的记录',log:'更新记录'})[location.hash.slice(1).split('/')[0]]
 const label=typeof page==='string'?page:'帮助中心'
 const content=valid?id+' · '+CATALOG.zh.guides[id].title:label
 const display=valid?id+' · '+G[id].title:tr(label)
 let context='',note=''
 if(item){
   const original=CATALOG.zh.issues[issue]
   const ans=typeof answer==='string'?answer:'未核对'
   context=original[1]+' · '+original[4]+' '+ans
   note=item[1]+' · '+item[4]+' '+tr(ans)
 }else if(kind==='movie'&&valid&&DB.demos[id]){
   const step=DB.seconds[id],count=DB.demos[id].length
   const at=Math.min(count*step,Math.max(0,Math.floor(Number(seconds)||0)))
   const part=Math.min(count-1,Math.floor(at/step))
   const stamp=Math.floor(at/60)+':'+String(at%60).padStart(2,'0')+' · '+(part+1)+'/'+count+' · '
   context=stamp+CATALOG.zh.demos[id][part][1]
   note=stamp+DB.demos[id][part][1]
 }
 const meta={入口:source,关联内容:content,语言:lang,角色:selected,上下文:['V3.6',context].filter(Boolean).join(' · ')}
 const url=new URL(DB.feedback[lang])
 for(const [name,value] of Object.entries(meta)){
   url.searchParams.set('prefill_'+name,value)
   url.searchParams.set('hide_'+name,'1')
 }
 return {url:url.href.replace(/\+/g,'%20'),source:tr(source),prompt:tr(prompt),display,note,extra:[LANGS[lang],roles[role],'V3.6'].join(' · ')}
}
function feedbackButton(kind='ask',label='反馈问题',style='fb-link'){
 return '<button type="button" class="'+style+'" data-feedback="'+kind+'">'+icon('MessageSquareText',17)+' '+tr(label)+'</button>'
}
function safeSearchTerm(q){
 const value=q.trim().normalize('NFKC')
 // Allow short phrases without account numbers, URLs, email or phone numbers.
 return value.length<=120&&/^[\p{L}\p{M} ？?，,。!！'’「」-]+$/u.test(value)?value:''
}
function feedbackPanel(kind,options={},query=null){
 const f=feedbackContext(kind,options)
 const item=issues[options.issue]
 const checks=item&&(options.branch==='y'?item[5]:options.branch==='n'?item[6]:'')
 const draft=[tr('【CRM 问题反馈】')+f.source,f.display,f.note,f.extra,
   item?tr('建议接收人')+' · '+item[8]:'',checks?tr('排查建议')+' · '+checks:'',
   tr('业务线、时间及时区　待补充'),f.prompt,tr('已尝试的步骤与结果　待补充'),tr('错误提示（脱敏）　待补充')].filter(Boolean).join('\n')
 const term=query&&safeSearchTerm(query)
 const searchHelp=!query?'':term?'<div class="fb-term"><small>'+tr('搜索词不会自动发送。可复制后在表单中粘贴并修改。')+'</small><div><input readonly aria-label="'+tr('复制搜索词')+'" value="'+esc(term)+'"><button class="fb-link" data-copy-term>'+icon('Copy',15)+tr('复制搜索词')+'</button></div><small role="status"></small></div>':'<p>'+tr('请在表单中重新描述问题，省略个人信息。')+'</p>'
 return '<section class="fb-panel"><h3>'+esc(f.prompt)+'</h3><div class="fb-context"><small>'+icon('ClipboardCheck',16)+' '+tr('表单将带上')+'</small><b>'+esc(f.source)+' · '+esc(f.display)+'</b>'+(f.note?'<div>'+esc(f.note)+'</div>':'')+'<small>'+esc(f.extra)+'</small></div>'+searchHelp+
 '<p>'+tr('仅限公司账号，需登录。请在 Lark 中点击提交，看到成功提示才算送达。')+'</p><small>'+tr('请勿填写姓名、电话、密码、客户资料或支付凭证。')+'</small>'+
 '<a class="primary" data-lark href="'+esc(f.url)+'" rel="noopener noreferrer" referrerpolicy="no-referrer" target="_blank">'+icon('Send',18)+tr('去 Lark 填写')+' ↗</a>'+
 '<details><summary>'+tr('离线或打不开 Lark？')+'</summary><small>'+tr('可编辑并复制给负责同事。这里只复制，不会提交。')+'</small><textarea rows="7" aria-label="'+tr('反馈内容')+'">'+esc(draft)+'</textarea><button class="secondary" data-copy="report">'+icon('Copy',16)+tr('复制反馈')+'</button></details></section>'
}
function feedbackPage(){
 main.innerHTML='<div class="slim fb-page"><div class="crumb"><a href="#help">'+tr('问题排查')+'</a> / '+tr('反馈问题')+'</div><h1>'+tr('向手册团队提问')+'</h1>'+feedbackPanel('ask')+'</div>'
}
function openFeedback(kind,options={}){
 const query=['miss','results'].includes(kind)?($('#filter')||$('#q'))?.value:''
 if(!options.guide&&location.hash.startsWith('#g/'))options.guide=location.hash.split('/')[1]
 const video=$('video')
 if(video){
   video.pause()
   if(kind==='movie')options.seconds=video.dataset.position??video.currentTime
 }
 popup(tr('反馈问题'),feedbackPanel(kind,options,query))
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.hasAttribute('data-copy-term')){
   const wrap=b.closest('.fb-term'),input=wrap.querySelector('input')
   try{
     await navigator.clipboard.writeText(input.value)
     wrap.querySelector('[role=status]').textContent=tr('已复制，粘贴到 Lark 后再提交。')
   }catch{
     input.focus();input.select()
     wrap.querySelector('[role=status]').textContent=tr('请手动复制')
   }
   return
 }
 const kind=b.dataset.feedback
 if(!kind||!Object.hasOwn(feedbackReasons,kind))return
 const issue=b.dataset.issue
 const options={guide:b.dataset.guide,branch:b.dataset.branch,issue:issue==null?null:Number(issue)}
 if(kind==='stuck'&&issues[options.issue]){
   state.feedback['case-'+options.issue]='待跟进';save()
 }
 openFeedback(kind,options)
})
