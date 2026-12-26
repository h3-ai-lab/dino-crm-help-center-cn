// Exercise the same code that creates the browser handoff. No network or Lark writes.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync(process.argv[2]||'web/index.html','utf8')
const db=JSON.parse(html.match(/const DB=(.*?);<\/script>/)[1])
const script=html.slice(html.indexOf('const feedbackReasons='),html.indexOf('function feedbackPage()'))
const escaped=html.slice(html.indexOf('const esc='),html.indexOf('const makeModules='))
const catalogs={zh:db,...db.packs},langs={zh:'简体中文',en:'English',ko:'한국어',th:'ภาษาไทย',vi:'Tiếng Việt'}
assert.equal(new Set(Object.values(db.feedback)).size,5)
let total=0,max=0
for(const [lang,pack] of Object.entries(catalogs)){
 const tr=k=>lang==='zh'?k:pack.ui[k]??k
 const location={hash:'#find/PrivateQuery'}
 const state={role:1}
 const roles=['全部角色','销售专员','销售组长','管理员','超级管理员'].map(tr)
 const ctx={DB:{...db,...pack},CATALOG:catalogs,lang,LANGS:langs,G:pack.guides,issues:pack.issues,state,roles,location,URL,tr,icon:()=>''}
 const api=vm.runInNewContext(escaped+script+'\n;({feedbackContext,feedbackPanel,feedbackReasons,safeSearchTerm})',ctx)
 function check(kind,options={},query=''){
  const f=api.feedbackContext(kind,options)
  const u=new URL(f.url)
  assert.equal(u.origin+u.pathname,db.feedback[lang])
  assert.equal(u.searchParams.size,10)
  for(const k of ['入口','关联内容','角色','语言','上下文']){
    assert.equal(u.searchParams.get('hide_'+k),'1')
    assert.ok(u.searchParams.get('prefill_'+k))
  }
  assert.equal(u.searchParams.get('prefill_入口'),api.feedbackReasons[kind][0])
  assert.equal(u.searchParams.get('prefill_语言'),lang)
  assert.equal(u.searchParams.get('prefill_角色'),'销售专员')
  assert.doesNotMatch(decodeURIComponent(f.url),/PrivateQuery|ExampleSearch|undefined|NaN|问题描述/)
  assert.ok(f.url.length<2000)
  max=Math.max(max,f.url.length)
  const panel=api.feedbackPanel(kind,options,query)
  assert.match(panel,/rel="noopener noreferrer" referrerpolicy="no-referrer"/)
  assert.doesNotMatch(panel,/undefined|NaN|PrivateQuery/)
  if(lang!=='zh')assert.doesNotMatch(panel,/[一-龥]/)
  total++
  return f
 }
 check('ask')
 check('miss',{},'ExampleSearch')
 check('results',{},'12345678')
 for(const text of ['12345678','123 987','555-555','https://example.test','account'+'@'+'host.net','１２３','<b>','๑๒๓'])assert.equal(api.safeSearchTerm(text),'')
 for(const text of ['线索转交','Call failed','수업 변경','đặt lịch','โทรไม่ได้'])assert.ok(api.safeSearchTerm(text))
 for(const guide of Object.keys(pack.guides)){
   location.hash='#g/'+guide
   for(const kind of ['steps','missing'])assert.ok(check(kind,{guide}).display.startsWith(guide))
   if(pack.demos[guide]){
     const n=pack.demos[guide].length,sec=db.seconds[guide]
     for(let i=0;i<=n;i++){
       const f=check('movie',{guide,seconds:i*sec})
       assert.ok(f.note.includes(Math.min(i+1,n)+'/'+n+' · '))
       assert.ok(f.note.includes(pack.demos[guide][Math.min(i,n-1)][1]))
     }
   }
 }
 for(const [issue,item] of pack.issues.entries())for(const branch of ['y','n','u']){
   location.hash='#case/'+issue+'/'+branch
   const f=check('stuck',{issue,branch})
   assert.ok(f.display.startsWith(item[3]))
   assert.ok(f.note.includes(item[4]))
   assert.ok(f.note.endsWith(tr({y:'是',n:'否',u:'不确定'}[branch])))
   check('solved',{issue,branch})
 }
}
console.log('Verified',total,'form previews in five languages. Longest URL',max)
