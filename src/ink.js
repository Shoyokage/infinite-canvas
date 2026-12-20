/* Paper grain, marginalia and threads belong to the hero only. */
(()=>{
const $=q=>document.querySelector(q)
let seed=218245
const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
const root=document.documentElement
function texture(){
  const c=document.createElement('canvas')
  c.width=214;c.height=214
  const ctx=c.getContext('2d'),data=ctx.createImageData(c.width,c.height)
  for(let i=0;i<data.data.length;i+=4){
    const n=random(),z=130+random()*105
    data.data[i]=38;data.data[i+1]=25;data.data[i+2]=21
    data.data[i+3]=n>.993?z:n>.958?random()*107:random()*30
  }
  ctx.putImageData(data,0,0)
  root.style.setProperty('--grain','url('+c.toDataURL()+')')
}
texture()
function panel(name){
 const node=$(name),ctx=node.getContext('2d')
 ctx.clearRect(0,0,node.width,node.height)
 ctx.lineCap=ctx.lineJoin='round'
 return ctx
}
function stroke(c,f,r,col,jitter=.8,fiber=5){
 const path=(offset)=>{c.beginPath();for(let n=0;n<=142;n++){let t=n/142,[x,y]=f(t),[ax,ay]=f(t+.0001),a=Math.atan2(ay-y,ax-x),u=offset*r(t)+(random()-.5)*jitter
    c.lineTo(x-u*Math.sin(a),y+u*Math.cos(a))}}
 c.fillStyle=c.strokeStyle=col;c.lineWidth=1
 const side=sgn=>Array.from({length:140},(_,n)=>{let t=n/139,[x,y]=f(t),[ax,ay]=f(t+.0001),a=Math.atan2(ay-y,ax-x),u=sgn*r(t)+(random()-.5)*jitter
   return [x-u*Math.sin(a),y+u*Math.cos(a)]})
 c.beginPath();for(const v of [...side(1),...side(-1).reverse()])c.lineTo(...v)
 c.closePath();c.fill()
 for(let k=0;k<fiber;k++){c.globalAlpha=random()*.46+.36;path((k%2?1:-1)*(1+random()*.22));c.stroke()}
 c.globalAlpha=1
}
function draw(){
 seed=135
 const red=getComputedStyle(root).getPropertyValue('--red').trim()
 const c=panel('.rays')
 ;[[12,112,110,152],[57,35,138,124],[147,8,164,99]].forEach(([x,y,endX,endY])=>{
  stroke(c,t=>[x+(endX-x)*t,y+(endY-y)*t],t=>11*(1-t)+3,red,3,4)
 })
 const line=panel('.underline')
 stroke(line,t=>[14+t*1176,61-142*t+123*t*t+1.3*Math.sin(14*t)],t=>.69+13*Math.sin(t*Math.PI)**.37*(1.1-.58*t),red,3,9)
 stroke(line,t=>[185+916*t,80-138*t+107*t*t],t=>.28+6.5*Math.sin(t*Math.PI)**.6,red,2,6)
 strings()
}
function strings(){
 const c=$('.strings'),b=c.getBoundingClientRect(),w=b.width,h=b.height,ratio=Math.min(2,devicePixelRatio||1)
 if(!w||!h)return
 c.width=Math.round(w*ratio);c.height=Math.round(h*ratio)
 const ctx=c.getContext('2d')
 ctx.scale(ratio,ratio);ctx.lineCap='round'
 const p=$('.scene').getBoundingClientRect(),x=p.x-b.x,y=p.y-b.y,k=p.width
 const css=getComputedStyle(root),red=css.getPropertyValue('--red').trim(),blue=css.getPropertyValue('--accent').trim()
 const stroke=(color,points)=>{
   ctx.lineWidth=Math.max(1.8,Math.min(3,k*.0068))
   ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(...points.shift())
   for(const pt of points)ctx.bezierCurveTo(...pt)
   ctx.stroke()
 }
 const eye=$('.eye').getBoundingClientRect(),ex=eye.x-b.x+eye.width*.5
 const ey=Math.max(eye.y-b.y+eye.height*.54,x<20?$('header').getBoundingClientRect().bottom-b.y+14:0)
 if(y<2&&x>w*.33){
   const a=$('.pass').getBoundingClientRect(),ay=a.bottom-b.y
   const low=ay+(h-ay)*.27
   stroke(blue,[[-28,low-h*.08],[w*.06,low-h*.12,w*.037,low+h*.1,w*.012,low+h*.05],[w*.003,low+w*.01,w*.066,low-h*.035,w*.153,low-h*.005],[w*.345,low+h*.08,x-k*.34,h*.93,x+k*.17,h*.8]])
   stroke(red,[[x+k*.28,h*.29],[x+.04*k,h*.04,ex+w*.14,ey,ex,ey],[ex-w*.21,ey,ex-w*.12,h*.01,ex-w*.04,h*.04],[ex+w*.05,h*.08,ex+w*.04,h*.02,ex+w*.04,-14]])
 }else if(x>20){
   stroke(red,[[-20,ey*.94],[ex*.4,ey*.64,ex*.6,ey,ex,ey],[ex+.56*k,ey,w-.07*k,y-.18*k,x+.55*k,y+.09*k]])
   stroke(blue,[[-18,h*.65],[x*.48,h*.7,x*.29,h*.94,x*.12,h*.83],[x*.01,h*.74,x*.61,h*.65,x+.1*k,h*.77]])
 }else{
   stroke(red,[[-18,ey*.92],[ex*.4,ey*.55,ex*.6,ey*1.04,ex,ey],[ex+.34*k,ey-k*.04,ex+.05*k,y+.03*k,ex+.23*k,y+.1*k]])
   stroke(blue,[[-10,y-.08*k],[k*.18,y-.12*k,k*.18,y+.11*k,k*.3,y+.17*k]])
 }
}
window.addEventListener('themechange',draw)
draw()
let pending=0
if(document.fonts)document.fonts.ready.then(strings)
setTimeout(strings,900)
const bounds=new ResizeObserver(()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(strings)})
bounds.observe($('.page'));bounds.observe($('.scene'))
})()
