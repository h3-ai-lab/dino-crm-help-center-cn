// Full-screen, fictional examples. Every target points to the control being described.
module.exports=function({c,box,txt,btn,lbl,tr,ink,mut,purple,white,blue,bg,line,light,teal}) {
 const menu='修改试听课等级 更新跟进 重新分配线索 添加会员时长 维护拉新关系 登记社媒推荐 新建好友推荐 创建专属支付链接 退回公海'.split(' ')
 const tabs={
  系统配置:['角色权限','成员账号','操作日志'],支付监控:['运行概览','厂商对比','失败订单','用户跟进'],
  管理看板:['支付结果','销售跟进','转化总览'],GMV目标与休假:['本月目标','CC本月目标','休假配置'],
  预约承接分配:['分配任务','操作记录','规则设置'],销售中心:['公海','我的跟进','已付费','通话记录'],
  通用支付链接:['全部','收款中','已过期'],支付确认页账号提示:['全部业务线','已开启']
 }
 const sections={管理看板:[],用户管理:['用户列表'],订单管理:['订单中心','支付监控'],销售管理:['销售中心','团队监控','GMV目标与休假','预约承接分配'],营销中心:['渠道管理','SKU 管理','渠道 SKU 价格方案','落地页管理','落地页皮肤管理','短链管理','专属支付链接','通用支付链接','支付确认页账号提示','拉新关系','社媒推荐'],系统管理:['系统配置']}
 const forms={
 'O-02':['支付动态',['订单 ID','支付路线','发生时间','异常环节','支付结果','原因'],['D-2082','DEMO-A','14:36','3DS','待核实','待核实']],
 'M-03':['新建关联',['业务线','渠道名称','时间区间','Product Code','原价','优惠值','规则价格','Promo Code'],['Demo A','DEMO-01','12/01 – 12/31','SKU-01','120','20','100','DEMO20']],
 'M-06':['新建短链',['短链名称','原始链接','分享预览设置','业务线','有效期'],['Demo A','https://example.invalid/demo','预览','Demo A','指定过期时间']],
 'M-08':['新建通用支付链接',['活动','业务线','渠道名称','商品名称','有效期'],['Demo A','Demo A','DEMO-01','SKU-01','12/31']],
 'M-13':['新增落地页',['业务线','渠道类型','渠道名称','页面类型','页面样式','落地页名称','分享预览设置'],['Demo A','KOL','DEMO-01','LP','T-101','Demo A','预览']]
 }
 function header(module,section,tab){
  box(0,0,1600,960,0,bg);box(0,0,240,852,0,'#fbfaff');box(240,0,1360,105,0,white)
  box(20,15,40,40,12,purple);txt('D',40,35,25,white,700,'center')
  txt('Dino AI',73,26,23,ink,700);txt('Dino AI 管理平台',73,52,16,mut)
  let rows=Object.keys(sections).flatMap(k=>[k,...(module===k?sections[k]:[])])
  let target
  rows.forEach((v,j)=>{
    let y=103+j*Math.min(56,724/(rows.length-1)),sub=!Object.hasOwn(sections,v),on=v===module||v===section
    if(on)box(sub?28:10,y-19,sub?198:217,38,8,light)
    if(!sub)box(24,y-7,14,14,4,on?purple:null,on?purple:mut,2)
    txt(v,sub?43:51,y,sub?18:20,on?purple:mut,on?600:500,'left',sub?173:169)
    if(v===section)target=[sub?26:8,y-20,sub?202:221,40]
  })
  for(let z=0;z<3;z++)box(266,21+z*6,21,2,1,mut)
  txt([...new Set(['Dino AI 管理平台',module,section])].map(tr).join('   /   '),311,29,19,mut,500,'left',914)
  txt('简体中文     演示账号',1560,29,18,mut,500,'right',281)
  btn(section,264,55,240,light,purple)
  txt(section==='用户列表'?'用户中心':section,275,155,32,ink,700,'left',920)
  box(272,202,1295,622,17,white)
  let x=301
  for(const t of tabs[section]||[tab]){
   const w=Math.min(260,Math.max(112,tr(t).length*12+33,tr(t).length<9?165:0))
   txt(t,x,244,21,t===tab?purple:mut,t===tab?700:500,'left',w-21)
   if(t===tab){
    box(x,270,Math.min(w-20,c.measureText(tr(t)).width),4,1,purple)
    if(tabs[section])target=[x-12,217,w-2,59]
   }
   x+=w
  }
  box(299,276,1240,1,0,line)
  return target
 }
 function dialog(id,i,t){
   let [title,keys,vals]=forms[id]
   box(240,0,1360,852,0,'#22154355')
   let h=90+Math.ceil(keys.length/2)*133, y=470-h/2
   box(427,y,1000,h,18,white)
   txt(title,469,y+44,26,ink,700);txt('×',1371,y+44,28,mut)
   let focus
   const seq=id==='M-13'&&i===1?[0,1,2,3,4]:id==='M-13'?[5,6]:id==='M-03'?[0,1,2,3,5,6]:id==='O-02'?[1,2,4,5]:[0,1,3,4]
   let active=seq[Math.min(seq.length-1,Math.floor(t/5.3*seq.length))]
   keys.forEach((key,n)=>{
     const x=468+n%2*475,top=y+100+Math.floor(n/2)*133
     txt(key,x,top,19,ink,600,'left',417)
     let value=vals[n]
     if(id==='M-13'&&i===1&&n>active)value='请选择'
     lbl(value,x,top+19,435)
     if(n===active)focus=[x-10,top-21,455,98]
   })
   return focus
 }
 function dashboard(id,cols,values,i,t){
    let n=cols.length,w=1210/n,focus
    const x=312, y=460
    if(id==='D-01'){
      txt('注册批次转化漏斗',310,400,21,ink,600)
      cols.forEach((k,j)=>{
        const size=78+99*Number(values[j])/Number(values[0]),next=j===n-1?size-8:78+99*Number(values[j+1])/Number(values[0])
        let a=x+w*j
        c.fillStyle=['#5632a4','#6543b4','#7555c3','#6375ce','#3482ad','#188681'][j]
        c.beginPath();c.moveTo(a,563-size/2);c.lineTo(a+w-3,563-next/2);c.lineTo(a+w-3,563+next/2);c.lineTo(a,563+size/2);c.fill()
        txt(k,a+w/2,449,18,ink,600,'center',w-12)
        txt(values[j],a+w/2,561,30,white,700,'center')
      })
      box(303,714,1226,83,12,bg);txt('转化明细',328,755,22,ink,600)
      btn('不再细分',1248,734,240,white,purple)
      return [1235,724,266,64]
    }
    if(id==='D-02'){
      txt('当前状态',310,419,20,ink,600);txt('所选期间',x+w*3,419,20,ink,600)
    }
    cols.forEach((v,k)=>{
      const a=x+k*w
      box(a,y,w-13,121,12,k>=3?'#e8f8f4':light)
      txt(v,a+17,y+29,18,mut,500,'left',w-43)
      txt(values[k],a+17,y+79,31,k>=3?teal:purple,700,'left',w-36)
    })
    const other=id==='D-02'?['跟进情况','已预约','未出勤','咨询已完成']:id==='S-06'?['首跟 CC','承接量','首次外呼线索数','首次接通线索数']:['支付日期','结清订单数','结清用户数','实收金额']
    const records=id==='D-02'?['CC-01','46','8','33']:id==='S-06'?values:['12/25','20','16','2400']
    box(310,625,1201,50,6,bg)
    other.forEach((v,k)=>{txt(v,330+298*k,650,19,mut,600,'left',273);txt(records[k],330+298*k,716,22,ink,600)})
    if(id==='D-02')return [311,617,1198,135]
    let a=id==='D-03'?(t<2?0:3):1
    return [x+a*w-6,y-6,w*(id==='D-03'?2:3)-2,133]
 }
 const editor=require('./lp-scene.cjs')({box,txt,btn,ink,mut,purple,white,teal,light,line,tr})
 return function paintScene(row,i,t){
    const [id,module,section,tab,kind,filterText,colText,valText,positions]=row
    if(kind==='lp'){header(module,section,tab);return editor(id,i,t)}
    const [a,b,d]=positions.split(',').map(Number)
    const filters=filterText.split(','),cols=colText.split(','),vals=valText.split(',')
    if(id==='M-11'&&i===2)return paintScene(require('fs').readFileSync('content/scenes.txt','utf8').split('\n').find(x=>x.startsWith('M-15|')).split('|'),0,t)
    let target=header(module,section,id==='S-18'&&i===2&&t>=3?'规则设置':tab)
    if(kind==='form')btn(forms[id][0],1299,132,246)
    const bulk=kind==='bulk',menuOn=kind==='menu',colsOn=kind==='columns',queue=kind==='queues'
    const boxW=335
    if(kind!=='plain'){
      filters.forEach((v,j)=>{
       let x=308+j*boxW,k=cols.indexOf(v),value=vals[k]
       let text=v
       if(i&&j===a&&value&&t>1.3)text=tr(v)+'   '+tr(value)
       lbl(text,x,306,boxW-17)
       if(j===a&&i===1)target=[x-5,300,boxW-7,57]
      })
      btn('查询',1324,306,94);btn('重置',1428,306,99,white,purple)
    }
    if(id==='S-18'&&i===2&&t>=3){
      box(305,388,1226,56,7,bg)
      ;['当前 CC','所属团队','权重'].forEach((v,j)=>{txt(v,345+j*390,416,20,mut,600);txt(['CC-01','A','40%'][j],345+j*390,497,23,ink,600);txt(['CC-02','A','60%'][j],345+j*390,577,23,ink,600)})
      return [1099,383,266,231]
    }
    if(['funnel','stats'].includes(kind)){
      const end=dashboard(id,cols,vals,i,t)
      if(i===2)target=end
      else if(i===1&&t>2.7)target=id==='D-01'?[306,429,1220,259]:[305,448,id==='S-06'?1216:710,144]
      return target
    }
    if(queue){
     ;['全部','体验课已完课 · 待付费','体验课未完成 · 待跟进','今日预约 · 待到课','预约未到课 · 待改期','今日新注册高意向 · 待接通','已接通 · 未预约','历史未联系线索 · 待接通'].forEach((q,j)=>{
      const x=303+j%4*309,y=380+Math.floor(j/4)*53
      box(x,y,299,42,9,j?bg:light)
      txt((j?'P'+(j-1)+'   ':'')+tr(q),x+10,y+21,17,j?mut:purple,600,'left',280)
      if(i&&j===(i===1?1:5)+Math.min(i===1?3:2,Math.floor(t/1.5)))target=[x-3,y-3,305,48]
     })
    }
    const top=kind==='plain'?326:queue?507:bulk?471:colsOn||id==='O-01'?452:401
    const w=(1224-(bulk?46:0))/cols.length
    if(bulk){
     const active=i===2&&t>1
     if(id==='U-03')txt('选择本页可领取线索（最多 50 条）',307,408,19,ink,500,'left',530)
     if(active)txt('已选 2 条',id==='U-03'?891:313,408,20,purple,600)
     if(id==='S-15')btn('批量退回公海',1022,386,238,white,mut)
     btn(id==='U-03'?'批量领取':'批量分配',1292,386,221,light,purple)
     if(i===2)target=t<2.5?[302,518,82,183]:[id==='U-03'?861:308,370,id==='U-03'?668:1219,81]
    }
    if(colsOn||id==='O-01')txt(colsOn?'▸ 高级筛选':'更多筛选',313,401,19,purple)
    if(colsOn)btn('自定义列',1345,378,175,white,purple)
    box(303,top,1228,57,6,'#efedf5')
    const foot=id==='A-01'?2:kind==='plain'?3:queue?2:bulk?3:i&&cols.includes(filters[a])&&/ID|号|码/.test(filters[a])?1:4
    for(let j=0;j<foot;j++){
     let y=top+102+j*84
     if(y>793)break
     if(!j||bulk&&j===1&&i===2)box(304,y-41,1225,81,5,'#f8f7ff')
     box(307,y+41,1212,1,0,line)
     if(bulk){
       let checked=i===2&&t>1&&j<2
       box(319,y-10,20,20,4,checked?purple:white,checked?purple:mut)
       if(checked){c.strokeStyle=white;c.lineWidth=2;c.beginPath();c.moveTo(322,y);c.lineTo(327,y+5);c.lineTo(335,y-5);c.stroke()}
     }
     cols.forEach((v,k)=>{
       const x=317+w*k+(bulk?46:0)
       if(!j)txt(v,x,top+28,18,mut,600,'left',w-20)
       let val=vals[k]
       if(j>0&&v!=='会员'&&val!=='—')val=val.replace(/(\d+)$/,m=>String(+m+j).padStart(m.length,'0')).replace('Demo A','Demo '+String.fromCharCode(65+j))
       if(j>0&&['原价','实付金额','币种','时间区间','规则价格','优惠值','有效期','休假天数','本月目标','本月实收 GMV','休假区间','更新时间','注册时间','最近失败','最近联系','发生时间','操作时间','提交时间','状态','账号状态','今日线索分配资格'].includes(v))val=vals[k]
       if(j>0&&id==='A-01')val=['销售组长','团队监控','所属团队','2','查看权限'][k]
       if(j>0&&id==='S-08')val=['CC-0'+(j+1),'10000',String(7500-j*500),(75-j*5)+'%','USD','已开启'][k]
       if(j>0&&id==='S-17')val=['CC-0'+(j+1),'B','1','12/28','待核实'][k]
       if(id==='A-01'&&j>0&&k===0)val=j===1?'销售组长':'—'
       if(v==='操作'||v==='查看详情')btn(val,x-6,y-21,w-20,light,purple)
       else txt(val,x,y,19,k?ink:purple,500,'left',w-21)
     })
    }
    const cell=j=>[307+(bulk?46:0)+j*w,top-5,w-5,145]
    if(i===1&&(t>2.9||kind==='plain')&&!queue)target=cell(b)
    if(i===2&&!queue&&!bulk)target=cell(d)
    if(id==='O-01'&&i===2)target=[718,448,812,147]
    if(id==='U-02'&&i===2&&t<3)target=[789,396,494,148]
    if(id==='M-04'&&i===2)target=[1115,396,411,148]
    if(id==='S-17'&&i===2)target=[1038,396,490,148]
    if(colsOn&&i===2){
      target=[1336,370,196,60]
      if(t>1.8){
        box(1160,426,364,320,13,white,line,2)
        cols.forEach((v,j)=>{box(1185,447+j*59,17,17,3,j===4?white:purple,purple);txt(v,1220,456+j*59,18,ink,500,'left',280)})
        target=[1172,668,335,52]
      }
    }
    if(menuOn&&i){
      if(i===1&&t<1.6)return cell(4)
      box(1190,210,338,494,13,white,line,2)
      menu.forEach((v,j)=>{
        let y=248+j*51
        if(j===(i===1?b:d)){target=[1199,y-22,318,44];box(...target,6,light)}
        txt(v,1223,y,19,j===(i===1?b:d)?purple:ink,500,'left',280)
      })
    }
    if(forms[id]&&(i===2||id==='M-13'&&i===1&&t>1.1)){
      if(id==='M-13'&&i===2||t>1)return dialog(id,i,t)
      return id==='O-02'?cell(4):[1289,123,267,61]
    }
    return target
 }
}
