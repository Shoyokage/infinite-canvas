import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {transformSync} from 'esbuild'
import {sleeves} from './sleeves.mjs'

const read=path=>readFileSync(path,'utf8')
const data=(type,value)=>'data:'+type+';base64,'+Buffer.from(value).toString('base64')

// Keep the sample self-contained so it works inside a sandboxed iframe even over file://.
export function buildBoard(dir,assets){
 mkdirSync(dir+'/silk/prints',{recursive:true})
 const items=sleeves.map(({svg,...fields},i)=>{
   writeFileSync(dir+'/silk/prints/'+i+'.svg',svg)
   return {...fields,id:String(i+1),image:data('image/svg+xml',svg),width:600,height:600}
 })
 const editorial=JSON.parse(read('src/editorial.json')).map(({file,...fields},i)=>({
   ...fields,id:String(i+1),image:data('image/jpeg',readFileSync(assets+'/silk/editorial/'+file))
 }))
 const script=transformSync(read('src/viewer.js'),{minify:true,target:'es2020',format:'iife'}).code
 for(const [file,collection] of [['board',editorial],['radio',items]]){
 const html=read('src/board.html')
   .replace('src="icon48.png"',()=> 'src="'+data('image/png',readFileSync(assets+'/silk/icon48.png'))+'"')
   .replace('<link rel="stylesheet" href="orbit.css">',()=>'<style>'+read(assets+'/silk/orbit.css')+read('src/sample.css')+'</style>')
   .replace('<script src="orbit.js"></script>',()=>'<script type="application/json" id="silkBoard">'+JSON.stringify(collection).replaceAll('<','\\u003c')+'</script><script>'+script+'</script>')
 writeFileSync(dir+'/silk/'+file+'.html',html)
 }
}
