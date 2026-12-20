/* Turntable, arcade and portrait. No runtime dependencies. */
(()=>{
'use strict'
const $=s=>document.querySelector(s)
const all=s=>Array.from(document.querySelectorAll(s))
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const page=$('.page')
window.addEventListener('pointermove',e=>{
 if(reduced.matches)return
 const eye=$('.eye').getBoundingClientRect()
 const dx=e.clientX-eye.left-eye.width/2,dy=e.clientY-eye.top-eye.height/2
 const d=Math.max(160,Math.hypot(dx,dy))
 $('.pupil').setAttribute('transform','translate('+dx/d*19+','+dy/d*6+')')
})

// Schedule beats ahead on the audio clock.
let audio,mix,noise,timer,playing=false,tick=0,beat=0
function voice(note,at,length,volume,wave='sine'){
 const osc=audio.createOscillator(),env=audio.createGain()
 const freq=440*2**((note-69)/12)
 osc.type=wave;osc.frequency.setValueAtTime(freq,at)
 env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(volume,at+.019)
 env.gain.exponentialRampToValueAtTime(.0001,at+length)
 osc.connect(env);env.connect(output);osc.start(at);osc.stop(at+length+.01)
}
function hat(at,snare=false){
 const src=audio.createBufferSource(),env=audio.createGain(),filter=audio.createBiquadFilter()
 src.buffer=noise;filter.type=snare?'bandpass':'highpass';filter.frequency.value=snare?1550:7200
 env.gain.setValueAtTime(snare?.1:.026,at)
 env.gain.exponentialRampToValueAtTime(.0001,at+(snare?.2:.07))
 src.connect(filter);filter.connect(env);env.connect(output);src.start(at);src.stop(at+.21)
}
/* playlist */
function updateSound(on){
 playing=on
 syncRoomSound()
 showMusicChoice(false)
 $('#setting').textContent=on?'Sound on':'Sound off'
 for(const b of all('#sound,.vinyl'))b.setAttribute('aria-pressed',String(on))
 $('.vinyl').title=on?'Pause music':'Play music'
 $('.vinyl').setAttribute('aria-label',$('.vinyl').title)
}
/* music */

const clamp=(a,b,x)=>Math.max(a,Math.min(b,x))
function cue(midi){
 if(playing)voice(midi,audio.currentTime,.16,.091,'triangle')
}
const game=$('.arcade')
/* runner */
const {freeze:pause}=installRunner({game,page,handheld:$('.handheld'),cue})
/* interactions */
})()
