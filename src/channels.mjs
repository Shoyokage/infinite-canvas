// The room owns scene selection. The TV owns its player and pauses it off-screen.
export function installChannels({files,detail,reduce,navigate,open}){
 const $=id=>document.getElementById(id)
 const preview=()=>files.querySelector('.preview video')
 function syncPreview(){
   const clip=preview()
   if(!clip)return
   if($('desk').hidden||document.hidden||reduce.matches||navigator.connection?.saveData){
     clip.pause()
     return
   }
   if(!clip.src)clip.src='media/port-preview.mp4'
   clip.muted=true
   clip.play().catch(()=>{})
 }
 document.addEventListener('visibilitychange',syncPreview)
 reduce.addEventListener('change',syncPreview)
 function populate(kind){
   const content=$(kind+'-card').content.cloneNode(true)
   for(const link of content.querySelectorAll('[data-go]')){
     link.onclick=()=>navigate(link.dataset.go,true)
   }
   if(kind==='tv'){
     const watch=()=>{
       open(0)
       const player=detail.querySelector('#films video')
       player.focus({preventScroll:true})
       player.play().catch(()=>{})
     }
     content.querySelector('.preview').onclick=watch
     content.querySelector('.watch').onclick=watch
   }
   files.append(content)
 }
 return {syncPreview,populate}
}
