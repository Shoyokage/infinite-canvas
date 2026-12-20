import {setTitle} from './titles.mjs'
import {installChannels} from './channels.mjs'
import {installStudy} from './study.mjs'
// One data record feeds the project shelf, its direct link, and the case study.
export function installDesk({select,adjust,canOpen,printRoutes}){
 const $=id=>document.getElementById(id)
 const shelves={
   1:{path:'desk',label:'Selected work',back:'desk',projects:window.DESK_PROJECTS},
   2:{path:'game-boy',label:'Blender projects',back:'Game Boy',projects:window.RENDER_PROJECTS},
   3:{path:'phone',label:'About me',card:'profile',projects:[]},
   4:{path:'tv',label:'Port 09',card:'tv',back:'TV',projects:window.TV_PROJECTS}
 }
 let shelf=shelves[1],catalog=shelf.projects
 const win=$('desk'),detail=$('case'),viewer=$('viewer'),back=$('back'),files=$('files'),restore=$('restore')
 const gallery=detail.querySelector('.gallery'),thumbs=gallery.querySelector('.thumbs')
 const level=matchMedia('(min-width: 740px) and (orientation: landscape), (orientation: landscape) and (max-height: 570px)')
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const origin=location.protocol==='file:'?'*':location.origin
 const number=i=>String(i).padStart(2,'0')
 const study=installStudy({detail,reduce,display,viewer})
 const channels=installChannels({files,detail,reduce,navigate,open})
 const state={expanded:false,get busy(){return !detail.hidden},get sideBySide(){return level.matches},scene,ready,restore:()=>{small=false},close}
 let project=0,slide=0,active=false,small=false,route=null,syncing=false,print=false,sceneId=0,screenOpen=false
 new ResizeObserver(()=>{
   if(!win.hidden)document.body.style.setProperty('--desk-height',win.offsetHeight+'px')
 }).observe(win)
 function send(path,action='replace'){
   if(syncing||!canOpen()||parent===window)return
   parent.postMessage({type:'desk-navigation',path,action,title:print?'Room prints':screenOpen?'Roof Rush':path.includes('/')?catalog[project].title:active?shelf.label:''},origin)
 }
 function currentPath(){
   return print?'prints/'+printRoutes[sceneId]:screenOpen?'game-boy/play':!detail.hidden?shelf.path+'/'+catalog[project].slug:active?shelf.path:''
 }
 function navigate(path,push=false){
   if(!canOpen()){route=path;return}
   syncing=true
   try{
    if(path==='prints'||path.startsWith('prints/')){
     close()
     select(Math.max(0,printRoutes.indexOf(path.split('/')[1])),true)
     return
    }
    if(!path){
     close()
     if(active||print||screenOpen)select(0)
     return
    }
    const [slug,projectSlug]=path.split('/')
    const target=Number(Object.keys(shelves).find(id=>shelves[id].path===slug))||1
    if(target===2&&projectSlug==='play'){
      close()
      if(!screenOpen||print)select(2,false,true)
      return
    }
    if(sceneId!==target||!active||small||print){
      close()
      select(target)
    }
    const id=catalog.findIndex(p=>projectSlug===p.slug)
    if(id!==-1){
      if(detail.hidden||project!==id)open(id)
    }else close()
   }finally{
     syncing=false
     send(currentPath(),push?'open':'replace')
   }
 }
 function ready(){
   if(route!==null)navigate(route)
 }
 window.addEventListener('message',e=>{
   if(e.source===parent&&e.data?.type==='desk-route'&&typeof e.data.path==='string')navigate(e.data.path)
 })
 function scene(id,printing,screen){
   const was=active
   const wasPrint=print
   const changed=sceneId!==id
   sceneId=id
   screenOpen=screen&&!printing
   active=!!shelves[id]&&!screen
   print=printing
   if(active!==was||changed){
    document.body.classList.remove('desk-toggle')
    small=false
    if(active&&(!files.children.length||shelf!==shelves[id])){
      shelf=shelves[id]
      catalog=shelf.projects
      project=0
      files.replaceChildren()
      win.querySelector('.window-title strong').textContent=shelf.label
      win.setAttribute('aria-label',shelf.label)
      win.classList.toggle('renders',id===2)
      restore.lastChild.textContent=' '+shelf.label
      win.dataset.channel=shelf.path
      $('minimize').setAttribute('aria-label','Minimize '+shelf.label)
      $('minimize').title='Minimize '+shelf.label
      if(shelf.card)channels.populate(shelf.card)
      else makeCards()
    }
   }
   if(active!==was||changed||wasPrint||print||screenOpen)send(currentPath())
   show()
 }
 function show(){
   const visible=active&&!print&&detail.hidden
   state.expanded=active&&!small&&!print
   win.hidden=!visible||small
   restore.hidden=!visible||!small
   document.body.classList.toggle('projects-open',!win.hidden)
   channels.syncPreview()
 }
 function makeCards(){
   for(const [i,item] of catalog.entries()){
     const card=$('project-card').content.firstElementChild.cloneNode(true)
     card.dataset.project=item.slug
     const image=new Image()
     image.loading='lazy';image.src=item.cover||item.images[0][3]||item.images[0][0];image.alt='';image.className='cover'
     card.prepend(image)
     card.querySelector('strong').textContent=item.title
     card.querySelector('.feature-label span').textContent=(item.shortService||item.service)+' · '+item.year
     card.addEventListener('click',()=>open(i))
     files.append(card)
   }
 }
 $('minimize').onclick=()=>{
   small=true;show();adjust();restore.focus({preventScroll:true})
 }
 restore.onclick=()=>{
   document.body.classList.add('desk-toggle')
   small=false;show();adjust();focusCard()
 }
 function focusCard(){
   const focus=files.querySelector('.preview,.profile')||files.children[project]
   focus?.focus({preventScroll:true})
 }
 function open(i){
   const switching=!detail.hidden
   const from=(!switching&&!syncing&&!reduce.matches)?files.children[i].querySelector('img')?.getBoundingClientRect():null
   if(switching)study.stop()
   small=false
   project=i
   const p=catalog[i]
   $('edition').textContent='Project '+number(i+1)+' / '+number(catalog.length)
   $('service').textContent=p.service
   $('year').textContent=p.year
   $('intro').textContent=p.intro
   $('story').textContent=p.story||''
   const credit=$('credits')
   credit.hidden=!p.collaborators?.length
   credit.replaceChildren()
   if(!credit.hidden){
     const label=document.createElement('span')
     label.textContent='In collaboration with '
     credit.append(label)
     p.collaborators.forEach((name,n)=>{
       if(n)credit.append(n===p.collaborators.length-1?" and ":', ')
       const b=document.createElement('strong');b.textContent=name;credit.append(b)
     })
   }
   const name=$('case-name')
   setTitle(name,p)
   setSheet(false)
   const link=detail.querySelector('.behance')
   link.hidden=!p.behance
   if(p.behance)link.href=p.behance
   else link.removeAttribute('href')
   detail.hidden=false
   document.body.classList.add('reading')
   for(const el of [$('stage'),$('image'),document.querySelector('footer')])el.inert=true
   const label='Back to '+shelf.back
   back.querySelector('span').textContent=label
   back.setAttribute('aria-label',label)
   back.title=label+' (Esc)'
   show()
   thumbs.replaceChildren()
   p.images.forEach(([src,caption,,thumb],n)=>{
     const b=document.createElement('button'),img=new Image()
     b.setAttribute('aria-label','Show '+caption)
     b.title=caption
     if(p.tabs)b.textContent=p.tabs[n]
     else {
       img.alt='';img.decoding='async';img.loading='lazy';img.src=thumb||src
       b.append(img)
     }
     b.onclick=()=>display(n)
     thumbs.append(b)
   })
   $('next-project').hidden=catalog.length<2
   const next=(project+1)%catalog.length
   $('next-project').querySelector('strong').textContent=catalog[next].title
   $('next-project').onclick=()=>open(next)
   $('all-projects').lastChild.textContent=shelf.card==='tv'?' Back to TV':' All projects'
   study.render(p)
   detail.scrollTo({top:0,behavior:'instant'})
   display(p.heroFrame??0,true)
   detail.focus({preventScroll:true})
   document.title=p.title+' / Infinite Canvas'
   send(shelf.path+'/'+p.slug,switching?'switch':'open')
   const cover=$('expand')
   if(from?.width&&cover.animate){
     const to=cover.getBoundingClientRect()
     const scale=Math.max(from.width/to.width,from.height/to.height)
     const dx=from.x-to.x+(from.width-to.width)/2,dy=from.y-to.y+(from.height-to.height)/2
     const x=(to.width-from.width/scale)/2,y=(to.height-from.height/scale)/2
     cover.animate([
       {transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')',clipPath:'inset('+y+'px '+x+'px round 8px)'},
       {transform:'none',clipPath:'inset(0px 0px round 0px)'}
     ],{duration:380,easing:'cubic-bezier(.22,.8,.2,1)'})
   }
 }
 function close(){
   if(detail.hidden)return
   if(viewer.open)viewer.close()
   study.stop()
   detail.hidden=true
   document.body.classList.remove('reading')
   document.body.classList.add('desk-toggle')
   for(const el of [$('stage'),$('image'),document.querySelector('footer')])el.inert=false
   back.querySelector('span').textContent='Back to room'
   back.setAttribute('aria-label','Back to room')
   back.title='Back to room (Esc)'
   document.title=shelf.label+' / Infinite Canvas'
   show()
   focusCard()
   send(shelf.path,'close')
 }
 $('all-projects').onclick=close
 $('case-room').onclick=()=>{
   navigate('',true)
   document.querySelector('nav [data-id="0"]').focus({preventScroll:true})
 }
 function display(n,instant=false){
   const p=catalog[project],images=p.images
   slide=(n+images.length)%images.length
   const [url,caption,alt]=images[slide]
   $('expand').dataset.slide=slide
   for(const view of [gallery,viewer]){
     const frame=view.querySelector('.display')
     const img=frame.querySelector('img')||new Image()
     img.src=url;img.alt=alt
     if(!img.parentNode)frame.prepend(img)
     if(!instant&&!reduce.matches&&img.animate)img.animate([{opacity:.38},{opacity:1}],{duration:170,easing:'ease-out'})
     view.querySelector('.count').textContent=number(slide+1)+' / '+number(images.length)
     view.querySelector('.legend strong').textContent=caption
     view.querySelector('.previous').hidden=view.querySelector('.next').hidden=images.length<2
   }
   $('frames').hidden=images.length<2
   for(const [i,b] of [...thumbs.children].entries())b.setAttribute('aria-pressed',String(i===slide))
   centerThumb()
 }
 function setSheet(open){
   thumbs.hidden=!open
   const toggle=$('frames')
   toggle.setAttribute('aria-expanded',String(open))
   toggle.title=open?'Hide thumbnails':'Show thumbnails'
   toggle.setAttribute('aria-label',toggle.title)
   if(open)centerThumb()
 }
 $('frames').onclick=()=>setSheet(thumbs.hidden)
 function centerThumb(){
   if(thumbs.hidden)return
   const thumb=thumbs.children[slide]
   if(thumb&&thumbs.scrollWidth>thumbs.clientWidth)thumbs.scrollLeft=thumb.offsetLeft-(thumbs.clientWidth-thumb.offsetWidth)/2
 }
 let swipe=null,swiped=false
 for(const view of [gallery,viewer]){
   view.querySelector('.previous').onclick=()=>display(slide-1)
   view.querySelector('.next').onclick=()=>display(slide+1)
   const image=view.querySelector('.display')
   image.addEventListener('pointerdown',e=>{
    swiped=false
    swipe=e.isPrimary?[e.clientX,e.clientY]:null
   })
   image.addEventListener('pointercancel',()=>{swipe=null})
   image.addEventListener('pointerup',e=>{
    if(!swipe)return
    const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1]
    swipe=null
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.6){
     swiped=true;display(slide+Math.sign(-dx))
    }
   })
 }
 $('expand').onclick=e=>{
   if(e.detail&&swiped)return
   viewer.showModal()
 }
 viewer.querySelector('.close-art').onclick=()=>viewer.close()
 window.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||detail.hidden||$('board').open)return
   if(e.key==='Escape'&&!viewer.open){e.preventDefault();close()}
   if(e.target.tagName==='VIDEO'||(!viewer.open&&$('breakdown').contains(e.target)))return
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
     e.preventDefault();display(slide+(e.key==='ArrowLeft'?-1:1))
   }
 })
 return state
}
