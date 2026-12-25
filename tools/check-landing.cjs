const fs = require('node:fs')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const source = fs.readFileSync(process.argv[2] || 'web/index.html','utf8')
const base = JSON.parse(source.match(/const DB=(.*?);<\/script>/)[1])
function slice(a,b){
  const start=source.indexOf(a),end=source.indexOf(b,start+1)
  assert.ok(start>=0 && end>start,a)
  return source.slice(start,end)
}
const code = slice('function problemLink(', 'function support(') + slice('const lpURL=', 'const $=q=>') +
  slice('const norm=', 'function browse(') + slice('function problemScore(', 'function solve(') +
  slice('function i18nCall(', '// Scenario content') +
  '\nbindChecklist=()=>{};({landingPage,lpTerms,norm,problemScore,score,lpChecks})'
for(const [lang,pack] of Object.entries({zh:base,...base.packs})){
  const DB={...base,...pack}, main={}, state={launch:{lead:[true]}}
  const app=vm.runInNewContext(code,{DB,lang,main,state,G:pack.guides,issues:pack.issues,icon:()=>'',esc:String,tr:k=>lang==='zh'?k:pack.ui[k]})
  assert.ok(app.lpTerms.test(app.norm('Landing Page')))
  for(const goal of ['lead','pay']){
    app.landingPage(goal)
    const text=main.innerHTML, plan=DB.landing[goal]
    assert.doesNotMatch(text,/undefined|NaN/)
    if(lang!=='zh')assert.doesNotMatch(text,/[一-龥]/)
    assert.equal(app.lpChecks(goal)[0],goal==='lead')
    assert.equal((text.match(/data-check=/g)||[]).length,5)
    for(const [, ...ids] of plan.steps)for(const id of ids)assert.ok(text.includes('#g/'+id+'/lp-'+goal+'"'))
    for(const id of DB.landing.films){
      assert.ok(text.includes('#g/'+id+'/lp-'+goal+'/video'))
      for(const [key,ext] of [['movies','mp4'],['posters','jpg']]){
        const value=DB[key][id]
        if(!value.startsWith('data:'))assert.equal(value,'media/'+(lang==='zh'?'':lang+'/')+id+'.'+ext)
      }
    }
    for(const n of plan.issues){
      assert.ok(text.includes('#case/'+n+'?lp='+goal))
      assert.ok(app.problemScore(pack.issues[n],pack.issues[n][1])>0)
      app.problemScore(pack.issues[n],'Landing Page')
    }
  }
}
console.log('Verified 10 landing-page routes, checklists, localized media and issue links')
