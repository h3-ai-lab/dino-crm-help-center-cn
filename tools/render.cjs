const fs=require('fs'),{createCanvas,GlobalFonts}=require('@napi-rs/canvas'),{spawn}=require('child_process'),demos=JSON.parse(fs.readFileSync('content/demos.json'))
if(process.env.PF)GlobalFonts.registerFromPath(process.env.PF,'Ping')
const ffmpeg=process.env.FFMPEG||'ffmpeg'
const lang=process.env.LANG_ID||'zh', idx=['zh','en','ko','th','vi'].indexOf(lang)
if(idx<0) throw Error(lang)
const dir='src/media/'+(idx?lang+'/':'')
fs.mkdirSync(dir,{recursive:true})
if(process.env.TEXT_FONT)GlobalFonts.registerFromPath(process.env.TEXT_FONT,'HelpFont')
const lines=name=>fs.readFileSync('content/i18n/'+name+'.txt','utf8').trim().split(/\r?\n/).map(r=>r.split('|'))
const scenes=Object.fromEntries(fs.readFileSync('content/scenes.txt','utf8').trim().split(/\r?\n/).map(s=>s.split('|')).map(s=>[s[0],s]))
for(const id of ['L-02','L-03'])scenes[id]=[id,'营销中心','落地页皮肤管理','新建皮肤','lp']
const dictionary=new Map([...lines('video'),...lines('fields')].map(r=>[r[0],r[idx]])),captions={}
if(idx)for(const r of lines('steps'))(captions[r[0]]??=[]).push(r[idx].split(':')[1])
function tr(t){
 if(!idx||!/[一-龥]/.test(t))return t
 if(dictionary.has(t))return dictionary.get(t)
 let v=t.replace(/^(P[0-6] +)?(.+?)( \d+)?$/,(_,a,b,c)=>(a||'')+(dictionary.get(b)||b)+(c||''))
 if(/^\d+ 条$/.test(t))v=t.split(' ')[0]+' '+dictionary.get('条')
 if(/[一-龥]/.test(v))throw Error('Missing '+t)
 return v
}
const cv=createCanvas(1600,960),c=cv.getContext('2d'),ink='#202235',mut='#66677b',purple='#623bb4',light='#f1edfc',line='#e3dfed',white='#fff',bg='#f6f4fa',blue='#2d66c5',teal='#007961'
function box(x,y,w,h,r,col,st,l=1){c.beginPath();c.roundRect(x,y,w,h,r);if(col){c.fillStyle=col;c.fill()}if(st){c.strokeStyle=st;c.lineWidth=l;c.stroke()}}
function txt(t,x,y,s=20,col=ink,b=500,a='left',max=1600){
 if(![400,500,600,700].includes(b)||s<14||s>40||!t)throw Error('type: '+t)
 t=tr(t).replace('▸ ','+ ').replace('＋ ','+ ');c.fillStyle=col;c.textBaseline='middle';c.textAlign=a;c.font=b+' '+s+'px '+(idx?'HelpFont, Arial, "Apple SD Gothic Neo", Thonburi':'Ping, "Hiragino Sans GB", Arial')
 let m=c.measureText(t).width
 if(m>max){
  const size=Math.max(14,Math.floor(s*max/m))
  c.font=c.font.replace(/\d+px/,size+'px')
  m=c.measureText(t).width
  if(m>max*1.25)throw Error(t+' too wide: '+m+' / '+max)
 }
 c.fillText(t,x,y,max)
}
function btn(t,x,y,w,col=purple,fg=white){box(x,y,w,42,8,col,col===white?line:null,1.5);txt(t,x+w/2,y+20,19,fg,600,'center',w-8)}
function lbl(t,x,y,w){box(x,y,w,44,7,white,line,1.5);txt(t,x+14,y+22,18,mut,500,'left',w-16)}
const paintScene=require('./scene.cjs')({c,box,txt,btn,lbl,tr,ink,mut,purple,white,blue,bg,line,light,teal})
function paint(id,i,t){
 const rows=demos[id],[tab,name,tip]=rows[i],market=id==='M-01',calls=tab==='通话记录',pool=tab==='公海'||tab==='销售中心',follow=!calls&&!pool,model=market?'营销中心':'销售管理',section=market?'渠道管理':'销售中心'
 const toggle=(id==='S-03'&&i===1)||(id==='M-07'&&i===2),dialog=tab==='手动跟进'||tab==='预约日历'
 let target
 if(scenes[id])target=paintScene(scenes[id],i,t)
 else{
 box(0,0,1600,960,0,bg)
 box(0,0,215,852,0,'#fbfaff');box(215,0,1385,102,0,white)
 box(0,0,214,72,0,'#faf9fd');box(19,18,36,36,10,purple);txt('D',37,36,24,white,700,'center')
 txt('Dino AI',68,26,23,ink,700);txt('Dino AI 管理平台',68,53,16,mut)
 let list=['管理看板','用户管理','订单管理','销售管理',...(!market?['销售中心','团队监控','GMV目标与休假','预约承接分配']:[]),'营销中心',...(market?['渠道管理','SKU 管理','渠道 SKU 价格方案','落地页管理','落地页皮肤管理','短链管理','专属支付链接','通用支付链接','支付确认页账号提示','拉新关系','社媒推荐']:[]),'系统管理']
 list.forEach((v,j)=>{let y=96+j*(market?43:52),sub=market?j>4&&j<16:j>3&&j<8,a=v===model||v===section
 if(a)box(sub?25:9,y-19,sub?180:196,39,8,light)
 if(!sub)box(23,y-7,14,14,3,a?purple:null,a?purple:mut,2)
 txt(v,sub?39:50,y,sub?17:20,a?purple:mut,a?600:500,'left',sub?160:152)
 if(v===section&&market&&i===0)target=[23,y-20,181,40]})
 for(let z=0;z<3;z++)box(241,21+z*6,20,2,1,mut);txt([tr('Dino AI 管理平台'),tr(model),tr(section)].join('   /   '),285,28,18,mut,500,'left',425)
 if(!market){box(720,6,605,45,10,'#f8f8fd',line);txt('今日      分配      拨打率      接通率      约课率      通时      成交      GMV',740,29,17,mut,500,'left',565)}
 txt('简体中文     演示账号',1575,28,18,mut,500,'right',233);btn(section,240,58,207,light,purple)
 txt(section,247,150,32,ink,700)
 if(market)btn('＋ 新增渠道',1408,128,148);else btn('预约日历',1427,128,128,blue)
 box(244,201,1312,622,15,white)
 if(!market){
 const tabs=['公海','我的跟进','已付费','通话记录'],sel=calls?3:pool?0:1
 tabs.forEach((k,j)=>{const x=[277,395,548,676][j];txt(k,x,242,22,j===sel?purple:mut,j===sel?700:500,'left',[99,138,107,150][j]);if(j===sel)box(x,267,Math.min([99,138,107,150][j],c.measureText(tr(k)).width),4,2,purple)})
 box(274,272,1249,1,0,line)
 if(follow){const queue=['全部','体验课已完课 · 待付费','体验课未完成 · 待跟进','今日预约 · 待到课','预约未到课 · 待改期','今日新注册高意向 · 待接通','已接通 · 未预约','历史未联系线索 · 待接通']
 queue.forEach((q,j)=>{let x=275+j%4*311,y=291+Math.floor(j/4)*49;box(x,y,296,40,8,j?bg:light);txt((j?'P'+(j-1)+'   ':'')+q,x+13,y+20,17,j?mut:purple,j?500:600,'left',272)})}
 const y=follow?404:298
 if(calls){lbl('搜索用户 ID、姓名、登录账号或主叫号码',276,y,433);lbl('开始时间',730,y,220);lbl('结束时间',966,y,220);btn('导出',1207,y,80);btn('导出任务',1300,y,118,white,mut);btn('重置',1431,y,87,white,purple)}
 else{lbl(id==='S-01'&&i>0?'3802':'搜索手机号 / 用户ID / 姓名',276,y,340);lbl('用户状态',632,y,177);lbl('跟进阶段',826,y,193);lbl('注册时间',1034,y,180);lbl('时间区间',1231,y,287)
 txt('▸ 高级筛选',278,y+71,18);btn('查询',277,y+95,83);btn('导入',375,y+95,83,white,ink);btn('导出',474,y+95,83,white,ink);btn('分配与掉库设置',573,y+95,181,white,ink);txt('重置',777,y+117,19,purple)
 txt('已选 0 条        批量分配        批量退回公海',278,y+175,18,mut);btn('自定义列',1390,y+153,128,white,ink)}
 }else{lbl('业务线',270,228,173);lbl('渠道名称 / 渠道码',459,228,340);lbl('渠道类型',815,228,218);lbl('投放平台',1050,228,210);txt('重置筛选',1284,251,19,purple)}
 let top=market?303:calls?388:follow?609:504
 const cols=market?['业务线','渠道名称','渠道码','渠道类型','已创建落地页','操作']:calls?['起呼时间','用户 ID','姓名','通话结果','时长','录音','文字稿','本次跟进记录']:['用户ID','学生姓名','用户状态','当前 CC','当前跟进阶段','销售咨询预约（CC）','操作']
 const xs=market?[295,481,757,1003,1206,1432]:calls?[288,480,614,775,925,1046,1164,1327]:[294,422,568,738,883,1055,1361]
 box(272,top,1254,54,6,'#f1eef6')
 cols.forEach((v,j)=>txt(v,xs[j],top+27,18,mut,600,'left',(xs[j+1]||1525)-xs[j]-12))
 let fy=top+99
 for(let j=0;j<(market?5:calls?4:pool?3:2);j++){
 const y=fy+j*82,idv=3802+j
 if(j===0)box(272,y-38,1254,76,5,'#faf9ff')
 const vals=market?['示例业务线','示例渠道 '+(j+1),'DEMO-0'+(j+1),'KOL',j+' 条','编辑']:calls?['12/25  14:3'+j,''+idv,'学员 '+(j+1),j?'未接通':'已接通',j?'00:00':'02:16',j?'—':'录音',j?'—':'文字稿',j?'—':'回访安排']:[''+idv,'学员 '+(j+1),'未付费',pool?'—':'本人',pool?'—':id==='S-09'?'已预约':'待跟进',id==='S-09'?'周五 15:00':'未预约']
 vals.forEach((v,k)=>txt(v,xs[k],y,19,k===0||v==='编辑'?purple:ink,500,'left',(xs[k+1]||1525)-xs[k]-12))
 if(!market&&!calls){if(pool)btn('领取',1377,y-21,92,light,purple);else if(id==='S-09'&&j===0)btn('创建 Lark 会议',1329,y-21,182,light,purple);else{btn('拨号',1332,y-21,81,light,purple);btn('更多',1424,y-21,82,white,purple)}}
 box(272,y+40,1254,1,0,line)}
 if(market){if(i)target=[[0],[456,225,348,51],[748,311,202,125],[1403,124,157,50]][i]}
 else if(id==='S-01')target=[[264,214,112,61],[270,388,96,53],[1370,575,106,55],[726,609,125,133]][i]
 else if(id==='S-02')target=[[266,282,1267,105],[1324,680,98,56],[661,214,173,61],[752,383,761,141]][i]
 else if(id==='S-05')target=[[661,214,173,61],[269,292,449,55],[762,383,506,141]][i]
 else if(id==='S-09')target=[[281,610,269,137],[1044,610,201,137],[1321,680,195,56]][i]
 else if(id==='S-10')target=[1420,122,142,55]
 else target=id==='M-07'&&i===0?[281,610,268,137]:[1417,680,94,56]
 if(toggle){
 let items=['修改试听课等级','更新跟进','重新分配线索','添加会员时长','维护拉新关系','登记社媒推荐','新建好友推荐','创建专属支付链接','退回公海']
 c.save();c.shadowColor='#14132c38';c.shadowBlur=28;box(1228,235,280,436,12,white,line);c.restore()
 items.forEach((v,j)=>{let y=267+j*46,active=j===(id==='S-03'?1:7);if(active){target=[1237,y-22,262,44];box(...target,6,light)}txt(v,1260,y,20,active?purple:ink,500,'left',234)})}
 if(dialog){
 box(215,0,1385,852,0,'#2d254548')
 if(tab==='手动跟进'){
 box(650,95,922,726,20,white);txt(tab,697,151,30,ink,700);txt('×',1514,152,30,mut)
 txt('用户 ID     3802      /      学员 1',697,210,20,mut)
 txt('* 下一步操作',701,287,23,ink,600);lbl('请选择',705,314,808);txt('购买意向',701,408,22);lbl('请选择',705,435,808);txt('跟进说明',701,525,22);box(705,552,808,122,10,white,line,2);if(i===3)txt('客户希望周五下午回访。',726,583,20,mut)
 btn('取消',1291,736,98,white,ink);btn('保存',1401,736,111,'#ddd8ea',mut);target=i===2?[693,257,835,115]:[695,502,830,180]
 }else{
 box(296,100,1239,700,18,white);txt('预约日历',340,156,29,ink,700);txt('×',1470,152,30,mut)
 txt('业务线',343,229,19,ink,500,'left',157);lbl('示例业务线',507,207,169);txt('查看范围',699,227,19,ink,500,'left',120);btn('本人',829,206,97,light,purple);btn('按组查看',942,206,151,white,ink);btn('自选成员',1108,206,155,white,ink)
 txt('‹      12 月 25 日      ›',345,307,22,ink,500,'left',230);btn('今天',600,286,105,white,ink);txt('浏览器时区   ·   Asia/Shanghai   ·   GMT+0800',762,305,20,mut)
 ;['全部','出勤','休假'].forEach((v,k)=>btn(v,343+k*116,367,100,k?white:light,k?mut:purple))
 box(342,449,1144,58,6,bg);txt('时间',366,478,19);txt('本人',938,478,19)
 for(let j=0;j<4;j++){box(342,510+j*65,1144,1,0,line);txt(13+j+':00',365,542+j*65,19,mut)}
 box(550,644,897,59,8,'#d9f6ef');txt('15:00 – 15:30     学员 1',577,675,21,teal,600)
 target=[[0],[333,192,945,74],[334,271,1076,72],[333,356,360,65]][i]}}
 }
 const [x,y,w,h]=target
 const k=Math.min(1,t/(scenes[id]?1.1:1.9));const f=k*k*(3-2*k)
 const cx=485+(x+w*.72-485)*f,cy=196+(y+h*.73-196)*f
 box(x,y,w,h,10,'#ffb3000c','#ee8500',5)
 c.save();c.translate(cx,cy)
 if(t>2&&t<2.8){c.save();c.globalAlpha=1-(t-2)/.8;c.beginPath();c.arc(0,0,15+(t-2)*60,0,7);c.strokeStyle='#ff8e00';c.lineWidth=6;c.stroke();c.restore()}
 c.beginPath();[[0,0],[4,42],[15,32],[25,50],[33,45],[23,28],[38,27]].forEach(([u,v],j)=>j?c.lineTo(u,v):c.moveTo(u,v));c.closePath();c.fillStyle=ink;c.fill();c.strokeStyle='#fff';c.lineWidth=3;c.lineJoin='round';c.stroke();c.restore()
 box(0,852,1600,108,0,'#103a38');txt((i+1)+' / '+rows.length,39,894,31,'#80e6c6',700)
 const caption=idx?captions[id][i]:tip
 if(scenes[id]){
   c.font='600 24px '+(idx?'HelpFont, Arial':'Ping')
   const tokens=[...new Intl.Segmenter(lang,{granularity:'word'}).segment(caption)].map(v=>v.segment)
   const parts=['']
   for(const q of tokens){
     if(c.measureText(parts.at(-1)+q).width>1095)parts.push('')
     parts[parts.length-1]+=q
   }
   if(parts.length>2)throw Error(id+' caption length '+caption)
   parts.forEach((s,j)=>txt(s.trim(),144,parts.length===1?896:880+34*j,24,white,600,'left',1110))
 }else txt(caption,151,894,30,white,600,'left',1140);
 txt('全页示意 · 虚构数据',1560,895,20,'#b1dace',500,'right',245)
 const wid=1520/rows.length;rows.forEach((_,j)=>{box(40+j*wid,941,wid-10,6,3,'#436963');if(i>=j)box(40+j*wid,941,(wid-10)*(i>j?1:t/(scenes[id]?6:4)),6,3,'#80e6c6')})
}
async function generate(id){
 const enc=spawn(ffmpeg,['-y','-loglevel','error','-f','rawvideo','-pixel_format','rgba','-video_size','1600x960','-framerate',scenes[id]?'10':'15','-i','-','-pix_fmt','yuv420p','-preset','veryfast','-threads','3','-c:v','libx264','-crf',scenes[id]?'20':'17','-movflags','+faststart',dir+id+'.mp4'],{stdio:['pipe','ignore','inherit']})
 let finish=new Promise((r,j)=>enc.on('error',j).on('exit',code=>code===0?r():j(new Error('ffmpeg: '+code))))
 for(let i=0;i<demos[id].length;i++)for(let n=0;n<60;n++){paint(id,i,n/(scenes[id]?10:15));if(!enc.stdin.write(Buffer.from(cv.data())))await new Promise(r=>enc.stdin.once('drain',r))}
 enc.stdin.end();await finish;console.log(id,'ok')
}
async function go(){
 const chosen=process.argv.slice(2)
 for(const id of chosen.length?chosen:Object.keys(demos)){
   if(process.env.SKIP_RENDERED&&fs.existsSync(dir+id+'.jpg'))continue
   if(!Object.hasOwn(demos,id)) throw Error('Unknown demo')
   for(let i=0;i<demos[id].length;i++){
     if(scenes[id])for(const moment of [0.5,1.9,3.5,5.8])paint(id,i,moment)
     paint(id,i,scenes[id]?4.4:3)
     if(process.env.SAMPLE_DIR) fs.writeFileSync(process.env.SAMPLE_DIR+'/'+lang+'-'+id+'-'+i+'.jpg',cv.toBuffer('image/jpeg',86))
   }
   if(process.env.CHECK_ONLY)continue
   await generate(id)
   require('child_process').execFileSync(ffmpeg,['-v','error','-y','-ss',['S-04','M-10','S-16'].includes(id)?'16.4':['M-11','S-13','M-13','U-03','O-02','A-01','M-03'].includes(id)?(id==='M-11'?'10.5':'16.4'):'2.9','-i',dir+id+'.mp4','-frames:v','1','-vf','scale=720:-2','-q:v','3',dir+id+'.jpg'])
 }
}
go().catch(e=>{console.error(e);process.exitCode=1})
