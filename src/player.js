function player(d,steps){
return '<div class="player"><div class="moviehead"><b>'+icon('CirclePlay')+' 全页操作示意</b><small>虚构数据 · 非实机录屏</small></div><div class="screen"><video aria-label="'+d.title+' 全页操作示意" poster="'+DB.posters[d.id]+'" playsinline preload="auto"  muted src="'+DB.movies[d.id]+'"></video><button id="glass" aria-label="播放演示">'+icon('Play',26)+'</button><div class="controls"><button id="play" aria-label="播放">'+icon('Play')+'</button><span id="timer">0:00</span><input type="range" min="0" value="0" step="0.1" max="'+steps.length*4+'" aria-label="播放进度"><span>0:'+steps.length*4+'</span><button id="speed" aria-label="切换速度">1×</button><button id="full" aria-label="全屏">'+icon('Maximize2')+'</button></div></div><div id="caption"></div><div class="chapters">'+steps.map((s,i)=>'<button data-jump="'+i+'"><small>00:'+String(i*4).padStart(2,'0')+'</small>'+s[1]+'</button>').join('')+'</div></div>'
}
function initPlayer(steps){
 const v=$('video'),play=$('#play'),slider=$('.controls input'),glass=$('#glass')
 const update=()=>{if(!v.isConnected)return;
 let index=Math.min(steps.length-1,Math.floor(v.currentTime/4))
 $('#timer').textContent='0:'+String(Math.floor(v.currentTime)).padStart(2,'0')
 slider.value=v.currentTime;$('#caption').textContent='第 '+(index+1)+' 步　'+steps[index][2]
 document.querySelectorAll('[data-jump]').forEach((el,i)=>el.classList.toggle('now',i===index))
 let label=v.ended?'重新播放':v.paused?'播放':'暂停'
 play.innerHTML=icon(v.ended?'RotateCcw':v.paused?'Play':'Pause');play.setAttribute('aria-label',label)
 glass.hidden=!v.paused||v.currentTime>0
 }
 v.onerror=()=>toast("当前设备无法播放，请查看下方的操作步骤");const toggle=()=>{if(v.paused){if(v.ended)v.currentTime=0;v.play().catch(()=>toast('播放受限，请按下方步骤阅读'))}else v.pause()}
 play.onclick=glass.onclick=v.onclick=toggle
 slider.oninput=()=>{v.currentTime=+slider.value;update()}
 $('#speed').onclick=e=>{let rates=[1,1.25,1.5,2,0.75,0.5];v.playbackRate=rates[(rates.indexOf(v.playbackRate)+1)%rates.length];e.currentTarget.textContent=v.playbackRate+'×'}
 $('#full').onclick=async()=>{let el=$('.screen');if(document.fullscreenElement)return document.exitFullscreen();try{await el.requestFullscreen()}catch{if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();else el.classList.toggle('big')}}
 for(const k of ['timeupdate','play','pause','ended','seeked','loadedmetadata'])v.addEventListener(k,update)
 document.querySelectorAll('[data-jump]').forEach((b,i)=>b.onclick=()=>{v.pause();v.currentTime=i*4;update();if(v.getBoundingClientRect().top<115)document.querySelector('.screen').scrollIntoView({block:'center'})})
 update()
}
