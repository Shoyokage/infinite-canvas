// The still is the reference pose. Draw the gaze and expressions in its own coordinates.
function activateCharacter(){
 const actor=$('.actor'),portrait=$('.portrait'),face=$('.face'),hair=$('.hair'),keys=$('.keys')
 const socket=$('.socket'),other=socket.cloneNode(true)
 other.setAttribute('transform','translate(721 0) scale(-1 1)')
 $('.eyes').append(other)
 const eyes=[socket,other].map((el,i)=>({
   iris:el.querySelector('ellipse'),
   x:0,y:0,side:i?-1:1,rest:i?302.5:295.2
 }))
 actor.hidden=false
 const local=e=>{
   const r=portrait.getBoundingClientRect()
   return {x:(e.clientX-r.left)*720/r.width,y:(e.clientY-r.top)*1080/r.height}
 }
 let target,scheduled=0,previous=0,lookAtKeys=0
 const wake=()=>{if(!scheduled)scheduled=requestAnimationFrame(drawEyes)}
 function drawEyes(now){
   scheduled=0
   const ease=1-Math.exp(-Math.min(34,now-previous)/58)
   previous=now
   const down=now<lookAtKeys
   let settled=true
   eyes.forEach((eye,i)=>{
     const pos=down?{x:360,y:1000}:target
     const dx=pos?pos.x-360:0,dy=pos?pos.y-515:0
     const dist=Math.hypot(dx,dy,170)
     const goalX=pos?eye.side*dx*14/dist+(i?2:-1):0
     eye.x+=(goalX-eye.x)*ease
     eye.y+=(dy/dist*5.6-eye.y)*ease
     if(Math.abs(eye.x-goalX)+Math.abs(eye.y-dy/dist*5.6)>.06)settled=false
     eye.iris.setAttribute('cx',eye.rest+eye.x)
     eye.iris.setAttribute('cy',516.2+eye.y)
   })
   if(!settled||down)wake()
 }
 const watch=e=>{
   if(reduced.matches||page.inert||!e.isPrimary)return
   target=local(e);wake()
 }
 const relax=()=>{target=null;wake()}
 window.addEventListener('pointermove',watch,{passive:true})
 window.addEventListener('pointerdown',watch,{passive:true})
 document.documentElement.addEventListener('pointerleave',relax)
 window.addEventListener('blur',relax)
 reduced.addEventListener('change',relax)
 function flash(el,time=630,delay=0){
   el.getAnimations().forEach(a=>a.cancel())
   el.animate([{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.56},{opacity:0}],{duration:time,delay})
 }
 // The reels spin behind the original rims. Each tap settles on a different pair.
 const symbols=['volt','love','star','lucky'],reels=all('.reel')
 let spinIndex=0,surgeTimer
 function roll(){
   clearTimeout(surgeTimer)
   const stop=spinIndex++%symbols.length
   const duration=reduced.matches?1380:1750
   const overlay=$('.jackpot')
   overlay.getAnimations().forEach(a=>a.cancel())
   overlay.animate([{opacity:0},{opacity:1,offset:.047},{opacity:1,offset:.86},{opacity:0}],{duration})
   reels.forEach((reel,i)=>{
     reel.getAnimations().forEach(a=>a.cancel())
     const turns=reduced.matches?0:4+i
     const strips=[]
     for(let k=0;k<=turns;k++){
       const id=symbols[(stop+k)%symbols.length]
       const y=(i?-1:1)*k*86
       strips.push('<g transform="translate(0 '+y+')" stroke="#21191a" stroke-width="2.5" stroke-linejoin="round">'+
         '<use href="#'+id+'" x="-2" y="3" fill="#21191a"/><use href="#'+id+'" fill="#fff7e6"/></g>')
     }
     reel.innerHTML=strips.join('')
     if(!turns)return
     const distance=turns*86*(i?-1:1)
     reel.animate([
       {transform:'translateY('+distance+'px)'},
       {transform:'translateY('+(i?4:-4)+'px)',offset:.86},
       {transform:'translateY(0px)'}
     ],{duration:515+i*145,easing:'cubic-bezier(.3,.12,.25,1)'})
   })
   if(playing)[60,64,67,72].forEach((n,i)=>voice(n,audio.currentTime+.087*i,.14,.087,'triangle'))
   surgeTimer=setTimeout(()=>{
     if(page.inert)return
     const burst=$('.surge')
     burst.getAnimations().forEach(a=>a.cancel())
     flash(burst,850)
     if(!reduced.matches){
       burst.animate([{transform:'scale(.84)'},{transform:'scale(1.04)',offset:.42},{transform:'scale(1)'}],
         {duration:380,easing:'cubic-bezier(.16,1,.3,1)'})
       spark()
     }
   },reduced.matches?0:525)
 }
 function spark(){
   flash($('.sparks'),520)
   if(!reduced.matches)all('.charge path').forEach((p,i)=>{
     p.getAnimations().forEach(a=>a.cancel())
     p.animate([{strokeDashoffset:'.1'},{strokeDashoffset:'-1'}],{duration:410+i*44,easing:'cubic-bezier(.2,.7,.4,1)'})
   })
   cue(81)
 }
 function type(x){
   if(!reduced.matches){lookAtKeys=performance.now()+540;wake()}
   const caps=all('.caps path'),tap=$('.taps')
   const key=clamp(0,8,Math.round((x-360)/70)+4)
   const sequence=[key,9+(key+3)%5,(key+4)%9,9+key%5]
   sequence.forEach((i,j)=>{
     const cap=caps[i]
     cap.setAttribute('fill',j%2?'#f63417':'#123bfb')
     flash(cap,211,j*89)
   })
   tap.setAttribute('transform',x<360?'translate(174 840) rotate(-30)':'translate(526 840) rotate(19)')
   flash(tap,395)
   if(playing)sequence.forEach((i,j)=>hat(audio.currentTime+j*.089,i%2===0))
 }
 for(const [btn,act] of [[face,roll],[hair,spark],[keys,type]]){
   btn.addEventListener('click',e=>act(e.detail?local(e).x:285))
 }
 if(matchMedia('(hover:hover) and (pointer:fine)').matches){
   face.addEventListener('pointerenter',e=>{
     if(reduced.matches)return
     const shine=$('.glint')
     shine.setAttribute('transform',local(e).x<360?'translate(226 463) scale(-.6 .6)':'translate(494 463) scale(.6)')
     flash(shine,390)
   })
   keys.addEventListener('pointerenter',()=>{
     const cap=$('.caps path:nth-child(5)')
     if(!reduced.matches){cap.setAttribute('fill','#123bfb');flash(cap,285)}
   })
 }
}
activateCharacter()
