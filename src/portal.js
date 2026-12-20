// Prepare one inert, full-size room. Only the active visit can reveal or focus it.
function syncRoomSound(announce=false){
 const frame=$('.room-window iframe')
 frame?.contentWindow?.postMessage({type:'canvas-music',playing,track:trackLabel(),announce},location.protocol==='file:'?'*':location.origin)
}
function installEntrance(){
 const isRoom=()=>/^#room(?:\/(?:desk|game-boy|prints|phone|tv)(?:\/[a-z0-9-]+)?)?$/.test(location.hash)
 const origin=location.protocol==='file:'?'*':location.origin
 function route(){
   if(!room||room.frame.inert)return
   room.frame.contentWindow.postMessage({type:'desk-route',path:location.hash.slice(6)},origin)
 }
 window.addEventListener('message',e=>{
   if(!visit||!room||e.source!==room.frame.contentWindow||room.frame.inert)return
   if(e.data?.type==='film-sound')setFilmSound(e.data.active===true)
   if(e.data?.type==='arcade-cue'&&Number.isInteger(e.data.note)&&e.data.note>=30&&e.data.note<=100)cue(e.data.note)
   if(e.data==='next-canvas-track')nextTrack()
   if(e.data==='toggle-canvas-music')toggleSound()
   if(e.data==='activate-canvas-music')tryMusic()
   if(e.data?.type!=='desk-navigation')return
   const {path,title,action}=e.data
   if(typeof path!=='string'||! /^(?:(?:desk|game-boy|prints|phone|tv)(?:\/[a-z0-9-]+)?)?$/.test(path))return
   const hash='#room'+(path?'/'+path:'')
   document.title=title?title+' / Infinite Canvas':'Infinite Canvas'
   if(location.hash===hash)return
   if(action==='open')history.pushState({room:true,project:true},'',hash)
   else if(action==='switch')history.replaceState(history.state,'',hash)
   else if(action==='close'&&history.state?.project)history.back()
   else history.replaceState({room:true},'',hash)
 })
 const doorway=$('.doorway'),viewport=$('.room-window'),wipe=$('.wipe')
 const ticket=$('.pass'),picture=$('.scene-entry'),root=document.documentElement
 const eye=$('.insight'),ink=$('.blue-ink')
 let room=null,visit=null,idle=0
 const settle='cubic-bezier(.22,1,.36,1)'
 function prepare(){
   if(room)return room
   if(playing)scheduleMusic(2)
   const frame=document.createElement('iframe')
   frame.title=document.title+', interactive 3D room'
   frame.inert=true
   const state=room={frame,painted:false}
   doorway.hidden=false
   state.ready=new Promise(resolve=>{
     function finish(){
       if(room!==state||state.painted)return
       state.painted=true
       state.observer?.disconnect()
       clearTimeout(state.timer)
       resolve()
     }
     function painted(){
       state.observer?.disconnect()
       // Let the first WebGL draw reach the compositor before opening the iris.
       requestAnimationFrame(()=>requestAnimationFrame(finish))
     }
     frame.addEventListener('load',()=>{
       if(room!==state)return
       syncRoomSound()
       // Browsers can isolate local files even though they occupy the same folder.
       const loader=frame.contentDocument?.querySelector('#load')
       if(!loader||loader.hidden)return painted()
       state.observer=new MutationObserver(()=>{if(loader.hidden)painted()})
       state.observer.observe(loader,{attributeFilter:['hidden']})
     },{once:true})
     state.timer=setTimeout(finish,11000)
     frame.src=ticket.href
     viewport.append(frame)
   })
   return state
 }
 function warm(){
   if(room||visit||document.hidden||page.inert||!game.hidden)return
   if(navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType))return
   prepare()
 }
 function schedule(){
   clearTimeout(idle)
   if(room||visit||isRoom())return
   idle=setTimeout(()=>{
     if('requestIdleCallback' in window)requestIdleCallback(warm,{timeout:1200})
     else warm()
   },1150)
 }
 function clearMotion(){
   for(const a of doorway.getAnimations({subtree:true}))a.cancel()
 }
 function close(){
   if(!visit)return
   const {trigger}=visit
   visit=null
   setFilmSound(false)
   document.title='Infinite Canvas'
   room?.observer?.disconnect()
   clearTimeout(room?.timer);room=null
   clearMotion()
   doorway.classList.remove('ready','moving','waiting','revealing')
   doorway.hidden=true;viewport.replaceChildren()
   root.classList.remove('entering');page.inert=false
   trigger.focus({preventScroll:true})
   schedule()
 }
 function play(el,frames,duration,delay=0,easing=settle){
   return el.animate(frames,{duration,delay,easing,fill:'both'}).finished
 }
 async function cover(x,y){
   const dx=x-innerWidth/2,dy=y-innerHeight/2
   const first='translate3d('+dx+'px,'+dy+'px,0)'
   // One composited disc carries the two ink outlines and the halftone together.
   await Promise.all([
     play(ink,[{transform:first+' scale(.004)'},{transform:'translate3d(0,0,0) scale(1)'}],
       495,0,'cubic-bezier(.49,.02,.19,1)'),
     play(eye,[{transform:'scale(.48,.09) rotate(-6deg)',opacity:0},
       {transform:'scale(.9,.81) rotate(-1deg)',opacity:1,offset:.57},
       {transform:'scale(1)',opacity:1}],360,155,'cubic-bezier(.27,.54,.22,1)')
   ])
 }
 function reveal(){
   return Promise.all([
     play(eye,[{transform:'scale(1)'},{transform:'scale(1.85)'}],
       440,0,'cubic-bezier(.32,0,.26,1)'),
     play(viewport,[{opacity:1,clipPath:'circle(0% at 50% 50%)'},
       {opacity:1,clipPath:'circle(72% at 50% 50%)'}],
       535,0,'cubic-bezier(.45,.05,.2,1)')
   ])
 }
 async function enter(trigger,event){
   if(visit)return
   clearTimeout(idle)
   const quiet=reduced.matches||!event?.detail
   const state=visit={trigger}
   if(playing)scheduleMusic(2)
   if(!game.hidden)pause()
   page.inert=true
   root.classList.add('entering')
   doorway.hidden=false
   doorway.classList.add('moving')
   try{
     // For an immediate click, wait at the fully covered frame while the scene boots.
     // If the WebGL setup is already underway, let it finish before moving the iris.
     if(!quiet&&room&&!room.painted){
       doorway.classList.add('waiting')
       await room.ready
       if(visit!==state)return
       doorway.classList.remove('waiting')
     }
     if(quiet)await play(wipe,[{opacity:0},{opacity:1}],110)
     else await cover(event.clientX,event.clientY)
     if(visit!==state)return
     await prepare().ready
     if(visit!==state)return
     doorway.classList.add('revealing')
     if(quiet||reduced.matches)await play(viewport,[{opacity:0},{opacity:1}],155)
     else await reveal()
     if(visit!==state)return
     doorway.classList.add('ready')
     doorway.classList.remove('moving','revealing')
     clearMotion()
     room.frame.inert=false;room.frame.focus({preventScroll:true})
     if(location.hash!=='#room')route()
   }catch(error){
     if(visit===state){close();location.replace(ticket.href)}
   }
 }
 const work=$('.work-link')
 for(const link of [picture,ticket,work]){
   link.addEventListener('click',e=>{
     if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||visit||!Element.prototype.animate)return
     history.pushState({room:true},'',link===work?'#room/desk':'#room')
     e.preventDefault()
     enter(link,e)
   })
 }
 const sync=()=>{
   if(!isRoom())return close()
   if(!visit)return enter(ticket)
   route()
 }
 window.addEventListener('popstate',sync)
 window.addEventListener('hashchange',sync)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()})
 if(isRoom())sync()
 else schedule()
}
installEntrance()
tryMusic()
