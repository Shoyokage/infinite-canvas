import {Vector3, Euler, Quaternion, MathUtils} from 'three'

// The two baked meshes share the handheld's original modelling frame.
// Transform just the fingers and the button caps. The ink pass shares the
// same position buffer, so it follows the pose without a second rig.
const center=new Vector3(.03,7.685,4.25)
 .applyAxisAngle(new Vector3(0,1,0),.174).add(new Vector3(1.1,0,-10.36))
const orientation=new Quaternion().setFromEuler(new Euler(-1.124,Math.PI+.174,0,'YXZ'))
const inverse=orientation.clone().invert()
const size=1.045
const local=(x,y,z)=>new Vector3(x,y,z).multiplyScalar(size).applyQuaternion(orientation).add(center)
const pad=local(-.339,-.376,.266),button=local(.244,-.378,.275),tip=local(.465,-.286,.275)
export function makeHands(invalidate,reduced){
 const parts=[]
 const pose=new Vector3()
 let lastPress=-Infinity,lastPad=-Infinity,second=false,active=false,dirty=false
 function bind(name,geo){
   const hand=name==='02 / One more life'
   if(!hand&&name!=='02 / Pocket console')return
   const {position,spec}=geo.attributes,points=[]
   for(let i=0;i<position.count;i++){
     const mat=spec.getX(i),edge=Math.round(1000*spec.getY(i))
     const thumb=hand&&((mat===6&&edge===12)||(mat===5&&edge===6))
     const palm=hand&&mat===6&&edge===18
     const cap=!hand&&edge===6&&(mat===0||mat===27)
     if(!thumb&&!palm&&!cap)continue
     const base=new Vector3().fromBufferAttribute(position,i)
     const p=base.clone().sub(center).applyQuaternion(inverse).divideScalar(size)
     if(p.y>0||p.y< -1.1||Math.abs(p.x)>1.24||Math.abs(p.z)>.6)continue
     // Blend motion out at the thumb joint and the wrist.
     const weight=palm?.17*MathUtils.smoothstep(p.y,-.8,-.38):
       MathUtils.smoothstep(.904-Math.abs(p.x),.014,.45)
     points.push({i,base,p,weight,cap})
   }
   if(points.length)parts.push({position,points})
 }
 function press(action){
   if(reduced.matches||!active)return
   if(action==='slam'||action==='bounce')lastPad=performance.now()
   else {lastPress=performance.now();second=action==='double'}
   invalidate()
 }
 function enable(on){
   if(active===on)return
   active=on;lastPad=lastPress=-Infinity
   if(!on&&dirty)update(performance.now())
 }
 // A short, firm downstroke and a longer release, driven only by input.
 function pulse(dt){
   return MathUtils.smoothstep(dt,0,48)*(1-MathUtils.smoothstep(dt,100,290))
 }
 function update(now){
   const a=active&&!reduced.matches?pulse(now-lastPress):0
   const d=active&&!reduced.matches?pulse(now-lastPad):0
   const moving=active&&!reduced.matches&&now-Math.max(lastPress,lastPad)<290
   if(!moving&&!dirty)return false
   for(const {position,points} of parts){
     for(const {i,base,p,weight,cap} of points){
       const left=p.x<0
       if(cap){
         const depth=left?d:(p.x<.355)===second?a:0
         pose.set(0,0,-.032*depth)
       }else if(left){
         pose.set(.044*a+.041*d,.041*a-.105*d,-.02*a-.045*d).multiplyScalar(weight)
       }else{
         pose.set((second?-.154:-.035)*a,-.071*a+.03*d,-.052*a-.016*d).multiplyScalar(weight)
       }
       pose.multiplyScalar(size).applyQuaternion(orientation).add(base)
       position.setXYZ(i,pose.x,pose.y,pose.z)
     }
     position.clearUpdateRanges()
     const start=points[0].i
     position.addUpdateRange(start*3,(points[points.length-1].i-start+1)*3)
     position.needsUpdate=true
   }
   dirty=moving
   return moving
 }
 // Use projected positions so the D-pad stays tappable after orbit or zoom.
 function onPad(x,y,camera,width,height){
   const dist=p=>{
     const v=p.clone().project(camera)
     return Math.hypot(x-(v.x+1)*width/2,y-(1-v.y)*height/2)
   }
   const l=pad.clone().project(camera),r=tip.clone().project(camera)
   const radius=Math.hypot((l.x-r.x)*width,(l.y-r.y)*height)*.17
   return dist(pad)<Math.max(23,radius)&&dist(pad)<dist(button)
 }
 return {bind,enable,press,update,onPad}
}

