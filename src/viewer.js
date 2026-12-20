const $=s=>document.getElementById(s)
const stage=$('stage'),root=$('gallery'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const add=(box,tag,cls,text='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;box.append(el);return el}
const button=(box,name,fn,cls='ghost')=>{const b=add(box,'button',cls,name);b.onclick=fn;return b}
let visible=[],selected,current,rail='',slide,showing=false,moving=false
let w,h,unit,columns,rows,frame=0,activeTap,oldPinch,intro=true
const touches=new Map(),nodes=new Map()
const cam={x:0,y:0,zoom:1},dest={x:0,y:0,zoom:1}
const velocity={x:0,y:0}
const limit=(n,min,max)=>Math.min(max,Math.max(min,n))
function item(n){
 const el=add(root,'button','tile')
 el.classList.toggle('silkPick',!!n.silkPick)
 el.setAttribute('aria-label',n.title+(n.silkPick?' · Silk pick':''));el.dataset.id=n.id;el.tabIndex=-1
 el.onclick=e=>{if(e.detail===0){if(showing)enlarge(n);else toggle(n)}}
 el.setAttribute('aria-pressed',String(picks.has(n.id)))
 const card=add(el,'div','')
 card.style.background=n.bg||'#333535'
 image(add(card,'img',''),n)
 nodes.set(n.id,el)
 if(intro&&!reduced)card.animate([{opacity:0,scale:".92"},{opacity:1,scale:"1"}],{duration:380,delay:nodes.size*12,fill:"backwards"})
 return el
}
function invalidate(){
 if(!frame)frame=requestAnimationFrame(render)
}
function size(){
 const resized=w&&w!==stage.clientWidth
 w=stage.clientWidth;h=stage.clientHeight
 unit=Math.min(w/Math.min(4.75,Math.max(2.1,w/260)),Math.max(94,h-196)/2.58)
 if(w<600)unit=Math.min(w/1.84,Math.max(94,h-173)/2.58)
 columns=Math.max(1,Math.round(Math.sqrt(visible.length*1.6)))
 if(mode==="compare"&&visible.length===4)columns=w>930&&w>h*1.34?4:2
 rows=Math.ceil(visible.length/columns)
 if(resized&&visible.length<=4){reset();Object.assign(cam,dest)}
 invalidate()
}
const wrap=(value,span)=>value-Math.round(value/span)*span
function render(){
 frame=0
 if(!w||!visible.length)return
 if(reduced){velocity.x=velocity.y=0}
 if(!touches.size&&!reduced){
   dest.x+=velocity.x;dest.y+=velocity.y;velocity.x*=.90;velocity.y*=.90
 }
 const smooth=reduced||touches.size?1:.19
 cam.x+=(dest.x-cam.x)*smooth;cam.y+=(dest.y-cam.y)*smooth;cam.zoom+=(dest.zoom-cam.zoom)*smooth
 const step=unit*cam.zoom
 root.classList.toggle('far',step<136)
 const r=Math.max(w*.93,step*2.95),rv=Math.max(h*1.11,step*3.05)
 const keep=new Set(),jobs=[]
 const maxX=w*.56+step*.43,maxY=h*.56+step*.46
 const wide=w>890&&h>530&&cam.zoom<.86&&cam.zoom>fitZoom()*1.13
 const fade=wide?limit((.86-cam.zoom)/.14,0,1)*limit((cam.zoom/fitZoom()-1.13)*4,0,1):0
 let focusDist=Infinity
 for(let i=0;i<visible.length;i++){
   const n=visible[i],row=Math.floor(i/columns),col=i%columns
   const count=Math.min(columns,visible.length-row*columns)
   const dx=wrap((col+((row%2)*.23))*columns/count-cam.x,columns)
   const dy=wrap(row-cam.y,rows)
   if(Math.abs(dx)*step>maxX||Math.abs(dy)*step*.87>maxY)continue
   const u=dx*step/r,v=dy*step*.87/rv
   const curtain=1-fade*limit(Math.max((Math.abs(dx)*step/w-.412)*15,(Math.abs(dy)*step*.87/h-.306)*15),0,1)
   if(curtain<.02)continue
   if(Math.abs(u)>1.23||Math.abs(v)>1.24)continue
   const z=r*(1-Math.cos(u))+rv*(1-Math.cos(v))
   // Cards are tangent to the inner surface. CSS perspective keeps them sharp at any zoom.
   const px=r*Math.sin(u),py=rv*Math.sin(v)-(showing?0:29),depth=-z*.56
   const perspective=1350/(1350-depth)
   if((Math.abs(px)-step*.62)*perspective>w*.56||(Math.abs(py)-step*.52)*perspective>h*.60)continue
   const dist=Math.hypot(u,v)
   if(dist<focusDist){current=n;focusDist=dist}
   jobs.push({n,dist,u,v,px,py,depth,curtain})
 }
 jobs.sort((a,b)=>a.dist-b.dist)
 for(const {n,dist,u,v,px,py,depth,curtain} of jobs){
   keep.add(n.id)
   const element=nodes.get(n.id)||item(n)
   const ratio=limit((n.width||600)/(n.height||600),.42,2.4)
   const width=Math.min(.807,.708*ratio)*step*Math.max(.41,1-.52*dist*dist),height=width/ratio
   element.style.width=width+'px';element.style.height=height+'px'
   element.style.transform='translate3d('+px+'px,'+py+'px,'+depth+'px) translate(-50%,-50%) rotateY('+(-u*.72)+'rad) rotateX('+(v*.68)+'rad)'
   element.style.opacity=String(curtain*limit(1.1-dist*.32,.54,1))
 }
 for(const [id,el] of nodes)if(!keep.has(id)){el.remove();nodes.delete(id)}
 $('dome').style.backgroundPosition=(-cam.x*44)+'px '+(-cam.y*44)+'px'
 intro=false
 if(Math.abs(velocity.x)+Math.abs(velocity.y)>.00035||Math.abs(dest.x-cam.x)+Math.abs(dest.y-cam.y)+Math.abs(dest.zoom-cam.zoom)>.0005)invalidate()
}
function reset(){
 if(!visible.length)return
 velocity.x=velocity.y=0
 const wide=visible.length>20&&w>900
 Object.assign(dest,{x:wide?Math.floor(columns/2):0,y:wide?Math.floor(rows/2)-.5:0,zoom:wide?Math.min(.72,w/(8.3*unit),h/(5.52*unit)):visible.length<5?.79:1})
 if((mode==='similar'||mode==='designs')&&visible.length>4&&visible.length<21&&w>620){dest.x=(columns-1)/2;dest.y=(rows-1)/2;dest.zoom=Math.min(1.06,fitZoom()*1.14)}
 if(visible.length<=4&&w>620)dest.zoom=Math.max(.65,Math.min(1.84,(h-192)/(.8*unit*rows),w/((columns+.1)*unit)))
 if(visible.length>1&&visible.length<5){dest.x=(Math.min(visible.length,columns)-1)/2;dest.y=(rows-1)/2}
 invalidate()
}
function center(n){
 const i=visible.indexOf(n)
 if(i<0)return
 velocity.x=velocity.y=0
 const r=Math.floor(i/columns)
 dest.x+=wrap((i%columns+(r%2)*.23)*columns/Math.min(columns,visible.length-r*columns)-dest.x,columns);dest.y+=wrap(r-dest.y,rows)
 invalidate()
}
const zoom=f=>{dest.zoom=limit(dest.zoom*f,Math.min(.23,fitZoom()),3.2);invalidate()}
function fitZoom(){return Math.min(1,w/(unit*(columns+1)),Math.max(90,h-155)/(unit*.87*(rows+1)))}
$('fit').onclick=()=>{reset();dest.zoom=fitZoom();dest.x=(columns-1)/2;dest.y=(rows-1)/2}
function distance(){const [a,b]=touches.values();return Math.hypot(a.x-b.x,a.y-b.y)}
stage.onpointerdown=e=>{
 if(e.button!==0)return
 stage.focus({preventScroll:true})
 stage.setPointerCapture(e.pointerId);velocity.x=velocity.y=0
 const p={x:e.clientX,y:e.clientY}
 touches.set(e.pointerId,p)
 activeTap={...p,id:document.elementsFromPoint(e.clientX,e.clientY).find(el=>el.classList.contains('tile'))?.dataset.id,time:performance.now()}
 moving=touches.size>1
 if(touches.size===2)oldPinch=distance()
}
stage.onpointermove=e=>{
 const last=touches.get(e.pointerId)
 if(!last)return
 const p={x:e.clientX,y:e.clientY}
 touches.set(e.pointerId,p)
 if(touches.size===2){const d=distance();zoom(d/Math.max(1,oldPinch));oldPinch=d;return}
 if(!moving&&Math.hypot(p.x-activeTap.x,p.y-activeTap.y)<5)return
 moving=true;stage.classList.add('drag')
 const sx=(last.x-p.x)/(unit*cam.zoom),sy=(last.y-p.y)/(unit*cam.zoom*.87)
 dest.x+=sx;dest.y+=sy
 velocity.x=limit(sx*.43,-.12,.12);velocity.y=limit(sy*.43,-.12,.12)
 invalidate()
}
stage.onpointerup=e=>{
 touches.delete(e.pointerId)
 if(!touches.size){
   stage.classList.remove('drag')
   if(!activeTap)return
   if(!moving&&activeTap?.id&&Math.hypot(e.clientX-activeTap.x,e.clientY-activeTap.y)<6){
     const n=byId.get(activeTap.id)
     if(showing||e.shiftKey)enlarge(n)
     else toggle(n)
   }
   moving=false;invalidate()
 }
}
stage.onpointercancel=()=>{touches.clear();moving=false;stage.classList.remove('drag')}
stage.onwheel=e=>{
 e.preventDefault();velocity.x=velocity.y=0
 const delta=e.deltaMode===1?16:1
 if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&!e.ctrlKey){dest.x+=e.deltaX*delta/(unit*cam.zoom);invalidate()}
 else zoom(Math.exp(-e.deltaY*delta*(e.ctrlKey?.011:.002)))
}
$('in').onclick=()=>zoom(1.25);$('out').onclick=()=>zoom(.8);$('home').onclick=reset
function marked(){
 for(const [id,el] of nodes)el.setAttribute('aria-pressed',String(picks.has(id)))
 $('stack').replaceChildren()
 for(const id of [...picks].slice(-3))image(add($('stack'),'img',''),byId.get(id))
 $('toggle').textContent=picks.has(slide?.id)?'Deselect':'Select'
 if(rail==='shortlist')shortlist()
 if(mode==="compare")filter()
}
function toggle(n){
 if(!n)return
 selected=n
 picks.has(n.id)?picks.delete(n.id):picks.add(n.id)
 marked()
 const el=nodes.get(n.id)
 if(el&&!reduced)el.firstChild.animate([{scale:".93"},{scale:"1"}],{duration:220})
 $('tip').textContent=picks.has(n.id)?'Selected · Click again to remove':'Removed from shortlist'
 if(rail==='details')details(n)
}
function enlarge(n){
 if(!n)return
 slide=n;image($('big'),n)
 $('toggle').textContent=picks.has(n.id)?'Deselect':'Select'
 $('toggle').hidden=showing
 if(!$('photo').open)$('photo').showModal()
}
function step(offset){
 const list=visible.includes(slide)?visible:works
 enlarge(list[(list.indexOf(slide)+offset+list.length)%list.length])
}
$('next').onclick=()=>step(1);$('previous').onclick=()=>step(-1)
$('toggle').onclick=()=>toggle(slide);$('closePhoto').onclick=()=>$('photo').close()
function panel(title,kind){
 const was=rail
 rail=kind;$('railTitle').textContent=title;$('rail').hidden=false
 $('body').replaceChildren()
 document.body.classList.add('panel')
 if(!was&&!reduced)$("rail").animate([{opacity:0,translate:"26px"},{opacity:1,translate:"none"}],{duration:220})
 return $('body')
}
function closePanel(){rail='';$('rail').hidden=true;document.body.classList.remove('panel')}
$('closeRail').onclick=closePanel
function shortlist(){
 const body=panel('Shortlist','shortlist')
 if(!picks.size)add(body,'p','','Select images as you explore. This is where your final choices will appear.')
 else button(body,'Clear selection',()=>{picks.clear();marked()},'text-xs text-white/70 mb-3 underline underline-offset-4')
 if(picks.size>1)button(body,"Compare picks",()=>changeMode("compare"),"compare-picks")
 const grid=add(body,'div','grid grid-cols-2 gap-2')
 for(const id of picks){
   const n=byId.get(id),box=add(grid,'div','relative')
   const view=button(box,'',()=>enlarge(n),'w-full');image(add(view,'img','small'),n)
   add(box,"p","sleeve-name",n.title)
   const remove=button(box,'×',()=>toggle(n),'remove');remove.setAttribute('aria-label','Remove '+n.title)
 }
}
$('review').onclick=shortlist
function present(on){
 showing=on;closePanel();document.body.classList.toggle('showing',on);invalidate()
 $("leave").hidden=!on
}
$('present').onclick=()=>present(true)
$('leave').onclick=()=>present(false)
$('find').onclick=()=>{$('search').hidden=false;$('filter').focus()}
$('doneFind').onclick=()=>{$('filter').value='';filter();$('search').hidden=true;stage.focus()}
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey)return
 if($('photo').open){if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1);return}
 if(e.key==='Escape'){
   if(showing)present(false);else if(rail)closePanel();else if(!$('search').hidden)$('doneFind').click();else if(parent!==window)parent.postMessage('close-silk-board','*')
   return
 }
 if(['INPUT','TEXTAREA'].includes(e.target.tagName))return
 if(e.key==='/'&&!showing){e.preventDefault();$('find').click()}
 if(e.key.toLowerCase()==='p')present(!showing)
 if(e.key.toLowerCase()==='s'&&!showing)shortlist()
 if(e.key.toLowerCase()==='i'&&!showing)details(current)
 if(e.key==='Enter'&&e.target.tagName!=='BUTTON')showing?enlarge(current):toggle(current)
 if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();enlarge(current)}
 if(e.key==='ArrowRight')dest.x++
 if(e.key==='ArrowLeft')dest.x--
 if(e.key==='ArrowDown')dest.y++
 if(e.key==='ArrowUp')dest.y--
 invalidate()
})

