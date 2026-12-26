const $=q=>document.querySelector(q),main=$('#main'),dia=$('#dialog');let G=DB.guides,all=Object.values(G),issues=DB.issues;
const icon=(key,n=20)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+DB.icons[key]+'</svg>';
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const makeModules=()=>({[tr('销售管理')]:'PhoneCall',[tr('用户管理')]:'Users',[tr('订单管理')]:'ReceiptText',[tr('营销中心')]:'Megaphone',[tr('系统管理')]:'Settings2',[tr('管理看板')]:'ChartNoAxesCombined',[tr('开始使用')]:'Compass'});
const makeRoles=()=>[tr('全部角色'),tr('销售专员'),tr('销售组长'),tr('管理员'),tr('超级管理员')];
let modules=makeModules(),roles=makeRoles();
let state={role:0,dark:matchMedia('(prefers-color-scheme:dark)').matches,done:[],saved:[],feedback:{},miss:[],recent:[]};
try{Object.assign(state,JSON.parse(localStorage.getItem('dino-cn-3')||'{}'))}catch{}
function save(){try{localStorage.setItem('dino-cn-3',JSON.stringify(state))}catch{toast(tr('当前浏览器只能在本次访问中保留进度'))}}
let submitted=false;let timer;function toast(t){$('#toast').textContent=t;$('#toast').className='on';clearTimeout(timer);timer=setTimeout(()=>$('#toast').className='',2600)}
const brand=()=>'<a class="brand" href="#home"><span>'+icon('BookOpenCheck',23)+'</span>Dino CRM <b>'+tr('帮助中心')+'</b></a>';
function head(page){
document.documentElement.classList.toggle('dark',state.dark)
$('#bar').innerHTML='<div class="wrap top">'+brand()+'<nav>'+[['home',tr('首页')],['lp',tr('落地页')],['list',tr('操作指南')],['demo',tr('演示中心')],['help',tr('问题排查')],['learn',tr('学习中心')],['log',tr('更新记录')]].map(([k,v])=>'<a href="#'+k+'" class="'+(page===k?'active':'')+'">'+v+'</a>').join('')+'</nav><div class="tools">'+languagePicker()+'<a href="#my" aria-label="'+tr('我的记录')+'" title="'+tr('我的记录')+'">'+icon('Bookmark',19)+'</a><label>'+icon('UserRound',17)+'<select id="role" aria-label="'+tr('浏览角色')+'">'+roles.map((v,i)=>'<option '+(i===state.role?'selected':'')+' value="'+i+'">'+v+'</option>').join('')+'</select>'+icon('ChevronDown',15)+'</label><button data-act="dark" aria-label="'+tr('切换明暗模式')+'">'+icon(state.dark?'Sun':'Moon')+'</button></div></div>';
$('#language').onchange=e=>changeLanguage(e.target.value);if($('nav .active'))$('nav .active').scrollIntoView({inline:'nearest',block:'nearest'});$('#role').onchange=e=>{state.role=+e.target.value;save();if(['list','demo'].includes(page)&&location.hash.startsWith('#'+page+'/'))location.hash=page;else render();toast(tr('已切换推荐范围，CRM 权限不变'))};
$('#foot').innerHTML='<div class="wrap foot"><b>'+tr('Dino CRM 帮助中心')+'</b>'+feedbackButton()+'<span>'+tr('多语言版 · V3.6')+'　<a href="#my">'+tr('我的记录')+'</a></span></div>'
}
const fit=d=>!state.role||d.roles.includes(roles[state.role]);
function row(d,term=''){return '<a class="row" href="#g/'+d.id+caseLink(d,typeof term==='string'?term:'')+'"><span class="sym">'+icon(DB.demos[d.id]?'CirclePlay':modules[d.module])+'</span><div><b>'+d.title+'</b><small>'+d.summary+'</small></div><em>'+d.module+'</em></a>'}
const search=()=>'<form id="search">'+icon('Search',23)+'<input id="q" maxlength="120" aria-label="'+tr('搜索指南和问题')+'" autocomplete="off" placeholder="'+tr('搜索操作、功能或遇到的问题')+'"><button>'+tr('搜索')+'</button></form>'
function home(story){
let arr=({0:['S-01','S-02','S-03','S-10'],1:['S-01','S-02','S-03','M-07'],2:['S-06','S-10','S-11','S-17'],3:['M-13','M-03','O-02','A-06'],4:['A-01','A-05','S-18','D-01']})[state.role]
main.innerHTML='<section class="hero"><div class="sky">'+$('#art').innerHTML+'</div><div class="heroIn"><h1>'+tr('从一条线索到一笔成交')+'</h1><p class="mission">'+tr('查清客户从哪来、谁在跟进、有没有付款，再看客户在哪一步流失。')+'</p><a class="start-tour" href="#journey/0">'+icon('Compass',20)+tr('跟一位家长走一遍')+' →</a>'+search()+'<div class="hot">'+tr('常用搜索')+' '+(state.role>=3?[tr('渠道'),tr('成员账号'),tr('支付监控')]:[tr('领取线索'),tr('预约日历'),tr('支付链接')]).map(q=>'<a href="#find/'+q+'">'+q+'</a>').join('')+'</div></div></section><div class="title"><h2>'+tr('常用操作')+'</h2><a href="#demo">'+tr('全部演示')+'</a></div><div class="tiles">'+arr.map((id,i)=>'<a href="#g/'+id+'" class="tile c'+i+'"><span class="sym">'+icon(({ 'S-01':'UserRoundPlus','S-02':'PhoneCall','S-09':'CalendarDays','O-01':'ReceiptText','S-10':'CalendarDays','M-07':'Link','M-01':'Megaphone'})[id]||'BookOpen',24)+'</span><b>'+G[id].title+'</b><small>'+icon('CirclePlay',16)+' '+tr('全页示意 ·')+' '+DB.demos[id].length*DB.seconds[id]+' '+tr('秒')+'</small></a>').join('')+'</div><div class="title"><h2>'+tr('遇到问题？')+'</h2><div class="fb-line" style="margin:0">'+feedbackButton()+'<a href="#help">'+tr('全部排查')+'</a></div></div><div class="panel">'+[0,7,13,19].map(i=>problemLink(issues[i])).join('')+'</div><div class="title"><h2>'+tr('按模块浏览')+'</h2><a href="#list">'+tr('全部指南')+'</a></div><div class="grid">'+Object.keys(modules).map(k=>{let a=all.filter(d=>d.module==k&&fit(d));return a.length?'<a href="#list/'+k+'" class="mod">'+icon(modules[k],24)+'<b>'+k+'</b><small>'+a.length+' '+tr('篇')+'</small></a>':''}).join('')+'</div>'
showStories(story)
$('.hero').insertAdjacentHTML('afterend',lpPromotion())
}
const norm=t=>(lang==='vi'?t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[Đđ]/g,'d'):t).toLowerCase().replace(/怎么|如何|为什么|一个|一条|我的|客户说|[\s，。？、!?「」]/g,'');
const matchingRules=DB.intents.map(([id,pattern,anchor])=>[id,new RegExp(pattern),anchor])
function suggested(q){
 const n=norm(q)
 if(!n||lang!=='zh')return
 if(n==='crm用'||n==='系统用'||n==='用'&&q.includes('怎么用'))return ['G-00']
 return matchingRules.find(([,pattern])=>pattern.test(n))
}
function score(d,q){let n=norm(q),t=norm(d.title+' '+d.id),a=norm(DB.aliases[d.id]||''),b=norm(d.summary+' '+(d.practice||[]).slice(0,3).join(' ')+(d.id==='S-03'?Object.values(DB.decisions).flat(2).join(' '):'')+d.body.replace(/<[^>]+>/g,''));if(!n)return 0;
 if(d.id==='S-03'&&Object.values(DB.decisions).some(pairs=>pairs.some(([label,tip])=>norm(label)===n||norm(tip.split(/[。.？]/)[0]).split('→').at(-1)===n)))return 125
 if(norm(d.title)===n||norm(d.id)===n)return 123
 if(d.id!=='?'&&suggested(q)?.[0]===d.id)return 119
 if(t.includes(n))return 110;if(a.includes(n))return 100;if(b.includes(n))return 70;if(lang!=='zh'&&!/[一-龥]/.test(n)){
 const words=q.split(/[\s,?.!]+/).map(norm).filter(k=>k.length>1)
 const weights=words.map(k=>t.includes(k)?8:a.includes(k)?5:b.includes(k)?3:0)
 return weights.filter(Boolean).length>=Math.max(1,Math.ceil(words.length*.5))?Math.min(68,weights.reduce((a,b)=>a+b,0)):0
}let hits=0;for(let i=1;i<n.length;i++){let s=n.slice(i-1,i+1);hits+=t.includes(s)?3:a.includes(s)?2:b.includes(s)?1:0}return hits>=Math.max(2,(n.length-1)*.6)?Math.min(60,hits):0}
function browse(p,q){
let arr=all.filter(fit);if(p==='demo')arr=arr.filter(d=>DB.demos[d.id]);if((p==='list'||p==='demo')&&q)arr=arr.filter(d=>d.module===q);if(p==='find'){const scores=new Map(arr.map(d=>[d,score(d,q)]));arr=arr.filter(d=>scores.get(d)).sort((a,b)=>scores.get(b)-scores.get(a))}
main.innerHTML='<div class="slim"><h1>'+({list:tr('操作指南'),demo:tr('演示中心'),find:tr('搜索结果')})[p]+'</h1>'+search()+(p==='list'||p==='demo'?'<div class="chips">'+['',...Object.keys(modules).filter(v=>all.some(d=>d.module===v&&fit(d)&&(p!=='demo'||DB.demos[d.id])))].map(k=>'<a class="'+(q===k?'chosen':'')+'" href="#'+p+'/'+k+'">'+(k||tr('全部'))+'</a>').join('')+'</div>':'')+'<div class="title"><h2>'+(p==='find'?esc(q):q?esc(q):roles[state.role])+'</h2><small>'+arr.length+(p==='demo'?' '+tr('段演示'):' '+tr('篇指南'))+'</small></div><div class="panel">'+(arr.map(d=>row(d,p==='find'?q:'')).join('')||'<p class="empty">'+tr('没有匹配的指南，请换个关键词或切换到全部角色。')+'</p>')+'</div></div>';if(p==='demo'&&arr.length){
 const groupOrder=Object.keys(modules)
 arr.sort((a,b)=>groupOrder.indexOf(a.module)-groupOrder.indexOf(b.module)||a.id.localeCompare(b.id))
 $('.panel').outerHTML='<div class="course">'+arr.map(d=>'<a class="panel moviecard" href="#g/'+d.id+'"><div class="film"><img loading="lazy" decoding="async" src="'+DB.posters[d.id]+'" alt=""><span>'+icon('Play',22)+'</span></div><div class="filmtext"><small>'+d.module+' · '+d.id+'</small><b>'+d.title+'</b><small>'+DB.demos[d.id].length+' '+tr('步 ·')+' '+(DB.demos[d.id].length*DB.seconds[d.id])+' '+tr('秒 · 全页示意')+'</small></div></a>').join('')+'</div>'
 }
 if(p==='find'){
 $('#q').value=q
 const lpMatch=lpTerms.test(norm(q))||/^L-/.test(arr[0]?.id||'')
 if(lpMatch)$('#search').insertAdjacentHTML('afterend',lpPromotion())
 const a=issues.filter(r=>problemScore(r,q)).sort((x,y)=>problemScore(y,q)-problemScore(x,q)).slice(0,4)
 if(a.length)main.querySelector('.slim').insertAdjacentHTML('beforeend','<div class="title"><h2>'+tr('相关排查')+'</h2><a href="#help">'+tr('全部问题')+'</a></div><div class="panel">'+a.map(problemLink).join('')+'</div>')
 const outside=state.role&&!arr.length&&all.some(d=>score(d,q))
 if(outside){
   $('.empty').insertAdjacentHTML('beforeend','<p><button class="secondary" id="all-roles">'+tr('查看全部角色的结果')+'</button></p>')
   $('#all-roles').onclick=()=>{state.role=0;save();render()}
 }else if(lpMatch&&!arr.length) $('.empty')?.closest('.panel')?.remove()
 if(!outside&&!lpMatch&&!a.length&&!arr.length){if(submitted){state.noResult=(state.noResult||0)+1;save()};$('.empty').insertAdjacentHTML('beforeend','<p>'+feedbackButton('miss','提交未收录的问题','secondary')+'</p>')}
 else main.querySelector('.slim').insertAdjacentHTML('beforeend','<div class="fb-line"><b>'+tr('没找到答案？')+'</b>'+feedbackButton('results','反馈搜索结果')+'</div>')
 }
}
function guide(d){
const note=DB.notes[d.id],steps=DB.demos[d.id];
main.innerHTML='<div class="slim"><div class="crumb"><a href="#list">'+tr('操作指南')+'</a> / <a href="#list/'+d.module+'">'+d.module+'</a> / '+d.id+'</div><article><h1>'+d.title+'</h1><small>'+d.roles.join(' · ')+'　'+tr('/　约')+' '+d.minutes+' '+tr('分钟')+'</small><p class="lead">'+d.summary+'</p>'+(note?'<aside><b>'+note[0]+'</b>　'+note[1]+'</aside>':'')+practice(d,steps)+(d.id==='S-03'?followup():'')+(steps?'<div id="guide-movie">'+player(d,steps)+'</div>':'')+d.body+'<div class="next-guide"><small>'+tr('下一步可看')+'</small><a href="#g/'+d.practice[3]+'">'+esc(G[d.practice[3]].title)+' →</a></div>'+'</article></div>';if(steps)initPlayer(steps,d.id)
 if(d.id==='G-00')$('.quicksteps').insertAdjacentHTML('afterbegin','<a class="primary" href="#journey/0">'+tr('跟一位家长走一遍')+' →</a>')
 for(const link of document.querySelectorAll('article a[href^="#g/"]')){
   const id=link.hash.split('/')[1]
   if(G[id]&&id===link.textContent)link.textContent='「'+G[id].title+'」'
 }
 enrich(d);casePath(d);lpGuidePath(d);journeyGuide(d)
}
function render(){
 if(dia.open)dia.close()
 dia.replaceChildren()
 releaseFilm()
 let [p,q='']=location.hash.slice(1).split('/');try{q=decodeURIComponent(q).slice(0,160)}catch{}p=p||'home';if(p==='help'||p==='list'||p==='demo')q=categoryTerm(q);head(p==='g'&&(/^L-/.test(q)||location.hash.includes('/lp-'))?'lp':p==='story'||p==='journey'?'home':p==='g'?'list':p==='case'||p==='feedback'?'help':p==='path'?'learn':p);main.className='wrap page';
 if(p==='feedback')feedbackPage();else if(p==='journey')journeyPage(Number(q));else if(p==='lp')landingPage(q);else if(p==='learn')learn();else if(p==='path')pathPage(+q);else if(p==='log')logPage();else if(p==='my')mine();else if(p==='help')support(q);else if(p==='case')solve(Number(q.split('?')[0]));else if(p==='g'&&Object.prototype.hasOwnProperty.call(G,q))guide(G[q]);else if(['list','find','demo'].includes(p))browse(p,q);else {home(p==='story'&&/^[0-4]$/.test(q)?Number(q):undefined);extras()}
 submitted=false;document.title=($('h1')?.textContent||tr('首页'))+' '+tr('· Dino CRM 帮助中心')
 if($('#search'))$('#search').onsubmit=e=>{e.preventDefault();let s=$('#q').value.trim();if(s){submitted=true;location.hash='find/'+encodeURIComponent(s)}}
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.act==='dark'){state.dark=!state.dark;save();document.documentElement.classList.toggle('dark',state.dark);b.innerHTML=icon(state.dark?'Sun':'Moon')}})
function route(){
 const m=location.hash.match(/^#story\/([0-4])$/)
 dia.close()
 if(m&&$('.stories')){
   $('.stories').innerHTML=storyPanel(+m[1])
   $('.story-tabs a[aria-current]').focus({preventScroll:true})
 }else render()
 if(m)$('#stories').scrollIntoView({block:'start'})
 else {scrollTo(0,0);decisionFocus();lpVideoFocus()}
}
window.onhashchange=route
render()
decisionFocus()
lpVideoFocus()
if(/^#story\/[0-4]$/.test(location.hash))$('#stories').scrollIntoView({block:'start'})
