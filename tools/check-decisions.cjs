const fs = require('node:fs')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const file = process.argv[2] || 'web/index.html'
const source = fs.readFileSync(file, 'utf8')
const DB = JSON.parse(source.match(/const DB=(.*?);<\/script>/)[1])
const code = source.slice(source.indexOf('function caseLink('),source.indexOf('function decisionFocus('))
const normalize = source.slice(source.indexOf('const norm='),source.indexOf('function browse('))
const link = vm.runInNewContext(normalize+'\n'+code+'\ncaseLink',{DB,lang:'zh'})
const rank = vm.runInNewContext(normalize+'\n'+code+'\nq=>Object.values(DB.guides).sort((a,b)=>score(b,q)-score(a,q))[0].id',{DB,lang:'zh'})
const follow = DB.guides['S-03']
for (const key of ['stage','intent']) {
 DB.decisions[key].forEach(([title],index)=>{assert.equal(rank(title),'S-03',title);assert.equal(link(follow,title),'/'+key+'-'+index)})
}
for(const [term, i] of Object.entries({'暂无需求':1,'暂不方便':2,'预算原因':3,'语音信箱':4,'稍后回电':5,'未应答':6,'其他':7,'家长拒绝接听电话':8,'号码错误':9,'无需求':10,'低于4岁':11,'超过13岁／成人':12})){
 assert.equal(rank(term),'S-03',term)
 assert.equal(link(follow,term),'/action-'+i,term)
}
for(const pack of [DB,...Object.values(DB.packs)]) {
 assert.equal(pack.stories.length, 5)
 for(const [ids,...elements] of pack.stories){
  assert.equal(elements.length,8)
  assert.ok(ids.every(id=>pack.guides[id].practice[1]))
 }
}
console.log('Verified 25 stage, intent and reason matches and 5 scenarios per language')
