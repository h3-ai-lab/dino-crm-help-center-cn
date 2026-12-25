// Draw the editor in its full application frame, using example data only.
module.exports=({box,txt,btn,ink,mut,purple,white,teal,light,line,tr})=>(id,i,t)=>{
 const registration=id==='L-02'
 const step=registration?(i===0?0:1):[2,4,5,6][i]
 const letters=['基本配置','注册配置','前置图','后置图','SEO','预览','保存与提交']
 box(266,123,1310,60,0,'#f6f4fa')
 txt('新建皮肤',284,154,30,ink,700)
 btn('草稿',586,134,144,light,purple)
 box(284,208,1270,608,0,white)
 letters.forEach((s,j)=>{
  const x=303+j*178
  box(x,229,167,45,9,j===step?purple:light)
  txt((j+1)+'   '+tr(s),x+83,252,18,j===step?white:purple,600,'center',151)
 })
 const x=315
 function field(k,v,y,active=false){
  txt(k,x,y+25,20,mut,600,'left',246)
  box(576,y,597,52,8,white,active?purple:line,2)
  txt(v,599,y+26,21,active?purple:ink,600,'left',548)
 }
 const pay=registration&&i===0
 if(pay){
  field('业务线','Demo A',319)
  field('皮肤名称','Weekend · 01',410)
  field('页面类型','获客落地页',501,true)
  field('后续交互页面','下载 App 弹窗',592)
 }else if(registration&&i<3){
  field('手机号注册','使用',311,i===1)
  field('是否验证','有验证',395,i===1)
  field('其他字段','新增字段',479,i===2)
  field('三方登录','Google     Apple     Facebook',563)
  field('登录区样式和顺序','表单优先',647)
 }else if(registration){
  field('登录区样式和顺序','表单优先',316)
  field('注册表单标题','周末体验课',414)
  field('注册按钮文案','立即开始',512,true)
  btn('立即开始',576,614,282)
 }else if(i===0){
  field('前置图','01    /    hero.webp',315,true)
  field('图片描述','周末体验课',400)
  field('后置图','02    /    schedule.webp',523)
  field('图片描述','了解课程安排',608)
 }else{
  field('SEO 主标题','周末体验课',315,i===1)
  field('SEO 副标题','了解课程安排',410,i===1)
  field('分享图片','share.webp    ·    180 KB',505)
  field('皮肤名称','Weekend · 01',600)
 }
 // Preview of an example phone, alongside the full editor.
 box(1242,311,251,385,26,'#193638')
 box(1250,319,235,369,21,white)
 box(1259,331,217,112,14,'#d6f3e7')
 txt('Dino',1367,365,30,teal,700,'center')
 txt('周末体验课',1367,411,19,ink,600,'center',207)
 box(1268,468,199,39,8,white,line,2)
 txt('+00   — — — —',1367,488,17,mut,500,'center')
 btn('立即开始',1268,521,199,teal,white)
 box(1268,587,199,72,10,light)
 txt('了解课程安排',1367,623,18,purple,600,'center',178)
 box(300,731,1236,1,0,line)
 btn('全页预览',895,752,207,white,purple)
 btn('暂时保存',1118,752,195,light,purple)
 btn('提交',1331,752,184)
 return (registration?[[565,490,618,74],[305,301,882,158],[305,470,882,70],[305,501,882,75]]:[[302,302,887,170],[305,304,883,172],[887,744,222,58],[1110,744,211,58]])[i]
}
