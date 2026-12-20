// Exercise the actual mobile controls with Chrome's multi-touch input.
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const root=process.env.BASE||'http://127.0.0.1:4173/'
const capture=process.env.CAPTURE
async function play(browser,width,height) {
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce',colorScheme:'light'})
 const cdp=await p.context().newCDPSession(p)
 p.setDefaultTimeout(19000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const dispatch=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
 const snap=async name=>{if(capture)await p.screenshot({path:capture+'/'+name+'-'+width+'.png'})}
 try{
   await p.goto(root,{waitUntil:'domcontentloaded'})
   await p.locator('.handheld').tap()
   await p.locator('.gamepad .jump').waitFor()
   await snap('mobile-hero')
   await p.locator('.gamepad .jump').tap()
   await p.locator('.gamepad[data-airborne]').waitFor()
   await p.locator('.gamepad .slam').tap()
   await p.locator('.gamepad:not([data-airborne])').waitFor()
   await p.locator('.stop').tap()
   assert(!(await p.locator('.gamepad').isVisible()))
   await p.evaluate(()=>{
     window.notes=[]
     window.addEventListener('message',e=>{if(e.data?.type==='arcade-cue')notes.push(e.data.note)})
   })
   await p.goto(root+'#room/game-boy/play')
   const el=s=>p.frameLocator('.room-window iframe').locator(s)
   await el('.gamepad .jump').waitFor()
   await el('#load').waitFor({state:'hidden'})
   await p.locator('.doorway.ready').waitFor()
   await p.waitForTimeout(300)
   const rects={}
   for(const sel of ['.playfield','.stick','.gamepad .jump','.gamepad .slam','.stop','.pause']){
     const box=rects[sel]=await el(sel).boundingBox()
     assert(box && box.width>=44 && box.height>=44,sel+' is too small')
     assert(box.x>=0 && box.y>=0 && box.x+box.width<=width+1 && box.y+box.height<=height+1,sel+' outside visible area')
   }
   await snap('mobile-console')
   const center=(s,id)=>{
     const r=rects[s]
     return {id,x:r.x+r.width/2,y:r.y+r.height/2}
   }
   const stick=center('.stick',1),jump=center('.gamepad .jump',2)
   const up={...stick,y:stick.y-32},down={...stick,y:stick.y+32}
   await el('.playfield').tap()
   await dispatch('touchStart',stick)
   await dispatch('touchMove',up)
   await p.waitForFunction(()=>notes.includes(62))
   await dispatch('touchStart',up,jump)
   await p.waitForFunction(()=>notes.includes(76))
   await dispatch('touchMove',down,jump)
   await p.waitForFunction(()=>notes.includes(49))
   await dispatch('touchEnd')
   await el('.stick:not([data-held])').waitFor()
   assert.equal(await el('.arcade').getAttribute('data-state'),'running')
   await dispatch('touchStart',stick)
   await dispatch('touchCancel')
   await el('.stick:not([data-held])').waitFor()
   await el('.pause').tap()
   await el('.arcade[data-state=paused]').waitFor()
   await el('.pause').tap()
   await el('.gamepad .jump').tap()
   await snap('mobile-run')
   await el('.stop').tap()
   await el('#desk.renders').waitFor()
   assert(await el('nav').isVisible())
   assert(!(await el('.gamepad').isVisible()))
   assert.deepEqual(errors,[])
   console.log(width,height,'pass · hero · joystick up · second thumb jump · slam down · cancel · pause · resume · exit')
 }finally{await p.close()}
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
   for(const [w,h] of [[393,852],[844,390],[320,568]])await play(browser,w,h)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
