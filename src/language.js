const LANGS={zh:'简体中文',en:'English',ko:'한국어',th:'ภาษาไทย',vi:'Tiếng Việt'}
const CATALOG={zh:{...DB,ui:{}},...DB.packs}
delete CATALOG.zh.packs
delete DB.packs
const storedLanguage=()=>{try{return localStorage.getItem('dino-language')}catch{return null}}
const queryLanguage=new URLSearchParams(location.search).get('lang')
const validLanguage=k=>Object.prototype.hasOwnProperty.call(LANGS,k)
let lang=[queryLanguage,storedLanguage(),'zh'].find(validLanguage)
function tr(key){return CATALOG[lang].ui[key]??key}
function setCatalog(){
 Object.assign(DB,CATALOG[lang])
 document.documentElement.lang=lang==='zh'?'zh-CN':lang
}
setCatalog()
function languagePicker(){
 return '<label class="langpick"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/></svg><span>'+({zh:'中文',en:'EN',ko:'한국어',th:'ไทย',vi:'VI'})[lang]+'</span><select id="language" aria-label="'+tr('语言')+'" title="'+tr('语言')+'">'+Object.entries(LANGS).map(([k,t])=>'<option value="'+k+'" lang="'+k+'" '+(k===lang?'selected':'')+'>'+t+'</option>').join('')+'</select>'+icon('ChevronDown',14)+'</label>'
}
function categoryTerm(word){
 for(const pack of Object.values(CATALOG)){
   const pair=Object.entries(pack.ui).find(([k,v])=>v===word&&['销售管理','用户管理','订单管理','营销中心','系统管理','管理看板','开始使用','外呼与录音','线索与跟进','预约与会议','渠道与投放','权限与数据','用户与订单'].includes(k))
   if(pair)return tr(pair[0])
 }
 return tr(word)
}
function changeLanguage(next){
 if(!validLanguage(next)||next===lang)return
 const v=$('video'),time=Number(v?.dataset.position??v?.currentTime??0),rate=v?.playbackRate,playing=v&&!v.paused,scroll=window.scrollY
 const filter=$('#filter')?.value, draft=$('#q')?.value, shelf=$('[data-show].chosen')?.dataset.show
 const choice=$('[data-group][aria-pressed="true"]')?.dataset.group
 const expanded=Array.from(document.querySelectorAll('.decision-set details'),x=>x.open)
 const anchor=$('video')?.getBoundingClientRect(),inView=anchor&&anchor.bottom>120&&anchor.top<innerHeight
 v?.pause()
 lang=next
 try{localStorage.setItem('dino-language',lang)}catch{}
 const url=new URL(location.href)
 url.searchParams.set('lang',lang)
 if(/^#(list|help|demo)\//.test(url.hash)){
   const [page,category]=url.hash.split('/')
   try{url.hash=page+'/'+categoryTerm(decodeURIComponent(category))}catch{}
 }
 try{history.replaceState(null,'',url)}catch{}
 setCatalog()
 G=DB.guides;all=Object.values(G);issues=DB.issues;groups=[...new Set(issues.map(r=>r[0]))]
 roles=makeRoles();modules=makeModules()
 render()
 if(choice){
   $('[data-group="'+choice+'"]')?.click()
   document.querySelectorAll('.decision-set details').forEach((x,i)=>x.open=!!expanded[i])
 }
 if(filter&&$('#filter')){$('#filter').value=filter;$('#filter').oninput()}
 if(draft&&$('#q'))$('#q').value=draft
 if(shelf)showMine(shelf)
 if(v&&$('video')){
   const movie=$('video')
   movie.playbackRate=rate
   $('#speed').textContent=rate+'×'
   const resume=()=>{
     if(!movie.isConnected)return
     movie.playbackRate=rate
     movie.currentTime=Math.min(time,movie.duration||time)
     if(playing)movie.play().catch(()=>{})
   }
   if(movie.readyState>=1)resume()
   else movie.addEventListener('loadedmetadata',resume,{once:true})
 }
 scrollTo(0,inView&&$('video')?window.scrollY+$('video').getBoundingClientRect().top-anchor.top:scroll)
}
