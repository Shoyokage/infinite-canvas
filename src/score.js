// Small stereo instrument rack shared by playback and the offline sound check.
function makeRack(ctx,destination){
 const gain=(v,target)=>{
   const node=ctx.createGain()
   node.gain.value=v
   node.connect(target)
   return node
 }
 const filter=(type,hz,target)=>{
   const node=ctx.createBiquadFilter()
   node.type=type
   node.frequency.value=hz
   node.Q.value=.55
   node.connect(target)
   return node
 }
 const limiter=ctx.createDynamicsCompressor()
 limiter.threshold.value=-15
 limiter.knee.value=9
 limiter.ratio.value=3.6
 limiter.attack.value=.009
 limiter.release.value=.23
 limiter.connect(destination)
 const master=filter('lowpass',8300,limiter)
 const left=ctx.createStereoPanner(),right=ctx.createStereoPanner()
 left.pan.value=-.55;right.pan.value=.55
 left.connect(master);right.connect(master)
 // Two quiet, filtered tape taps. No feedback loop to build up when skipping.
 const keys=gain(1,master)
 for(const [seconds,level,side] of [[.268,.155,left],[.493,.085,right]]){
   const delay=ctx.createDelay(1)
   delay.delayTime.value=seconds
   delay.connect(filter('lowpass',1950,gain(level,side)))
   keys.connect(delay)
 }
 const timbres={
   felt:[1,.34,.095,.08,.04,.012],
   rhodes:[1,.13,.16,.024,.024],
   bass:[1,.31,.124,.027],
   nylon:[1,.48,.29,.13,.04,.023,.013],
   glass:[1,.03,.07,.01,.15,.015,.03],
   reed:[1,.06,.32,.04,.095,.01,.03],
   pad:[1,.25,.08,.02],
 }
 const waves={}
 for(const [key,partials] of Object.entries(timbres)){
   const im=Float32Array.from([0,...partials])
   waves[key]=ctx.createPeriodicWave(new Float32Array(im.length),im)
 }
 const noise=ctx.createBuffer(1,ctx.sampleRate*.7,ctx.sampleRate)
 const data=noise.getChannelData(0)
 let seed=4527
 for(let j=0;j<data.length;j++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   data[j]=seed/2147483648-1
 }
 let dry,wet
 function switchBus(){
   const now=ctx.currentTime
   for(const stream of [dry,wet]){
     if(!stream)continue
     stream.gain.setTargetAtTime(0,now,.035)
     setTimeout(()=>stream.disconnect(),260)
   }
   dry=gain(1,master)
   wet=gain(1,keys)
   return dry
 }
 function tone(timbre,note,at,length,level,pan=0,bend=0){
   const oscillator=ctx.createOscillator()
   const stereo=ctx.createStereoPanner()
   stereo.pan.value=pan
   const env=gain(0,stereo)
   stereo.connect(timbre==='bass'||timbre==='kick'?dry:wet)
   if(waves[timbre])oscillator.setPeriodicWave(waves[timbre])
   const hz=440*2**((note-69)/12)
   oscillator.frequency.setValueAtTime(hz,at)
   const kick=timbre==='kick'
   if(kick)oscillator.frequency.exponentialRampToValueAtTime(48,at+.076)
   else{
     const flutter=timbre==='bass'?0:Math.sin(at*4.4)*3.8
     oscillator.detune.setValueAtTime(flutter+bend,at)
     oscillator.detune.linearRampToValueAtTime(flutter,at+.08)
     oscillator.detune.linearRampToValueAtTime(-flutter,at+length)
   }
   const attack=kick?.003:timbre==='pad'?.18:timbre==='reed'?.062:.012
   env.gain.setValueAtTime(0,at)
   env.gain.linearRampToValueAtTime(level,at+attack)
   env.gain.exponentialRampToValueAtTime(level*(kick?.18:.37),at+length*.34)
   env.gain.exponentialRampToValueAtTime(.00008,at+length)
   oscillator.connect(env)
   oscillator.start(at);oscillator.stop(at+length+.01)
 }
 function brush(at,hz,length,volume,pan){
   const src=ctx.createBufferSource(),stereo=ctx.createStereoPanner()
   stereo.pan.value=pan;stereo.connect(dry)
   const env=gain(0,stereo)
   src.buffer=noise
   src.connect(filter('bandpass',hz,env))
   env.gain.setValueAtTime(0,at)
   env.gain.linearRampToValueAtTime(volume,at+.003)
   env.gain.exponentialRampToValueAtTime(.00005,at+length)
   src.start(at,(Math.sin(at*49)+1)*.1)
   src.stop(at+length)
 }
 return {switchBus,tone,brush,noise}
}
