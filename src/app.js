const $=q=>document.querySelector(q),main=$('#main'),dia=$('#dialog'),G=DB.guides,all=Object.values(G),issues=DB.issues;
const icon=(key,n=20)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+DB.icons[key]+'</svg>';
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const modules={'销售管理':'PhoneCall','用户管理':'Users','订单管理':'ReceiptText','营销中心':'Megaphone','系统管理':'Settings2','管理看板':'ChartNoAxesCombined','开始使用':'Compass'};
const roles=['全部角色','销售专员','销售组长','管理员','超级管理员'];
let state={role:0,dark:matchMedia('(prefers-color-scheme:dark)').matches,done:[],saved:[],feedback:{},miss:[],recent:[]};
try{Object.assign(state,JSON.parse(localStorage.getItem('dino-cn-3')||'{}'))}catch{}
function save(){try{localStorage.setItem('dino-cn-3',JSON.stringify(state))}catch{toast('当前浏览器只能在本次访问中保留进度')}}
let submitted=false;let timer;function toast(t){$('#toast').textContent=t;$('#toast').className='on';clearTimeout(timer);timer=setTimeout(()=>$('#toast').className='',2600)}
const brand='<a class="brand" href="#home"><span>'+icon('BookOpenCheck',23)+'</span>Dino CRM <b>帮助中心</b></a>';
function head(page){
document.documentElement.classList.toggle('dark',state.dark)
$('#bar').innerHTML='<div class="wrap top">'+brand+'<nav>'+[['home','首页'],['list','操作指南'],['demo','演示中心'],['help','问题排查'],['learn','学习中心'],['log','更新记录']].map(([k,v])=>'<a href="#'+k+'" class="'+(page===k?'active':'')+'">'+v+'</a>').join('')+'</nav><div class="tools"><a href="#my" aria-label="我的记录" title="我的记录">'+icon('Bookmark',19)+'</a><label>'+icon('UserRound',17)+'<select id="role" aria-label="浏览角色">'+roles.map((v,i)=>'<option '+(i===state.role?'selected':'')+' value="'+i+'">'+v+'</option>').join('')+'</select>'+icon('ChevronDown',15)+'</label><button data-act="dark" aria-label="切换明暗模式">'+icon(state.dark?'Sun':'Moon')+'</button></div></div>';
if($('nav .active'))$('nav .active').scrollIntoView({inline:'nearest',block:'nearest'});$('#role').onchange=e=>{state.role=+e.target.value;save();if(page==='list'&&location.hash.startsWith('#list/'))location.hash='list';else render();toast('已切换推荐范围，CRM 权限不变')};
$('#foot').innerHTML='<div class="wrap foot"><b>Dino CRM 帮助中心</b><span>中文独立版 · V3.0　<a href="#my">我的记录</a></span></div>'
}
const fit=d=>!state.role||d.roles.includes(roles[state.role]);
function row(d){return '<a class="row" href="#g/'+d.id+'"><span class="sym">'+icon(DB.demos[d.id]?'CirclePlay':modules[d.module])+'</span><div><b>'+d.title+'</b><small>'+d.summary+'</small></div><em>'+d.module+'</em></a>'}
const search=()=>'<form id="search">'+icon('Search',23)+'<input id="q" maxlength="120" aria-label="搜索指南和问题" autocomplete="off" placeholder="搜索操作、功能或遇到的问题"><button>搜索</button></form>'
function home(){
let arr=({0:['S-01','S-02','S-03','S-10'],1:['S-01','S-02','S-03','M-07'],2:['S-10','S-03','S-05','S-09'],3:['M-01','M-07','S-10','S-05'],4:['S-05','M-01','S-10','S-09']})[state.role]
main.innerHTML='<section class="hero"><div class="sky">'+$('#art').innerHTML+'</div><div class="heroIn"><h1>今天需要什么帮助？</h1>'+search()+'<div class="hot">常用搜索 '+(state.role>=3?['渠道','成员账号','支付监控']:['领取线索','预约日历','支付链接']).map(q=>'<a href="#find/'+q+'">'+q+'</a>').join('')+'</div></div></section><div class="title"><h2>常用操作</h2><a href="#demo">全部演示</a></div><div class="tiles">'+arr.map((id,i)=>'<a href="#g/'+id+'" class="tile c'+i+'"><span class="sym">'+icon(({ 'S-01':'UserRoundPlus','S-02':'PhoneCall','S-09':'CalendarDays','O-01':'ReceiptText','S-10':'CalendarDays','M-07':'Link','M-01':'Megaphone'})[id]||'BookOpen',24)+'</span><b>'+G[id].title+'</b><small>'+icon('CirclePlay',16)+' 全页示意 · '+DB.demos[id].length*4+' 秒</small></a>').join('')+'</div><div class="title"><h2>遇到问题？</h2><a href="#help">全部排查</a></div><div class="panel">'+[0,7,13,19].map(i=>problemLink(issues[i])).join('')+'</div><div class="title"><h2>按模块浏览</h2><a href="#list">全部指南</a></div><div class="grid">'+Object.keys(modules).map(k=>{let a=all.filter(d=>d.module==k&&fit(d));return a.length?'<a href="#list/'+k+'" class="mod">'+icon(modules[k],24)+'<b>'+k+'</b><small>'+a.length+' 篇</small></a>':''}).join('')+'</div>'
}
const norm=t=>t.toLowerCase().replace(/怎么|如何|为什么|一个|一条|我的|客户说|[\s，。？、!?「」]/g,'');
function score(d,q){let n=norm(q),t=norm(d.title+' '+d.id),a=norm(DB.aliases[d.id]||''),b=norm(d.summary+d.body.replace(/<[^>]+>/g,''));if(!n)return 0;if(t.includes(n))return 110;if(a.includes(n))return 100;if(b.includes(n))return 70;let hits=0;for(let i=1;i<n.length;i++){let s=n.slice(i-1,i+1);hits+=t.includes(s)?3:a.includes(s)?2:b.includes(s)?1:0}return hits>=Math.max(2,(n.length-1)*.6)?Math.min(60,hits):0}
function browse(p,q){
let arr=all.filter(fit);if(p==='demo')arr=arr.filter(d=>DB.demos[d.id]);if(p==='list'&&q)arr=arr.filter(d=>d.module===q);if(p==='find'){const scores=new Map(arr.map(d=>[d,score(d,q)]));arr=arr.filter(d=>scores.get(d)).sort((a,b)=>scores.get(b)-scores.get(a))}
main.innerHTML='<div class="slim"><h1>'+({list:'操作指南',demo:'演示中心',find:'搜索结果'})[p]+'</h1>'+search()+(p==='list'?'<div class="chips">'+['',...Object.keys(modules).filter(v=>all.some(d=>d.module===v&&fit(d)))].map(k=>'<a class="'+(q===k?'chosen':'')+'" href="#list/'+k+'">'+(k||'全部')+'</a>').join('')+'</div>':'')+'<div class="title"><h2>'+(p==='find'?esc(q):q?esc(q):roles[state.role])+'</h2><small>'+arr.length+(p==='demo'?' 段演示':' 篇指南')+'</small></div><div class="panel">'+(arr.map(row).join('')||'<p class="empty">没有匹配的指南，请换个关键词或切换到全部角色。</p>')+'</div></div>';if(p==='demo'){
 $('.panel').outerHTML='<div class="course">'+arr.map(d=>'<a class="panel moviecard" href="#g/'+d.id+'"><div class="film"><img src="'+DB.posters[d.id]+'" alt=""><span>'+icon('Play',22)+'</span></div><div class="filmtext"><b>'+d.title+'</b><small>'+DB.demos[d.id].length+' 步 · '+(DB.demos[d.id].length*4)+' 秒 · 全页示意</small></div></a>').join('')+'</div>'
 }
 if(p==='find'){
 $('#q').value=q
 const a=issues.filter(r=>problemScore(r,q)).sort((x,y)=>problemScore(y,q)-problemScore(x,q)).slice(0,4)
 if(a.length)$('#search').insertAdjacentHTML('afterend','<div class="title"><h2>相关排查</h2><a href="#help">全部问题</a></div><div class="panel">'+a.map(problemLink).join('')+'</div>')
 if(!a.length&&!arr.length){if(submitted){state.noResult=(state.noResult||0)+1;save()};$('.empty').insertAdjacentHTML('beforeend','<p><button class="secondary" data-report="other">整理未收录的问题</button></p>')}
 }
}
function guide(d){
const note=DB.notes[d.id],steps=DB.demos[d.id];
main.innerHTML='<div class="slim"><div class="crumb"><a href="#list">操作指南</a> / <a href="#list/'+d.module+'">'+d.module+'</a> / '+d.id+'</div><article><h1>'+d.title+'</h1><small>'+d.roles.join(' · ')+'　/　约 '+d.minutes+' 分钟</small><p class="lead">'+d.summary+'</p>'+(note?'<aside><b>'+note[0]+'</b>　'+note[1]+'</aside>':'')+(steps?player(d,steps):'')+d.body+'</article></div>';if(steps)initPlayer(steps);enrich(d)
}
function render(){
 let [p,q='']=location.hash.slice(1).split('/');try{q=decodeURIComponent(q).slice(0,160)}catch{}p=p||'home';head(p==='g'?'list':p==='case'?'help':p==='path'?'learn':p);main.className='wrap page';
 if(p==='learn')learn();else if(p==='path')pathPage(+q);else if(p==='log')logPage();else if(p==='my')mine();else if(p==='help')support(q);else if(p==='case')solve(Number(q));else if(p==='g'&&Object.prototype.hasOwnProperty.call(G,q))guide(G[q]);else if(['list','find','demo'].includes(p))browse(p,q);else {home();extras()}
 submitted=false;document.title=($('h1')?.textContent||'首页')+' · Dino CRM 帮助中心'
 if($('#search'))$('#search').onsubmit=e=>{e.preventDefault();let s=$('#q').value.trim();if(s){submitted=true;location.hash='find/'+encodeURIComponent(s)}}
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.act==='dark'){state.dark=!state.dark;save();document.documentElement.classList.toggle('dark',state.dark);b.innerHTML=icon(state.dark?'Sun':'Moon')}})
window.onhashchange=()=>{dia.close();render();scrollTo(0,0)};render()
