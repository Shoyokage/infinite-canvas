import * as T from 'three'
import {makeHands} from './hands.mjs'
import {installHandheld} from './handheld.mjs'
import {vert,frag,outlineVert,outlineFrag} from './room-shaders.mjs'
import {installDesk} from './desk.mjs'
const $=id=>document.getElementById(id)
const stage=$('stage'),tip=$('tip'),picture=$('image').firstElementChild,bar=document.querySelectorAll('nav button')
const names=['Infinite Canvas','Desk projects','Blender projects','About me','Port 09']
// Scene order follows the room navigation. File names preserve the original editions.
const prints=['03-Zero-Gravity','04-After-Hours','01-One-More-Life','05-Just-One-Scroll','02-Feedback']
const routes=['room','desk','game-boy','phone','tv']
const printTools=$('print-tools'),download=printTools.querySelector('a')
const printTitle=id=>prints[id].slice(3).replaceAll('-',' ')
const descriptions=['Four versions of the same person surrounded by floating records and prints','The artist at his vintage computer','Playing a Game Boy on the red sofa','Sitting with his phone beneath the web of threads','Watching images of himself on a wall of CRTs']
const rad=Math.PI/180,clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const data=n=>DATA.art?'data:image/jpeg;base64,'+DATA.art[n]:'scene/'+n+'.jpg'
const camera=new T.PerspectiveCamera(30,1,.23,200),scene=new T.Scene(),ray=new T.Raycaster()
const mats=[],hits=[],actors=[],unit={value:.04},scalePx={value:1}
let screenView=false,active=0,hover=0,printing=false,flat=false,renderer=null,raf=0,anim=null,cam,ready=false,drag=null,pinch=null
const pointers=new Map()
let width=innerWidth,height=innerHeight
const hands=makeHands(invalidate,reduced)
const consoleGame=installHandheld(()=>{go(2,true);bar[2].focus({preventScroll:true})},hands.press)
const desk=installDesk({
 select:(id,print=false,play=false)=>{printing=print;desk.restore();go(id,true,play)},
 printRoutes:routes,
 adjust:()=>move(target(active),300),
 canOpen:()=>ready,
})
// x,y,z, azimuth, pitch, vertical field and minimum width
const shots=[[0,4.749,0,45,21,34.9,50.06],[-10.526,7.679,4.818,28,26,13.922,12.877],[1.572,7.152,-7.439,54,30,13.393,10.02],[-.595,4.132,12.172,14,21,10.875,10.14],[11.61,5.366,3.851,45,24,14.955,14.815]]
function target(id){
 if(id===2&&screenView)return [1.892,7.98,-6.11,130,49,1.66,1.04,1,51,0]
 const a=shots[id].slice()
 if(width<height*.93&&id===0){a[4]=33;a[1]=4.749;a[6]=52.48}
 if(width<height*.93&&id===2){a[1]=7.344;a[3]=58;a[5]=12.45;a[6]=8.947}
 return a.concat(1,0,id>0&&desk.expanded?1:0)
}
function render(){
 if(!ready||flat||printing)return
 const [x,y,z,yaw,pitch,h,w,zoom]=cam,az=yaw*rad,el=pitch*rad
 const pad=height<570?102:width<731||height>width?222:129
 const ratio=width/height
 // Shift the frame, keeping the exact scene geometry and picking camera intact.
 const reveal=cam[9]||0,side=desk.sideBySide
 const insetX=side?reveal*width*.184:0,insetY=side?0:reveal*Math.min(99,height*.112)
 const measure=zoom*Math.max(w/ratio,h*height/Math.max(128,height-pad-insetY*1.37))
 const offset=height>width?-.04:-.016
 camera.fov=2*Math.atan(measure/152)/rad
 camera.setViewOffset(width,height,insetX,insetY-offset*height,width,height)
 unit.value=measure/height
 camera.position.set(x+76*Math.sin(az)*Math.cos(el),y+76*Math.sin(el),z+76*Math.cos(az)*Math.cos(el))
 camera.lookAt(x,y,z);camera.rotateZ((cam[8]||0)*rad);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 const closest=shots.slice(1).map(q=>Math.hypot(x-q[0],z-q[2]))
 const focus=closest.indexOf(Math.min(...closest))+1
 for(const obj of scene.children){
  const d=obj.userData
  obj.visible=!(d.west&&yaw<0 || d.north&&yaw>90)
  if(w<26 && focus===2 && yaw>67 && d.name.includes('leaves and lava'))obj.visible=false
  if(w<26 && focus===1 && d.name.includes('Sleeves and vinyl'))obj.visible=false
  if(w<26 && focus===2 && (yaw<5||yaw>72) && d.name.startsWith('Signals /'))obj.visible=false
  if(w<6.84 && d.name.startsWith('Signals /'))obj.visible=false
  if(w<26){
   if(d.name.startsWith('Signals / ')&&d.name!=='Signals / tangle'&&!d.name.startsWith('Signals / '+focus+' / '))obj.visible=false
   if(d.id&&focus!==d.id){
    const p=shots[d.id],dx=p[0]-x,dz=p[2]-z
    const forward=dx*Math.sin(az)+dz*Math.cos(az)
    if(forward>6&&Math.abs(dx*Math.cos(az)-dz*Math.sin(az))<10.7)obj.visible=false
   }
  }
 }
 renderer.render(scene,camera)
 if(screenView)consoleGame.fit(camera,width,height)
}
function invalidate(){if(!raf&&!flat&&!printing)raf=requestAnimationFrame(tick)}
function tick(now){
 raf=0
 if(printing||flat||!ready)return
 let pending=false
 if(anim){
  const t=clamp((now-anim.start)/anim.ms,0,1)
  const u=t*t*t*(t*(t*6-15)+10)
  cam=anim.from.map((a,i)=>lerp(a,anim.to[i],u))
  if(t===1)anim=null
  else pending=true
 }
 for(let j=1;j<=4;j++){
  const c=mats[j].uniforms.colorMix,to=(hover===j?1:0)
  c.value=reduced.matches||Math.abs(to-c.value)<.01?to:lerp(c.value,to,.245)
  if(c.value!==to)pending=true
 }
 if(hands.update(now))pending=true
 render()
 if(pending)invalidate()
}
function move(to,ms=860){
 if(reduced.matches||printing||flat){cam=to;anim=null}
 else anim={from:cam.slice(),to,start:performance.now(),ms}
 invalidate()
}
function highlight(id=0,x=0,y=0){
 if(id!==hover){hover=id;stage.style.cursor=id||screenView?'pointer':'grab';invalidate()}
 tip.hidden=!id||id===active
 if(id&&id!==active){
  tip.textContent=names[id]
  tip.style.transform='translate('+clamp(x+14,9,width-tip.offsetWidth-10)+'px,'+clamp(y-43,8,height-44)+'px)'
 }
}
function ui(){
 stage.style.cursor=screenView?'pointer':'grab'
 document.body.classList.toggle('print',printing||flat)
 document.body.classList.toggle('fallback',flat&&!printing)
 document.body.classList.toggle('close',!!active&&!printing)
 $('back').hidden=active===0
 $('print').lastElementChild.textContent=printing?(flat?'Illustration':'Explore 3D'):'View print'
 $('print').setAttribute('aria-label',$('print').title=printing?(flat?'Return to illustration':'Return to 3D'):'View print')
 $('print').firstElementChild.style.display=printing?'none':''
 if(printing){$('print').lastElementChild.style.display='inline';$('print').style.cssText='width:auto;padding:0 13px'}
 else{$('print').lastElementChild.style.display='';$('print').style.cssText=''}
 $('image').hidden=!printing&&!flat
 printTools.hidden=!printing
 if(printing||flat){
  if(printing){
   const file=prints[active]+'.png'
   download.href='prints/'+file
   download.download=file
   download.setAttribute('aria-label','Save '+printTitle(active)+' as PNG')
   printTools.querySelector('small').textContent='0'+(active+1)+' / 05'
   printTools.querySelector('strong').textContent=printTitle(active)
   picture.src=download.href
  }else picture.src=data([7,1,2,3,6][active])
  picture.alt=descriptions[active]
  picture.classList.toggle('room',!printing&&!active)
 }
 for(let i=0;i<5;i++)bar[i].setAttribute('aria-pressed',String(active===i))
 $('hint').querySelector('b').textContent=screenView&&!printing?'Roof Rush':flat?'Illustrated view':active?names[active]:'Pick a figure'
 $('hint').querySelector('span').textContent=flat?'WebGL 2 unavailable':active===2?(screenView?'Space jumps · ↓ slams':'Tap again to play Roof Rush'):'Drag to orbit'
 document.title=active?names[active]+' / Infinite Canvas':'Infinite Canvas'
 desk.scene(active,printing,screenView)
 hands.enable(screenView&&!printing&&!flat)
 consoleGame.show(screenView&&!printing,flat)
}
function go(id,reset=false,play=false){
 screenView=play||(id===2&&active===2&&!printing&&!reset&&!screenView)
 bar[2].title=screenView?'Back to the sofa (2)':id===2?'Play Roof Rush (2)':'Playing Game Boy (2)'
 highlight()
 if(id>0&&!reset)desk.restore()
 active=id;ui()
 move(target(id))
}
function toggle(){
 printing=!printing;anim=null;highlight();ui()
 cam=target(active);invalidate()
}
function home(){
 if(!document.getElementById('case').hidden){desk.close();return}
 printing=false
 go(0)
}
function zoomBy(mult,instant=false){
 if(printing)return
 const to=(anim?.to||cam).slice();to[7]=clamp(to[7]*mult,.234,1.55)
 if(instant){cam=to;anim=null;invalidate()}else move(to,237)
}
function resize(){
 width=innerWidth;height=innerHeight
 if(renderer){
  const dpi=Math.max(1,Math.min(devicePixelRatio,2,Math.sqrt(3960000/(width*height))))
  scalePx.value=dpi;renderer.setPixelRatio(dpi);renderer.setSize(width,height,false)
 }
 cam=target(active);anim=null;invalidate()
}
function project(p){
 let v=new T.Vector3(...p).project(camera)
 return [(v.x+1)*width/2,(1-v.y)*height/2]
}
// The tape cluster follows the head in every pose. Center the hit area across
// the crown so off-center strips and projecting hair don't bias a small target.
const crowns=Object.fromEntries(Object.entries(DATA.tapes).map(([id,pts])=>[id,
 pts.reduce((avg,p)=>avg.map((v,i)=>v+p[i]/pts.length),[0,0,0])
]))
function pick(x,y,touch=false){
 if(!ready||flat||printing)return 0
 ray.setFromCamera({x:x/width*2-1,y:1-y/height*2},camera)
 // Prioritize the visible figure, then their chair, props and desk.
 let nearest=ray.intersectObjects(hits.filter(o=>o.visible),false).find(h=>h.object.geometry.attributes.spec.getX(h.face.a)!==11)
 if(nearest?.object.userData.actor)return nearest.object.userData.id
 let best=0,dist=Infinity
 for(const a of actors){
  if(!a.visible)continue
  const id=a.userData.id,p=crowns[id]
  const pts=project([p[0],p[1]-.99,p[2]])
  const d=Math.hypot(x-pts[0],y-pts[1])
  if(d<Math.max(touch?24:20,1.729/unit.value)&&d<dist){best=id;dist=d}
 }
 return best||nearest?.object.userData.id||0
}
const distance=()=>{const [a,b]=Array.from(pointers.values());return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
function orbit(from,x,y){
 cam=from.slice()
 const low=screenView?108:active?-75:1.5,high=screenView?145:active?150:88.5
 cam[3]=clamp(from[3]-x*195/Math.max(530,width),low,high)
 cam[4]=clamp(from[4]+y*136/height,screenView?33:4,screenView?67:82)
 if(!active){
   cam[1]=8.35-3.91*Math.sin(cam[4]*rad*2.48);cam[5]=Math.max(28,17.42*Math.cos(cam[4]*rad)+32.73*(Math.sin(cam[3]*rad)+Math.cos(cam[3]*rad))*Math.sin(cam[4]*rad)+1.28)
 }
 invalidate()
}
let hoverMove=null
stage.addEventListener('pointerdown',e=>{
 if(!ready||printing||e.button!==0)return
 if(screenView){
   // Keep focus in the running game while interacting with the 3D controls.
   e.preventDefault()
   if(document.body.classList.contains('touch-arcade')){
     if(e.isPrimary)consoleGame.input(hands.onPad(e.clientX,e.clientY,camera,width,height))
     return
   }
   if(anim)return
 }
 anim=null;highlight();stage.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(pointers.size===1)drag={x:e.clientX,y:e.clientY,from:cam.slice(),moved:false}
 else{drag=null;pinch={d:distance(),z:cam[7]}}
})
stage.addEventListener('pointermove',e=>{
 if(!ready||printing)return
 if(pointers.has(e.pointerId)){
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(pinch&&pointers.size>=2){cam[7]=clamp(pinch.z*pinch.d/distance(),.234,1.55);invalidate();return}
  if(!drag)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(Math.hypot(dx,dy)>5)drag.moved=true
  if(drag.moved){stage.classList.add('drag');orbit(drag.from,dx,dy)}
 }else if(e.pointerType!=='touch'&&!anim&&!screenView){
  if(hoverMove)cancelAnimationFrame(hoverMove)
  hoverMove=requestAnimationFrame(()=>{hoverMove=null;if(!drag&&!anim&&!printing)highlight(pick(e.clientX,e.clientY),e.clientX,e.clientY)})
 }
})
function release(e){
 if(!pointers.has(e.pointerId))return
 const click=!pinch&&drag&&!drag.moved&&e.type==='pointerup'
 pointers.delete(e.pointerId);drag=null
 if(!pointers.size)pinch=null
 stage.classList.remove('drag')
 if(click){
  if(screenView){
   consoleGame.input(hands.onPad(e.clientX,e.clientY,camera,width,height))
   return
  }
  const id=pick(e.clientX,e.clientY,e.pointerType==='touch')
  if(id)go(id)
  else if(active)go(0)
 }
}
for(const name of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(name,release)
stage.addEventListener('pointerleave',()=>{if(hoverMove)cancelAnimationFrame(hoverMove);highlight()})
stage.addEventListener('wheel',e=>{e.preventDefault();if(document.body.classList.contains('touch-arcade'))return;highlight();zoomBy(Math.exp(clamp(e.deltaY*(e.deltaMode===1?.026:.00156),-.283,.283)),true)},{passive:false})
picture.onclick=e=>{
 if(active||printing)return
 const r=picture.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
 const pins=[[.201,.483],[.594,.345],[.434,.735],[.873,.583]]
 const d=pins.map(p=>Math.hypot(.8*(x-p[0]),y-p[1]))
 if(Math.min(...d)<.313)go(d.indexOf(Math.min(...d))+1)
}
let startSwipe
picture.addEventListener('touchstart',e=>{
 startSwipe=printing&&e.touches.length===1?e.touches[0]:null
},{passive:true})
picture.addEventListener('touchend',e=>{
 if(!startSwipe||!printing)return
 const end=e.changedTouches[0],dx=startSwipe.clientX-end.clientX,dy=startSwipe.clientY-end.clientY
 startSwipe=null
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.6)go((active+5+Math.sign(dx))%5)
},{passive:true})
bar.forEach((b,i)=>b.onclick=()=>go(i))
$('brand').onclick=home;$('back').onclick=home;$('print').onclick=toggle
$('home').onclick=()=>go(active,true,screenView&&!printing);$('plus').onclick=()=>zoomBy(.804);$('minus').onclick=()=>zoomBy(1.244)
window.addEventListener('resize',resize)
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||desk.busy||!ready||e.altKey||e.metaKey||e.ctrlKey)return
 if(e.key==='Escape')return printing?toggle():home()
 if(/^[0-4]$/.test(e.key))go(Number(e.key))
 if(e.key==='ArrowRight'||e.key==='ArrowLeft')go((active+(e.key==='ArrowRight'?1:4))%5)
 if(e.key==='='||e.key==='+')zoomBy(.804)
 if(e.key==='-')zoomBy(1.244)
 if(e.key.toLowerCase()==='r')go(active,true)
 if(e.key.toLowerCase()==='p')toggle()
})
function fallback(err){
 console.warn('Using the illustrated edition.',err?.message||'')
 flat=ready=true;ui();$('load').hidden=true;desk.ready()
}
async function init(){
 resize()
 const view=document.createElement('canvas'),ctx=view.getContext('webgl2',{alpha:true,antialias:true})
 if(!ctx||!window.DecompressionStream)return fallback()
 renderer=new T.WebGLRenderer({canvas:view,context:ctx,alpha:true,antialias:true})
 renderer.setClearColor(0xfaf4e9,0)
 stage.append(view)
 resize()
 view.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()})
 let source
 if(DATA.geometry){
   const raw=atob(DATA.geometry),bytes=new Uint8Array(raw.length)
   DATA.geometry=null
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
   source=new Blob([bytes]).stream()
 }else{
   const response=await fetch('scene/mesh.bin')
   if(!response.ok)throw new Error('Room geometry unavailable')
   source=response.body
 }
 const stream=source.pipeThrough(new DecompressionStream('gzip'))
 const loader=new T.TextureLoader()
 const [world,...tex]=await Promise.all([new Response(stream).arrayBuffer(),...[5,0,4].map(n=>loader.loadAsync(data(n)))])
 for(const t of tex)t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
 const edge=new T.ShaderMaterial({uniforms:{unit},vertexShader:outlineVert,fragmentShader:outlineFrag,side:T.BackSide})
 for(let j=0;j<=4;j++){
  const uniforms={unit,scalePx,colorMix:{value:0},atlas:{value:tex[0]},master:{value:tex[1]},tvFace:{value:tex[2]}}
  mats.push(new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:frag,side:T.DoubleSide}))
 }
 const src=new DataView(world)
 let o=0
 for(const desc of DATA.meta){
  const {name,id,actor,count,elements}=desc,geo=new T.BufferGeometry()
  const pt=new Float32Array(count*3),nm=new Float32Array(count*3),uv=new Float32Array(count*2),sp=new Float32Array(count*2)
  for(let j=0;j<count;j++,o+=16){
   for(let k=0;k<3;k++){
    pt[3*j+k]=src.getInt16(o+2*k,true)/1000
    nm[3*j+k]=src.getInt8(o+6+k)/127
   }
   sp[2*j]=src.getUint8(o+9);sp[2*j+1]=src.getUint16(o+14,true)/65535
   uv[2*j]=src.getUint16(o+10,true)/65535;uv[2*j+1]=src.getUint16(o+12,true)/65535
  }
  const index=new Uint32Array(world,o,elements);o+=4*elements
  geo.setIndex(new T.BufferAttribute(index,1))
  for(const [name,ar,size] of [['position',pt,3],['normal',nm,3],['spec',sp,2],['uv',uv,2]])geo.setAttribute(name,new T.BufferAttribute(ar,size))
  if(id===2&&actor)hands.bind(name,geo)
  const m=new T.Mesh(geo,mats[id])
  m.name=name;m.userData={...desc,west:/west wall|pinboard|Cabinet/.test(name),north:/north wall|print wall|casement/.test(name)}
  if(id)hits.push(m)
  if(actor)actors.push(m)
  scene.add(m)
  const outline=[]
  for(let j=0;j<elements;j+=3)if(sp[index[j]*2+1]>.0001)outline.push(index[j],index[j+1],index[j+2])
  if(outline.length){
   const og=new T.BufferGeometry()
   og.setAttribute('position',geo.attributes.position);og.setAttribute('normal',geo.attributes.normal);og.setAttribute('spec',geo.attributes.spec);og.setIndex(outline)
   const lines=new T.Mesh(og,edge);lines.userData=m.userData;lines.renderOrder=1;scene.add(lines)
  }
 }
 ready=true;ui();render();$('load').hidden=true;desk.ready()
}
init().catch(fallback)
