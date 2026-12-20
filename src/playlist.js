// Each track lasts 32 bars. Drum kit values set brush frequency, length, body pitch and hat frequency.
const tracks=[
 {
   name:'Paper Threads',piano:'rhodes',lead:'felt',kit:[1650,.195,51,6800],hats:[0,2,4,6,8,10,12,14],
   bpm:82,swing:.029,kicks:[0,7,10],stabs:[0,10],steps:[2,5,8,14],
   chords:[[50,57,60,64,65],[43,53,57,59,64],[48,55,59,62,64],[45,52,55,59,60]],
   melody:[76,74,72,69,71,74,76,79,76,74,71,67,72,71,69,64]
 },
 {
   name:'Window Seat',piano:'nylon',lead:'reed',kit:[980,.295,48,4800],hats:[2,6,7,10,14],
   bpm:77,swing:.033,kicks:[0,6,11],stabs:[0,9],steps:[1,6,9,12,15],
   chords:[[41,53,57,60,64],[40,52,55,59,62],[45,55,59,60,64],[48,53,55,62,64],
           [41,52,57,60,67],[43,53,57,59,64],[40,55,59,62,67],[45,52,55,60,64]],
   melody:[72,76,79,81,0,79,76,71,67,0,69,72,76,0,71,72,67,64,0,67,
           69,72,79,76,81,79,74,71,69,0,67,71,76,74,0,72,71,69,0,64]
 },
 {
   name:'Save Point',piano:'felt',lead:'glass',kit:[2450,.122,55,7200],hats:[0,2,3,6,8,10,11,14],
   bpm:88,swing:.023,kicks:[0,3,9,14],stabs:[0,6,12],steps:[0,3,7,10,14],
   chords:[[46,53,57,60,62],[45,52,55,60,64],[43,50,53,57,62],[41,48,53,57,64],
           [46,53,57,60,65],[48,55,58,62,65],[45,53,57,60,64],[50,53,57,60,64]],
   melody:[77,74,72,0,69,72,76,79,76,72,74,70,69,67,0,65,69,72,76,0,
           74,77,81,77,74,79,77,74,72,0,69,72,76,72,0,74,69,65,0,72]
 },
 {
   name:'Rain Check',piano:'pad',lead:'rhodes',kit:[1250,.361,45,5100],hats:[2,6,10,14,15],
   bpm:70,swing:.041,kicks:[0,9],stabs:[0],steps:[2,7,10,13],
   chords:[[44,51,55,58,60],[43,50,53,58,62],[41,48,51,55,56],[46,53,56,60,62],
           [39,50,53,55,58],[48,51,55,58,62],[41,51,55,56,60],[46,50,53,56,60]],
   melody:[72,70,67,0,65,67,70,74,72,68,0,67,65,62,0,0,
           67,70,74,77,75,74,70,0,68,67,65,60,62,65,70,0]
 },
 {
   name:'Blue Hour',piano:'felt',lead:'nylon',kit:[1980,.163,50,6200],hats:[0,3,6,8,11,14],
   bpm:92,swing:.015,kicks:[0,6,8,13],stabs:[0,7,11],steps:[0,3,6,9,14],
   chords:[[45,52,55,59,60],[50,54,57,60,64],[43,50,54,57,59],[40,50,54,55,59],
           [45,52,55,59,60],[50,54,57,60,64],[47,54,57,62,66],[40,52,56,59,62]],
   melody:[69,72,76,79,0,78,74,72,0,69,71,74,78,76,74,71,67,64,0,67,
           69,72,76,0,72,74,78,81,76,74,71,69,66,62,66,68,71,74,0,68]
 }
]
let track=0,output,labelTimer,rack
function trackLabel(){
 return '0'+(track+1)+' / 0'+tracks.length+' · '+tracks[track].name
}
function showTrack(announce=true){
 const label=trackLabel()
 const skip=$('#skip')
 skip.title=label+' · Next track'
 skip.setAttribute('aria-label','Next track. Current track '+label)
 if(!announce)return
 syncRoomSound(true)
 const note=$('#now-playing')
 note.hidden=false
 note.textContent=label
 clearTimeout(labelTimer)
 labelTimer=setTimeout(()=>note.hidden=true,2400)
}
function nextTrack(){
 track=(track+1)%tracks.length
 tick=0
 if(audio){
   // Fade the queue (including any notes scheduled during a transition).
   output=rack.switchBus()
   beat=audio.currentTime+.06
 }
 wanted=true
 if(playing)scheduleMusic()
 else tryMusic()
 showTrack()
}
$('#skip').addEventListener('click',nextTrack)
showTrack(false)
function scheduleMusic(ahead=.22){
 if(beat<audio.currentTime)beat=audio.currentTime+.03
 while(beat<audio.currentTime+ahead){
   if(tick===32*16){
     track=(track+1)%tracks.length
     tick=0
     showTrack()
   }
   const song=tracks[track]
   scoreStep(song,tick,beat,rack)
   tick++
   beat+=60/song.bpm/4
 }
}
