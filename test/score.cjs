// Exercise the live score functions against Chrome’s offline audio renderer.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const {chromium}=require('playwright-core')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER||'chrome'})
 try{
   const page=await browser.newPage()
   const score=['score','arrange','playlist'].map(name=>fs.readFileSync('src/'+name+'.js','utf8')).join('\n').split('let track=0')[0]
   await page.addScriptTag({content:score+'\nwindow.songs=tracks'})
   const count=await page.evaluate(()=>songs.length)
   assert.equal(count,5)
   const folder=process.env.EXPORT_AUDIO
   if(folder)fs.mkdirSync(folder,{recursive:true})
   for(let id=0;id<count;id++){
    const {name,peak,rms,duration,seconds}=await page.evaluate(async index=>{
      const song=songs[index],unit=15/song.bpm,seconds=32*16*unit
      const context=new OfflineAudioContext(2,Math.ceil((seconds+1)*44100),44100)
      const mix=context.createGain()
      mix.gain.value=.52
      mix.connect(context.destination)
      const rack=makeRack(context,mix)
      rack.switchBus()
      for(let i=0;i<512;i++)scoreStep(song,i,i*unit+.04,rack)
      const rendered=await context.startRendering()
      const left=rendered.getChannelData(0),right=rendered.getChannelData(1)
      const pcm=new Int16Array(2*left.length)
      let peak=0,total=0
      for(let i=0;i<left.length;i++){
        peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]))
        total+=left[i]*left[i]+right[i]*right[i]
        pcm[2*i]=left[i]*32767;pcm[2*i+1]=right[i]*32767
      }
      window.samples=new Uint8Array(pcm.buffer)
      return {name:song.name,peak,rms:Math.sqrt(total/pcm.length),duration:rendered.duration,seconds}
    },id)
    console.log(name,duration.toFixed(1)+'s','Peak',peak.toFixed(3),'RMS',rms.toFixed(4))
    assert(peak<.98&&rms>.008&&seconds>=80)
    if(!folder)continue
    const bytes=await page.evaluate(()=>samples.length)
    const dest=path.join(folder,'0'+(id+1)+' - '+name+'.wav')
    const header=Buffer.alloc(44)
    header.write('RIFF');header.writeUInt32LE(bytes+36,4);header.write('WAVEfmt ',8)
    header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(2,22)
    header.writeUInt32LE(44100,24);header.writeUInt32LE(176400,28);header.writeUInt16LE(4,32);header.writeUInt16LE(16,34)
    header.write('data',36);header.writeUInt32LE(bytes,40)
    fs.writeFileSync(dest,header)
    for(let i=0;i<bytes;i+=1024*1024){
      const data=await page.evaluate(start=>{
       let binary=''
       for(let off=start;off<Math.min(start+1024*1024,samples.length);off+=16384)
        binary+=String.fromCharCode(...samples.subarray(off,off+16384))
       return btoa(binary)
      },i)
      fs.appendFileSync(dest,Buffer.from(data,'base64'))
    }
    assert.equal(fs.statSync(dest).size,bytes+44)
   }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
