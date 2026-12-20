import {Vector4} from 'three'
import {installRunner} from './runner.js'

// Project the original LCD's top left, top right and bottom left from the
// console's local axes into CSS coordinates. Keep homogeneous W so the game
// follows the perspective of the glass without rendering the room every tick.
const corners=[[2.3684,8.2477,-5.6474],[1.5738,8.2477,-5.5077],[2.2571,7.9398,-6.2804]]
const size=384
export function installHandheld(exit,onPress){
 const game=document.querySelector('.arcade')
 const cue=note=>{
   if(parent!==window)parent.postMessage({type:'arcade-cue',note},location.protocol==='file:'?'*':location.origin)
 }
 const runner=installRunner({game,page:document.body,cue,onExit:exit,onPress})
 function show(visible,flat){
   document.body.classList.toggle('playing-console',visible)
   game.classList.toggle('standalone',flat)
   if(flat)game.style.removeProperty('transform')
   runner.open(visible)
 }
 function fit(camera,width,height){
   if(game.hidden)return
   const [origin,right,down]=corners.map(point=>{
     const p=new Vector4(...point,1).applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix)
     return p.set((p.w+p.x)*width/2,(p.w-p.y)*height/2,0,p.w)
   })
   const scale=1/origin.w
   const column=v=>v.sub(origin).multiplyScalar(scale/size).toArray()
   const m=[...column(right),...column(down),0,0,1,0,...origin.multiplyScalar(scale).toArray()]
   game.style.transform='matrix3d('+m.join(',')+')'
 }
 function input(pad){
   game.querySelector('.playfield').focus({preventScroll:true})
   if(pad&&game.dataset.state==='running')runner.slam()
   else runner.play()
 }
 return {show,fit,input}
}