// The portfolio viewer reads only this curated set, with no browser extension or native bridge.
const works=JSON.parse($('silkBoard').textContent)
const editorial=!!works[0].url
const byId=new Map(works.map(n=>[n.id,n]))
const picks=new Set()
let mode='all',family=0
function image(el,n){
 el.alt=n.title
 el.draggable=false
 el.onload=()=>el.classList.add('ready')
 el.src=n.image
}
function details(n){
 if(!n)return
 const body=panel(editorial?'Reference':'Cover notes','details')
 const view=button(body,'',()=>enlarge(n),'w-full')
 image(add(view,'img','thumb'),n)
 add(body,'h3','',n.title)
 add(body,'p','',n.why)
 if(n.url){
   const source=add(body,'a','source-link','View on '+n.source+' ↗')
   source.href=n.url
   source.target='_blank'
   source.rel='noopener noreferrer'
 }
 button(body,picks.has(n.id)?'Deselect':'Select',()=>toggle(n))
 button(body,editorial?'Related references':'See colourways',()=>{selected=n;changeMode('similar')})
}
function changeMode(next){
 family=(selected||current||works[0]).family
 mode=next
 for(const id of ['all','designs','similar'])$(id).setAttribute('aria-pressed',String(id===mode))
 $('filter').value=''
 $('search').hidden=true
 $('tip').textContent={
  all:editorial?'Pick an illustration · Open Details for the source':'Choose a sleeve for a late-night radio show',
  designs:editorial?'Five themes · Pick an illustration, then try Similar':'Five ideas · Pick a cover, then try Similar',
  similar:works[family].design+(editorial?' · Related illustrations':' · Three colourways'),
  compare:'Your picks · Choose All to return'
 }[mode]
 closePanel()
 filter()
 if(!intro)stage.focus({preventScroll:true})
}
function filter(){
 const words=$('filter').value.trim().toLowerCase().split(/\s+/)
 visible=works.filter(n=>{
   if(mode==='designs'&&n.edition!==0)return false
   if(mode==='similar'&&n.family!==family)return false
   if(mode==='compare'&&!picks.has(n.id))return false
   return words.every(word=>(n.title+' '+n.tags).toLowerCase().includes(word))
 })
 $('status').textContent=visible.length?'':mode==='compare'?'Select All to choose more images.':'No matches. Try All or a different keyword.'
 root.replaceChildren()
 nodes.clear()
 current=selected=null
 size()
 reset()
 if(!visible.length)closePanel()
}
for(const id of ['all','designs','similar'])$(id).onclick=()=>changeMode(id)
$('info').onclick=()=>details(selected||current||visible[0])
$('filter').oninput=filter
$('name').textContent=editorial?'Editorial illustration':'Midnight Radio'
if(editorial){
 $('filter').placeholder='Try balance, science or rodeo'
 $('scope').setAttribute('aria-label','Show illustrations')
}
document.title=$('name').textContent+' · Silk'
new ResizeObserver(size).observe(stage)
changeMode('all')
Object.assign(cam,dest)
