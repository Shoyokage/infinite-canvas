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
 function installChapters(clip,template){
   const control=$(template).content.firstElementChild.cloneNode(true)
   const dial=control.querySelector('.chapter-dial')
   const buttons=[...dial.querySelectorAll('[data-start]')]
   const centre=dial.querySelector('.dial-centre')
   let active=-1
   const sync=()=>{
     let i=0
     while(i+1<buttons.length&&clip.currentTime>=Number(buttons[i+1].dataset.start))i++
     if(i!==active){
       active=i
       buttons.forEach((button,j)=>button.setAttribute('aria-current',String(i===j)))
       centre.querySelector('small').textContent=(i+1)+' / '+buttons.length
       centre.querySelector('strong').textContent=buttons[i].title
     }
     const label=centre.querySelector('span')
     const action=clip.ended?'Replay':clip.paused?'Play':'Pause'
     if(label.textContent!==action)label.textContent=action
   }
   const play=()=>clip.play().catch(sync)
   for(const [i,button] of buttons.entries()){
     button.style.setProperty('--i',i)
     button.setAttribute('aria-label','Play chapter '+(i+1)+', '+button.title)
     button.onclick=()=>{
       clip.currentTime=Number(button.dataset.start)
       play()
     }
   }
   centre.onclick=()=>clip.paused?play():clip.pause()
   dial.onkeydown=e=>{
     if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return
     e.preventDefault()
     const direction=e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1
     const current=e.target===centre?dial.querySelector('[aria-current=true]'):e.target
     buttons[(buttons.indexOf(current)+direction+buttons.length)%buttons.length].focus({preventScroll:true})
   }
   for(const event of ['timeupdate','play','pause','ended','seeked'])clip.addEventListener(event,sync)
   sync()
   films.append(control)
 }
 function layoutFilms(project){
   films.hidden=!project.films?.length
   if(films.hidden)return
   for(const [file,title,note,options={}] of project.films){
     const figure=add(films,'figure')
     const clip=add(figure,'video')
     clip.controls=true
     clip.playsInline=true
     clip.preload=options.poster?'none':'metadata'
     clip.setAttribute('aria-label',title)
     if(options.audio)clip.dataset.audio='true'
     if(options.poster)clip.poster=options.poster
     if(options.captions){
       const track=add(clip,'track')
       track.kind='captions'
       track.label='English'
       track.srclang='en'
       track.src=options.captions
     }
     if(options.chapters)installChapters(clip,options.chapters)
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
   const sketch=detail.querySelector('.sketch')
   sketch.hidden=!project.sketch
   if(project.sketch)sketch.src=project.sketch
   else sketch.removeAttribute('src')
   $('statement').textContent=(project.statement||[project.title]).join(' ')
   detail.dataset.slug=project.slug
   detail.querySelector('.dev-status').hidden=project.slug!=='port-09'
   // The TV opens directly on its player. Other studies lead with the stills.
   const leadFilm=project.slug==='port-09'
   const gallery=detail.querySelector('.gallery')
   const title=detail.querySelector('.billboard')
   title.before(leadFilm?films:gallery)
   const filmOptions=project.films?.[0]?.[3]
   if(filmOptions?.chapters)detail.querySelector('.overview').after(films)
   else title.after(leadFilm?gallery:films)
   $('reference-credit').hidden=!project.board
   detail.classList.toggle('has-demo',!!project.board)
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
   more.hidden=leadFilm
   const filmAction=filmOptions?.action||(project.films?.length===1?'Watch film':'Watch clips')
   more.querySelector('span').textContent=!films.hidden?filmAction:!notes.hidden?'How it works':'Project notes'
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
