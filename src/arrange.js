// A verse, a reply, a quieter middle eight, then a final phrase.
function scoreStep(song,tick,beat,rack){
 const {tone,brush}=rack
 const {bpm,kicks,stabs,steps,chords,lead,piano,kit}=song
 const step=tick%16,bar=Math.floor(tick/16),part=Math.floor(bar/8),row=bar%chords.length
 const notes=chords[row],bass=notes[0]-12,unit=15/bpm
 const at=beat+(step%2?song.swing:0),beatLength=4*unit
 const bridge=part===2&&bar%8<4
 const tail=bar===31&&step>=8
 const offset=Math.sin(13*tick)*.006
 const velocity=.94+.06*Math.sin(.7*tick)
 if(!tail&&stabs.includes(step)&&(!bridge||step===0)){
   const chord=notes.slice(1)
   if(part===1||part===3)chord[0]+=12
   chord.forEach((note,j)=>{
     const start=at+j*(piano==='nylon'?.029:.008)
     const duration=step===0?beatLength*(piano==='pad'?5:3.8):beatLength*1.72
     tone(piano,note,start,duration,velocity*(step===0?.049:.034),(j-1.5)*.21,j-2)
   })
 }
 if(!tail&&(kicks.includes(step)||step===0)){
   if(!bridge||step===0)tone('kick',step===0?48:45,at,.39,step===0?.29:.2)
   const pitch=step===0?bass:step>10&&bar%2?chords[(row+1)%chords.length][0]-13:bass+(bar%2?7:12)
   if(!bridge||step===0)tone('bass',pitch,at+.041,beatLength*(step===0?1.65:.93),step===0?.159:.117,0,8)
 }
 if(!tail&&(!bridge||bar%2)){
   if(step===4||step===12){
     brush(at+.018+offset,kit[0],kit[1],.111,.12)
     tone('sine',kit[2],at+.019,.115,.063,.10)
   }
   if(song.hats.includes(step))brush(at+.008+offset,kit[3],step%4===0?.081:.123,step%4===0?.027:.043,-.28)
   if(bar%4===3&&step===15)brush(at,kit[0]*1.4,.137,.06,.33)
 }
 const pos=steps.indexOf(step)
 if(pos===-1||tail)return
 const midi=song.melody[row*steps.length+pos]
 if(!midi||bridge&&pos%2)return
 const line=bridge?midi-12:midi
 const span=lead==='glass'?2.35:lead==='nylon'?1.12:lead==='reed'?1.55:1.87
 tone(lead,line,at+.021,beatLength*span,.064*velocity,.095,lead==='reed'?-31:5)
 if(part===1&&pos%2===0)tone('glass',midi-12,at+unit*2.04,.92,.031,-.36)
 if(part===3&&pos===0)tone('pad',notes[3],at,beatLength*3.5,.039,.38)
}
