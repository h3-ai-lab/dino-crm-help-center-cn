const vm=require('node:vm'),fs=require('node:fs')
const src=fs.readFileSync(process.argv[2]||'web/index.html','utf8')
const DB=JSON.parse(src.match(/const DB=(.*?);<\/script>/)[1])
const norm=src.slice(src.indexOf('const norm='),src.indexOf('function browse('))
const score=vm.runInNewContext(norm+'\nscore',{DB,lang:'zh'})
let match=0, top3=0
const rows=`G-00 CRM能帮我做什么
G-00 新人第一次用从哪里开始
S-13 我今天先给谁打电话
S-01 怎么领客户
S-03 没人接电话选什么
S-03 家长让我晚点再打
S-03 他说太贵了
S-03 客户说不要再打了
S-10 预约的时间对不上
S-11 负责的老师休假了谁接待
S-05 如何查录音
S-06 一天打了很多电话为什么接通的人少
S-08 这个月还差多少业绩
S-19 Excel名单怎么导入
O-01 家长说已经付过钱了
U-04 已付款课程没到账
O-02 最近怎么这么多付款失败
M-07 尾款怎么收
M-08 直播收款用哪个链接
M-03 广告价格和付款价格不一样
M-14 朋友报名了怎么还没奖励
M-15 发帖奖励到哪了
L-01 landing page
L-05 广告投了怎么知道有没有效果
A-08 新人账号怎么开
A-06 新人打不了电话
A-01 没权限
A-05 谁改了这个客户
U-02 客户是从哪里来的
D-01 为什么注册没变成交少了
D-02 预约少了怎么查
D-03 客单价怎么算
G-00 这个产品有什么用
S-03 我现在没空晚一些打
S-13 今天优先找谁
S-03 响铃没人接听
S-10 预约时差怎么处理
A-06 新同事没法外呼
O-01 用户说他已经付钱
M-07 只付了首款
M-08 给群里发收款码
U-04 买了课没生效
U-02 这个用户来自哪个广告
D-01 付费人数下降
S-06 为何分配不均
S-07 看板空白
D-02 邀约变少
L-05 这次投放的转化如何
A-05 谁动了客户归属
S-05 怎么听通话录音
M-03 折扣怎么没生效
M-14 老带新没收到奖励`.split('\n')
for(const row of rows){
 const id=row.slice(0,4),q=row.slice(5)
 const list=Object.values(DB.guides).map(d=>[score(d,q),d.id]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>x[1])
 if(list[0]===id)match++
 else console.log(row,list.join(','))
 if(list.includes(id))top3++
}
console.log({match,top3,total:rows.length})
const assert=require('node:assert/strict')
assert.equal(match,rows.length)
const journey=src.slice(src.indexOf('const sceneURL='),src.indexOf('function journeyGuide('))
for(const [lang,pack] of Object.entries({zh:DB,...DB.packs})){
 const main={},location={hash:''}
 const render=vm.runInNewContext(journey+'\njourneyPage',{DB:pack,G:pack.guides,main,location,document:{querySelectorAll:()=>[]},icon:()=>'',esc:String,tr:k=>lang==='zh'?k:pack.ui[k]})
 assert.equal(pack.journey.length,6)
 pack.journey.forEach(([ids,correct,label,prompt,a,b,why],n)=>{
  for(const pick of ['','0','1','show']){
    location.hash='#journey/'+n+'/'+pick
    render(n)
    assert.doesNotMatch(main.innerHTML,/undefined|NaN/)
    if(lang!=='zh')assert.doesNotMatch(main.innerHTML,/[一-龥]/)
    assert.equal(main.innerHTML.includes(why),!!pick)
    for(const id of ids)assert.ok(main.innerHTML.includes('#g/'+id+'/j'+n))
  }
 })
}
console.log('Checked 120 interactive scenario views across 5 languages.')
