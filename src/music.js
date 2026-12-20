// One transport owns the loop across the entrance, room and projects.
let wanted=true,filmSound=false
function showMusicChoice(show){
 $('#quiet').hidden=!show
 $('#sound').classList.toggle('waiting',show)
 $('#sound').setAttribute('aria-label',show?'Start with music':'Sound')
 if(show)$('#setting').textContent='Start with music'
}
$('#quiet').addEventListener('click',()=>{
 wanted=false
 pauseMusic()
 $('#sound').focus({preventScroll:true})
})
function setFilmSound(active){
 filmSound=active
 if(playing)mix.gain.setTargetAtTime(active?0:.52,audio.currentTime,.09)
}
function prepareAudio(){
 if(audio)return
 audio=new AudioContext()
 mix=audio.createGain()
 mix.gain.value=0
 mix.connect(audio.destination)
 rack=makeRack(audio,mix)
 output=rack.switchBus()
 noise=rack.noise
 audio.addEventListener('statechange',startIfReady)
}
function startIfReady(){
 if(!wanted||playing||audio?.state!=='running')return
 mix.gain.setTargetAtTime(filmSound?0:.52,audio.currentTime,.08)
 scheduleMusic()
 clearInterval(timer)
 timer=setInterval(scheduleMusic,72)
 updateSound(true)
}
function tryMusic(){
 if(!wanted||playing||document.hidden)return
 try{
   prepareAudio()
   if(audio.state==='running')startIfReady()
   // A blocked resume may remain pending until the first user gesture.
   else{
     showMusicChoice(true)
     audio.resume().then(startIfReady).catch(()=>{
       if(wanted&&!playing)showMusicChoice(true)
     })
   }
 }catch{
   wanted=false
   showMusicChoice(false)
   $('#setting').textContent='Sound unavailable'
 }
}
function pauseMusic(){
 clearInterval(timer)
 updateSound(false)
 if(!audio)return
 mix.gain.setTargetAtTime(0,audio.currentTime,.025)
 setTimeout(()=>{if(!playing&&!wanted)audio.suspend().catch(()=>{})},160)
}
function toggleSound(){
 wanted=!playing
 if(wanted)tryMusic()
 else pauseMusic()
}
function activateMusic(event){
 if(!event.isTrusted||event.target.closest?.('#quiet,#sound,.vinyl,#skip')||event.metaKey||event.altKey||event.ctrlKey)return
 tryMusic()
}
for(const type of ['pointerdown','keydown','touchend','click'])document.addEventListener(type,activateMusic,{capture:true,passive:true})
for(const b of all('#sound,.vinyl'))b.addEventListener('click',toggleSound)
window.addEventListener('pagehide',pauseMusic)
window.addEventListener('pageshow',tryMusic)
document.addEventListener('visibilitychange',tryMusic)
