// Optional long-form project notes and the isolated Silk sample. No native bridge or user library.
export function installStudy({detail,reduce,display,viewer}){
 const $=id=>document.getElementById(id)
 const notes=$('breakdown'),mascot=$('mascot'),canvas=mascot.querySelector('canvas')
 const board=$('board'),spreads=$('spreads'),overview=detail.querySelector('#statement')
 let frame
 const action=detail.querySelector('.open-board'),more=detail.querySelector('.read-more')
 const add=(box,tag,text='')=>{
   const node=document.createElement(tag)
   node.textContent=text
   box.append(node)
   return node
 }
 const films=$('films')
 function updateSound(){
   const active=[...films.querySelectorAll('video')].some(v=>!v.paused&&!v.muted&&v.volume>0&&v.dataset.audio)
   if(parent!==window)parent.postMessage({type:'film-sound',active},location.protocol==='file:'?'*':location.origin)
 }
 function layoutFilms(project){
   films.hidden=!project.films?.length
   if(films.hidden)return
   for(const [file,title,note] of project.films){
     const figure=add(films,'figure')
     const clip=add(figure,'video')
     clip.controls=true
     clip.playsInline=true
     clip.preload='metadata'
     clip.setAttribute('aria-label',title)
     if(file==='port-09'){
       clip.dataset.audio='true'
       clip.poster='media/port-01-Harbour.webp'
     }
     if(file==='zombie-crash'){
       clip.dataset.audio='true'
       clip.poster='media/pod-3.png'
     }
     clip.src='media/'+file+'.mp4'+(clip.poster?'':'#t=0.1')
     clip.onplay=()=>{
       for(const other of films.querySelectorAll('video'))if(other!==clip)other.pause()
       updateSound()
     }
     clip.onpause=clip.onvolumechange=updateSound
     const label=add(figure,'figcaption')
     add(label,'strong',title);add(label,'span',note)
   }
 }
 let video
 function watch(target){
   target.scrollIntoView({block:'center',behavior:reduce.matches?'instant':'smooth'})
 }
 // The parent loads both examples so a sandboxed frame never needs local file access.
 const choices=$('board-choice')
 function loadBoard(){
   frame?.remove()
   frame=$('demo-frame').content.firstElementChild.cloneNode()
   frame.src=choices.value
   board.append(frame)
 }
 choices.onchange=loadBoard
 function launch(){
   if(!frame){
     choices.value=action.dataset.url
     loadBoard()
   }
   video?.pause()
   board.showModal()
   frame.focus()
 }
 function stop(){
   if(board.open)board.close()
   frame?.remove()
   frame=null
   video?.pause()
   video=null
   for(const clip of films.querySelectorAll('video'))clip.pause()
   films.replaceChildren()
   updateSound()
   notes.replaceChildren()
   spreads.replaceChildren()
   mascot.hidden=true
 }
 action.onclick=launch
 $('exit-board').onclick=()=>board.close()
 addEventListener('message',e=>{
    if(frame&&e.source===frame.contentWindow&&e.data==='close-silk-board')board.close()
 })
 more.onclick=()=>{
   const target=!films.hidden?films:notes.hidden?overview:notes
   const clips=films.querySelectorAll('video')
   if(clips.length===1)clips[0].play().catch(()=>{})
   target.focus({preventScroll:true})
   target.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'})
 }
 function layoutSpreads(project){
   spreads.hidden=!project.spreads?.length
   spreads.replaceChildren()
   for(const [i,spread] of (project.spreads||[]).entries()){
     const article=add(spreads,'article')
     article.dataset.frames=spread.images.length
     const copy=add(article,'div')
     add(copy,'small','0'+(i+1)+' / 0'+project.spreads.length)
     add(copy,'h2',spread.title)
     add(copy,'p',spread.text)
     const plates=add(article,'div')
     plates.className='plates'
     for(const [j,index] of spread.images.entries()){
       const [src,caption,alt]=project.images[index]
       const button=add(plates,'button')
       button.setAttribute('aria-label','Enlarge '+caption)
       const img=add(button,'img')
       img.src=src;img.alt=alt;img.loading='lazy'
       add(button,'span',spread.captions?.[j]||caption)
       button.onclick=()=>{display(index);viewer.showModal()}
     }
   }
 }
 const draw=(x=0,y=0)=>window.drawSilk?.(canvas,0,0,0,x,0,y)
 detail.addEventListener('pointermove',e=>{
   if(mascot.hidden||reduce.matches)return
   const rect=mascot.getBoundingClientRect()
   if(rect.bottom<0)return
   const limit=n=>Math.max(-1,Math.min(1,n))
   draw(limit((e.clientX-rect.x-rect.width/2)/140),limit((e.clientY-rect.y-rect.height/2)/150))
 },{passive:true})
 mascot.onclick=()=>{
   if(!video)return
   watch(video)
   video.focus({preventScroll:true})
   video.play().catch(()=>{})
 }
 function render(project){
   const {sections=[],images}=project
   $('deck').textContent=project.deck||''
   $('statement').replaceChildren()
   for(const line of project.statement||[project.title])add($('statement'),'span',line)
   detail.dataset.slug=project.slug
   detail.querySelector('.dev-status').hidden=project.slug!=='port-09'
   const art=detail.querySelector('.bill-art')
   art.replaceChildren()
   if(project.board){
     for(const i of [0,9,3,12,7,10]){
       const print=add(art,'img')
       print.src='silk/editorial/'+i+'.jpg'
       print.alt=''
     }
   }else{
     const image=add(art,'img')
     image.src=images[project.heroFrame??0][0];image.alt=''
   }
   $('reference-credit').hidden=!project.board
   detail.classList.toggle('has-demo',!!project.board)
   detail.classList.toggle('is-render',!!images[0][3])
   detail.querySelector('.attribution')?.remove()
   if(project.attribution){
     const credit=add(detail.querySelector('.written'),'small',project.attribution)
     credit.className='attribution'
     if(project.creditLink){
       const link=add(credit,'a',' Source ↗')
       link.href=project.creditLink;link.target='_blank';link.rel='noopener noreferrer'
     }
   }
   layoutFilms(project)
   layoutSpreads(project)
   notes.hidden=!sections.length
   more.hidden=false
   more.querySelector('span').textContent=project.slug==='port-09'?'Watch trailer':!films.hidden?(project.films.length===1?'Watch film':'Watch clips'):!notes.hidden?'How it works':project.spreads?'The story':'View stills'
   action.hidden=!project.board
   action.dataset.url=project.board||''
   for(const [j,chapter] of sections.entries()){
     const row=add(notes,'article')
     const text=add(row,'div')
     add(text,'small',String(j+1).padStart(2,'0')+' / '+String(sections.length).padStart(2,'0'))
     add(text,'h2',chapter.heading)
     add(text,'p',chapter.text)
     add(text,'p',chapter.note)
     if(chapter.video){
       video=add(row,'video')
       video.src=chapter.video
       video.controls=true;video.muted=true;video.playsInline=true;video.preload='metadata'
       video.setAttribute('aria-label','The Silk spider carries a print along its thread to the project folder, silent demonstration')
     }else if(chapter.image!=null){
       const button=add(row,'button')
       const [src,caption,alt]=images[chapter.image]
       const img=add(button,'img')
       img.src=src;img.alt=alt;img.loading='lazy'
       if(chapter.interactive){
         button.onclick=launch
         button.className='try-out'
         add(button,'span','Try the canvas ↗')
       }else{
         button.setAttribute('aria-label','Enlarge '+caption)
         button.onclick=()=>{display(chapter.image);viewer.showModal()}
       }
     }else if(chapter.takeaway){
       const stat=add(row,'b','260')
       stat.className='big-stat'
       const comparison=add(row,'div')
       comparison.className='comparison'
       for(const [label,examples] of [[chapter.takeaway,[0,1,2]],[chapter.comparison,[0,5,10]]]){
         const strip=add(comparison,'div')
         add(strip,'b',label)
         for(const i of examples){
           const img=add(strip,'img')
           img.src='silk/editorial/'+i+'.jpg';img.loading='lazy';img.alt=''
         }
       }
       add(comparison,'span','Editorial references grouped by visual theme')
     }
   }
   mascot.hidden=!video
   if(video)draw()
 }
 return {render,stop}
}
