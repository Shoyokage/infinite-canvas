// Runs before styles are painted on both documents, including offline file URLs.
(()=>{
 const root=document.documentElement,option='infinite-canvas.theme'
 const dark=matchMedia('(prefers-color-scheme:dark)')
 const themeColor=document.querySelector('meta[name="theme-color"]')
 const paper=themeColor.content
 const origin=location.protocol==='file:'?'*':location.origin
 let choice
 const valid=mode=>mode==='dark'||mode==='light'
 try{choice=localStorage.getItem(option)}catch{}
 function apply(){
   const mode=valid(choice)?choice:dark.matches?'dark':'light'
   const changed=root.dataset.theme!==mode
   root.dataset.theme=mode
   themeColor.content=mode==='dark'?'#19181a':paper
   const button=document.querySelector('.theme')
   if(button){
     button.title=mode==='dark'?'Switch to light mode':'Switch to dark mode'
     button.setAttribute('aria-label',button.title)
   }
   if(changed)dispatchEvent(new Event('themechange'))
 }
 // Synchronize the two pages even when the browser isolates storage for local files.
 function send(target){
   target?.postMessage({type:'canvas-theme',choice},origin)
 }
 const room=()=>document.querySelector('.room-window iframe')?.contentWindow
 addEventListener('message',e=>{
   if(e.source!==parent&&e.source!==room())return
   if(e.data==='request-canvas-theme'&&e.source===room())return send(e.source)
   if(e.data?.type!=='canvas-theme'||!valid(e.data.choice))return
   choice=e.data.choice;apply()
   try{localStorage.setItem(option,choice)}catch{}
 })
 dark.addEventListener('change',apply)
 addEventListener('storage',e=>{
   if(e.key===option){choice=e.newValue;apply()}
 })
 apply()
 if(window!==parent)parent.postMessage('request-canvas-theme',origin)
 document.addEventListener('DOMContentLoaded',()=>{
   apply()
   document.querySelector('.theme').addEventListener('click',()=>{
     choice=root.dataset.theme==='dark'?'light':'dark'
     apply()
     try{localStorage.setItem(option,choice)}catch{}
     send(window===parent?room():parent)
   })
 })
})()
