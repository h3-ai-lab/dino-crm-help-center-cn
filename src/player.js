let releaseFilm=()=>{}
function loadFilm(v,src){
 let objectURL
 const abort=new AbortController()
 releaseFilm=()=>{
  abort.abort()
  v.pause()
  if(objectURL)URL.revokeObjectURL(objectURL)
  releaseFilm=()=>{}
 }
 if(src.startsWith('data:')){v.src=src;return}
 // A local static server may not support range requests. A blob supports seeking everywhere.
 fetch(src,{signal:abort.signal}).then(r=>{
   if(!r.ok)throw Error(r.status)
   return r.blob()
 }).then(blob=>{
   if(abort.signal.aborted||!v.isConnected)return
   objectURL=URL.createObjectURL(blob)
   v.src=objectURL
 }).catch(()=>{if(!abort.signal.aborted)v.src=src})
}
function player(d,steps){
const sec=DB.seconds[d.id]
return '<div class="player"><div class="moviehead"><b>'+icon('CirclePlay')+' '+tr('全页操作示意')+'</b><small>'+tr('虚构数据 · 非实机录屏')+'</small></div><div class="screen"><video aria-label="'+d.title+' '+tr('全页操作示意')+'" poster="'+DB.posters[d.id]+'" playsinline preload="auto"  muted></video><button id="glass" aria-label="'+tr('播放演示')+'">'+icon('Play',26)+'</button><div class="controls"><button id="play" aria-label="'+tr('播放')+'">'+icon('Play')+'</button><span id="timer">0:00</span><input type="range" min="0" value="0" step="0.1" max="'+steps.length*sec+'" aria-label="'+tr('播放进度')+'"><span>0:'+steps.length*sec+'</span><button id="speed" aria-label="'+tr('切换速度')+'">1×</button><button id="full" aria-label="'+tr('全屏')+'">'+icon('Maximize2')+'</button></div></div><div id="caption"></div><div class="chapters">'+steps.map((s,i)=>'<button data-jump="'+i+'"><small>00:'+String(i*sec).padStart(2,'0')+'</small>'+s[1]+'</button>').join('')+'</div>'+feedbackButton('movie','反馈这段演示','fb-movie')+'</div>'
}
function initPlayer(steps,id){
 const sec=DB.seconds[id]
 const v=$('video'),play=$('#play'),slider=$('.controls input'),glass=$('#glass')
 let pending=null,autoplay=false
 const seek=pos=>{
   if(v.readyState<1){pending=pos;v.dataset.position=String(pos)}
   else{v.currentTime=pos;pending=null;delete v.dataset.position}
 }
 const update=()=>{if(!v.isConnected)return;
 const at=pending??v.currentTime
 let index=Math.min(steps.length-1,Math.floor(at/sec))
 $('#timer').textContent='0:'+String(Math.floor(at)).padStart(2,'0')
 slider.value=at;$('#caption').textContent=tr('第')+' '+(index+1)+' '+tr('步')+'　'+steps[index][2]
 document.querySelectorAll('[data-jump]').forEach((el,i)=>el.classList.toggle('now',i===index))
 let label=v.ended?tr('重新播放'):v.paused?tr('播放'):tr('暂停')
 play.innerHTML=icon(v.ended?'RotateCcw':v.paused?'Play':'Pause');play.setAttribute('aria-label',label)
 glass.hidden=!v.paused||at>0
 }
 v.onerror=()=>toast(tr('当前设备无法播放，请查看下方的操作步骤'));const toggle=()=>{if(!v.readyState){autoplay=!autoplay;return}if(v.paused){if(v.ended)v.currentTime=0;v.play().catch(()=>toast(tr('当前设备无法播放，请查看下方的操作步骤')))}else v.pause()}
 play.onclick=glass.onclick=v.onclick=toggle
 slider.oninput=()=>{seek(+slider.value);update()}
 $('#speed').onclick=e=>{let rates=[1,1.25,1.5,2,0.75,0.5];v.playbackRate=rates[(rates.indexOf(v.playbackRate)+1)%rates.length];e.currentTarget.textContent=v.playbackRate+'×'}
 $('#full').onclick=async()=>{let el=$('.screen');if(document.fullscreenElement)return document.exitFullscreen();try{await el.requestFullscreen()}catch{if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();else el.classList.toggle('big')}}
 for(const k of ['timeupdate','play','pause','ended','seeked','loadedmetadata'])v.addEventListener(k,update)
 document.querySelectorAll('[data-jump]').forEach((b,i)=>b.onclick=()=>{autoplay=false;v.pause();seek(i*sec);update();if(v.getBoundingClientRect().top<115)document.querySelector('.screen').scrollIntoView({block:'center'})})
 v.addEventListener('loadedmetadata',()=>{
    if(pending!==null)seek(pending)
    if(autoplay)toggle()
    update()
 },{once:true})
 loadFilm(v,DB.movies[id])
 update()
}
