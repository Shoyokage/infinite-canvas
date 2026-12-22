// Serve a case-sensitive, nested project path, like a GitHub Pages project site.
const {chromium}=require('playwright-core')
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict')
const docs=path.resolve(process.argv[2]||'docs')
const prefix='/infinite-canvas/'
const files=new Set(fs.readdirSync(docs,{recursive:true}))
const mime={html:'text/html',js:'text/javascript',css:'text/css',mp4:'video/mp4',vtt:'text/vtt',jpg:'image/jpeg',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2'}
const server=http.createServer((req,res)=>{
 const name=req.url.split('?')[0].slice(prefix.length)||'index.html'
 if(!req.url.startsWith(prefix)||!files.has(name))return res.writeHead(404).end()
 const file=path.join(docs,name),size=fs.statSync(file).size
 const range=/^bytes=(\d+)-(\d*)/.exec(req.headers.range||'')
 const start=range?Number(range[1]):0,end=range?.[2]?Math.min(Number(range[2]),size-1):size-1
 const headers={'Content-Type':mime[name.split('.').pop()]||'application/octet-stream','Content-Length':end-start+1,'Accept-Ranges':'bytes'}
 if(range)headers['Content-Range']='bytes '+start+'-'+end+'/'+size
 res.writeHead(range?206:200,headers)
 const stream=fs.createReadStream(file,{start,end})
 res.on('close',()=>stream.destroy())
 stream.pipe(res)
})
const out=process.env.CAPTURE
const errors=[]
async function check(width,autoplay){
 const args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy='+(autoplay?'no-user-gesture-required':'document-user-activation-required')]
 const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args})
 const url='http://127.0.0.1:'+server.address().port+prefix
 try{
  const p=await browser.newPage({viewport:{width,height:width>500?820:852},hasTouch:width<500,reducedMotion:'reduce',colorScheme:width>500?'dark':'light'})
  p.setDefaultTimeout(24000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  const requests=[]
  p.on('request',r=>requests.push(r.url()))
  const shot=async name=>{if(out)await p.screenshot({path:path.join(out,name+'-'+width+'.png')})}
  await p.addInitScript(()=>{
   const base=window.AudioContext
   window.AudioContext=class extends base{
    constructor(...args){super(...args);window.player=this}
    createGain(){const gain=super.createGain();window.master??=gain;return gain}
   }
  })
  await p.goto(url)
  await p.waitForTimeout(640)
  await p.waitForSelector('#sound[aria-pressed="'+autoplay+'"]')
  await shot('home')
  assert(!(requests.some(u=>u.includes('.mp4')||u.includes('-thumb.webp'))))
  if(!autoplay){
    await p.waitForSelector('#sound.waiting')
    assert(await p.locator('#quiet').isVisible())
    await p.click('#sound')
    await p.waitForSelector('#sound[aria-pressed=true]')
    assert(!(await p.locator('#quiet').isVisible()))
  }
  await p.click('#skip')
  await p.waitForSelector('#sound[aria-pressed=true]')
  assert.match(await p.innerText('#now-playing'),/Window Seat/)
  await p.click('.pass')
  await p.waitForSelector('.doorway.ready')
  const f=p.frameLocator('.room-window iframe')
  const el=s=>f.locator(s),click=s=>el(s).click()
  await el('#stage canvas').waitFor()
  await el('#load').waitFor({state:'hidden'})
  assert(await el('#stage canvas').evaluate(c=>!!c.getContext('webgl2')))
  assert.equal(await el('body').evaluate(b=>b.classList.contains('fallback')),false)
  assert(requests.some(u=>u.endsWith('/scene/mesh.bin')))
  await el('#room-skip[title*="Window Seat"]').waitFor()
  await click('#room-skip')
  await el('#room-skip[title*="Save Point"]').waitFor()
  for(const name of ['Rain Check','Blue Hour','Paper Threads']){
    await click('#room-skip')
    await el('#room-skip[title*="'+name+'"]').waitFor()
  }
  await p.waitForFunction(()=>window.player.state==='running'&&window.master.gain.value>.45)
  await click('[data-id="2"]')
  await p.waitForURL(url+'#room/game-boy')
  await el('#desk.renders').waitFor()
  const projects=await el('#files button').evaluateAll(buttons=>buttons.map(b=>b.dataset.project))
  assert.deepEqual(projects,['oxblood-boardroom','militech-bunker','biotechnica','shrine-mountain','zombie-crash'])
  await el('#room-track').waitFor({state:'hidden'})
  await shot('game-boy')
  await click('[data-id="2"]')
  await el('#desk').waitFor({state:'hidden'})
  await p.waitForURL(url+'#room/game-boy/play')
  await el('.arcade[data-state="ready"]').waitFor()
  await click('.playfield')
  await el('.arcade[data-state="running"]').waitFor()
  await p.keyboard.press('Space')
  await click('.slam')
  await el('.arcade[data-state="running"]').waitFor()
  await p.keyboard.press('p')
  await el('.arcade[data-state="paused"]').waitFor()
  if(width<500){
    await el('.stop').tap()
    await el('nav').waitFor()
  }else await click('[data-id="2"]')
  await el('#desk').waitFor()
  async function checkIllustrations(slug){
   const sketch=el('.note-intro .sketch')
   assert.equal(await sketch.getAttribute('src'),'illustrations/'+slug+'.svg')
   await sketch.evaluate(i=>i.decode())
   await el('#case-room img').evaluate(i=>i.decode())
   assert(await sketch.isVisible() && await el('#case-room').isVisible())
   assert(await el('#case').evaluate(c=>c.scrollWidth<=c.clientWidth+1))
  }
  let stills=0,films=0
  for(const slug of projects){
   await click('[data-project="'+slug+'"]')
   await p.waitForURL(url+'#room/game-boy/'+slug)
   await checkIllustrations(slug)
   await el('#expand img').evaluate(i=>i.decode())
   assert(await el('#case-name svg').isVisible())
   assert(await el('.thumbs').isHidden())
   assert(await el('#case .study').evaluate(s=>{
     const image=s.querySelector('#expand img')
     const rect=image.getBoundingClientRect(),title=s.querySelector('h1').getBoundingClientRect()
     return s.firstElementChild.matches('.gallery')&&rect.top<135&&getComputedStyle(image).objectFit==='contain'
       && (rect.right<=title.left+1 || rect.bottom<=title.top+1)
   }))
   await click('.gallery .next')
   await click('.gallery .previous')
   await click('#frames')
   assert.equal(await el('#frames').getAttribute('aria-expanded'),'true')
   assert(await el('#case').evaluate(c=>c.scrollWidth<=c.clientWidth+1))
   assert(await el('#case-name').evaluate(n=>n.scrollWidth<=n.clientWidth+1))
   await click('#frames')
   await shot(slug)
   await click('#frames')
   const count=await el('.thumbs button').count()
   stills+=count
   if(width>500){
    for(let i=0;i<count;i++){
      await el('.thumbs button').nth(i).click()
      await el('#expand img').evaluate(i=>i.decode())
      assert.equal(await el('.gallery .count').innerText(),String(i+1).padStart(2,'0')+' / '+String(count).padStart(2,'0'))
    }
   }
   await click('#expand')
   await el('#viewer img').evaluate(i=>i.decode())
   await click('.close-art')
   for(const v of await el('#films video').all()){
    await v.scrollIntoViewIfNeeded()
    await v.evaluate(v=>v.play())
    await v.evaluate(v=>new Promise((resolve,reject)=>{
     const timer=setTimeout(()=>reject(Error('No video playback')),8000)
     v.ontimeupdate=()=>{if(v.currentTime>.42){clearTimeout(timer);resolve()}}
    }))
    assert(await v.evaluate(v=>v.videoWidth>0))
    if(slug==='zombie-crash'){
     await p.waitForFunction(()=>window.master.gain.value<.01)
     await shot('movie')
    }
    await v.evaluate(v=>v.pause())
    await p.waitForFunction(()=>window.master.gain.value>.45)
    films++
   }
   await click('#back')
   await el('#desk').waitFor()
   await p.waitForURL(url+'#room/game-boy')
  }
  assert.equal(stills,48);assert.equal(films,4)
  await click('[data-id="1"]')
  assert.deepEqual(await el('#files [data-project]').evaluateAll(buttons=>buttons.map(b=>b.dataset.project)),
    ['butterfly-effect','silk','hive-studio'])
  await el('[data-project=hive-studio] img').evaluate(i=>i.decode())
  assert(await el('#files').evaluate(d=>d.scrollHeight<=d.clientHeight+1))
  await shot('desk')
  await click('[data-project="silk"]')
  await el('#expand img').evaluate(i=>i.decode())
  assert.equal(await el('#expand img').getAttribute('src'),'silk/editorial/0.jpg')
  await checkIllustrations('silk')
  await shot('silk')
  await click('.open-board')
  const demo=f.frameLocator('#board iframe')
  await demo.locator('.tile img.ready').first().waitFor()
  await demo.locator('.tile[data-id="1"] img.ready').waitFor()
  await p.waitForTimeout(450)
  if(width<500)await demo.locator('#info').tap()
  else await demo.locator('#info').click()
  assert.match(await demo.locator('.source-link').getAttribute('href'),/20997910/)
  await click('#exit-board')
  await el('#next-project').scrollIntoViewIfNeeded()
  await click('#next-project')
  await p.waitForURL(url+'#room/desk/hive-studio')
  await checkIllustrations('hive-studio')
  await el('#expand img').evaluate(i=>i.decode())
  assert.equal(await el('#edition').innerText(),'PROJECT 03 / 03')
  assert(await el('#case-name svg').isVisible())
  assert(await el('#mascot').isHidden() && await el('.open-board').isHidden())
  assert.equal(await el('.thumbs button').count(),7)
  await shot('hive-studio')
  await click('#frames')
  for(const thumb of await el('.thumbs button').all()){
   await thumb.click()
   await el('#expand img').evaluate(img=>img.decode())
  }
  await click('#frames')
  await click('#expand')
  await el('#viewer img').evaluate(img=>img.decode())
  await click('.close-art')
  assert(!requests.some(u=>u.includes('/hive/intro.mp4')))
  const tour=el('#films video')
  await click('.read-more')
  await tour.evaluate(v=>v.play())
  await p.waitForFunction(()=>window.master.gain.value<.01)
  assert(await tour.evaluate(v=>v.videoWidth===1600 && Math.abs(v.duration-30)<0.05))
  await tour.evaluate(async v=>{
    const track=v.querySelector('track')
    if(track.readyState!==2)await new Promise((resolve,reject)=>{
      track.onload=resolve
      track.onerror=()=>reject(Error('Cannot load intro captions'))
      track.track.mode='hidden'
    })
  })
  assert(await tour.evaluate(v=>v.textTracks[0].cues.length>=8))
  await shot('hive-wheel')
  const chapter=el('.chapter-dial [title="App wheel"]')
  if(width<500)await chapter.tap()
  else await chapter.click()
  await el('.chapter-dial [title="App wheel"][aria-current=true]').waitFor()
  assert(await tour.evaluate(v=>v.currentTime>=9.45 && v.currentTime<16))
  await click('.dial-centre')
  await p.waitForFunction(()=>window.master.gain.value>.45)
  await click('#back')
  await el('[data-project=hive-studio]').click()
  await p.waitForURL(url+'#room/desk/hive-studio')
  await p.reload()
  await el('#case[data-slug=hive-studio]').waitFor()
  await checkIllustrations('hive-studio')
  await click('#next-project')
  await p.waitForURL(url+'#room/desk/butterfly-effect')
  assert.equal(await el('.chapter-dial').count(),0)
  await el('#credits').waitFor()
  await el('#expand img').evaluate(i=>i.decode())
  await checkIllustrations('butterfly-effect')
  await shot('butterfly-effect')
  assert.match(await el('#credits').textContent(),/Varad Kulkarni and Vedanta Maheshwari/)
  await p.goto(url+'#room/phone')
  await el('.profile img').evaluate(im=>im.decode())
  assert.match(await el('.profile').innerText(),/rendering system in Blender/)
  assert.match(await el('.profile a').nth(1).getAttribute('href'),/4b4b36240/)
  assert.equal(await el('.contact a').last().getAttribute('href'),'https://www.instagram.com/_.netrom._/')
  assert(await el('.contact a').evaluateAll(links=>links.length===3 && links.every(a=>a.clientWidth+1>=a.scrollWidth)))
  await shot('phone')
  await click('[data-id="4"]')
  await p.waitForURL(url+'#room/tv')
  await el('.preview').waitFor()
  await shot('tv')
  assert.match(await el('.tv-card .dev-status').textContent(),/In development/)
  await click('.watch')
  await p.waitForURL(url+'#room/tv/port-09')
  await checkIllustrations('port-09')
  assert.match(await el('.study .dev-status').textContent(),/In development/)
  assert.equal(await el('#port-game,.launch-port').count(),0)
  const trailer=el('#films video')
  await trailer.evaluate(v=>v.play())
  await p.waitForFunction(()=>window.master.gain.value<.01)
  assert.equal(await trailer.evaluate(v=>v.duration),30)
  await trailer.evaluate(v=>v.pause())
  await p.waitForFunction(()=>window.master.gain.value>.45)
  assert.equal(await el('.thumbs button').count(),7)
  assert(await el('.study > #films:first-child').isVisible())
  await click('#frames')
  for(const thumb of await el('.thumbs button').all()){
    await thumb.click()
    await el('#expand img').evaluate(im=>im.decode())
  }
  await click('#back')
  await p.waitForURL(url+'#room/tv')
  await p.goto(url+'#room/prints/game-boy')
  await el('#print-tools').waitFor()
  await el('#image img').evaluate(i=>i.decode())
  await p.reload()
  await el('#print-tools').waitFor()
  await el('#image img').evaluate(i=>i.decode())
  await p.goto(url+'#room/game-boy/zombie-crash')
  await el('#films video').waitFor()
  await p.reload()
  await el('#films video').waitFor()
  if(width<500)await el('#case-room').tap()
  else await click('#case-room')
  await p.waitForURL(url+'#room')
  await el('nav [data-id="0"][aria-pressed="true"]').waitFor()
  assert(await el('#case').isHidden()&&await el('#desk').isHidden())
  assert.deepEqual(errors,[])
  console.log(width,'passed ·',stills,'stills ·',films,'films · 5 tracks · autoplay',autoplay,'· 3D · all four figures · TV film & gallery · deep links')
 }catch(error){console.error(errors);throw error}
 finally{await browser.close()}
}
server.listen(0,'127.0.0.1',async()=>{
 try{
  if(!process.env.MOBILE_ONLY)await check(1280,true)
  await check(393,false)
 }
 catch(error){console.error(error);process.exitCode=1}
 finally{server.close()}
})
