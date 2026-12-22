import {buildBoard} from "./src/board.mjs"
import {buildSync,transformSync} from 'esbuild'
import {readFileSync,writeFileSync,mkdirSync,cpSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
// In the portable repository, docs holds the original assets alongside generated files.
const local=existsSync('static/scene/mesh.bin')
const assets=local?'static':'docs'
const dir=resolve(process.argv[2]||(local?'../../outputs/Infinite-Canvas':'docs'))
const hosted=process.argv.includes('--hosted')||dir===resolve('docs')
if(dir===resolve(assets)&&!hosted)throw new Error('Use a separate output folder for the offline version')
const read=p=>readFileSync(p,'utf8')
const icon=k=>read('node_modules/@tabler/icons/icons/outline/'+k+'.svg').replace('<svg','<svg aria-hidden="true" focusable="false"')
mkdirSync(dir,{recursive:true})
const skip=new Set(['room.html','silk/orbit.js','silk/demo.js','PROJECTS.md','.DS_Store','.nojekyll'])
if(!hosted)skip.add('scene')
if(resolve(assets)!==dir)cpSync(assets,dir,{
 recursive:true,force:true,
 filter:file=>!skip.has(file.slice(assets.length+1).replaceAll('\\','/'))&&!file.endsWith('.DS_Store')
})
if(hosted)writeFileSync(dir+'/.nojekyll','')
const payload=JSON.parse(read('src/scene.json'))
if(!hosted){
 payload.geometry=readFileSync(assets+'/scene/mesh.bin').toString('base64')
 payload.art=Array.from({length:8},(_,i)=>readFileSync(assets+'/scene/'+i+'.jpg').toString('base64'))
 // A file:// document cannot fetch a separate subtitle track in Chrome.
 const projects=read(assets+'/projects.js').replace(/(['"])(media\/[\w/-]+\.vtt)\1/g,(_,quote,file)=>
   quote+'data:text/vtt;base64,'+readFileSync(assets+'/'+file).toString('base64')+quote)
 writeFileSync(dir+'/projects.js',projects)
}
buildBoard(dir,assets)
const mark=read(assets+'/mark.svg').trim()
const visits=hosted?'<script>'+read('src/visits.js')+'</script>\n':''
const brand=source=>source
 .replace('</body>',()=>visits+'</body>')
 .replace('<!--IC_MARK-->',mark)
 .replace('<!--THEME-->',read('src/theme.html'))
 .replace('</title>',()=>'</title>\n<script>'+read('src/theme.js')+'</script>')
const lettering=read('src/lettering.svg')
const logo='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 334 130" role="img" aria-label="Infinite Canvas">'+
 mark.replace('<svg ','<svg width="103" height="103" y="10" ')+
 '<g transform="translate(116 15)">'+
 lettering.replace('<svg ','<svg width="207" height="106" overflow="visible" ').replace('var(--ink)','#21191a').replace('var(--accent)','#113ced')+
 '</g></svg>'
writeFileSync(dir+'/logo.svg',logo)
const studio=buildSync({entryPoints:['src/studio.mjs'],bundle:true,minify:true,write:false,format:'iife',target:'es2020'}).outputFiles[0].text
const arcade=read('src/arcade.html')
 .replace('@art(rush)',()=>read('src/rush.svg'))
 .replace(/@icon\(([a-z\d-]+)\)/g,(_,k)=>icon(k))
const desk=read('src/desk.html').replace(/@icon\(([a-z\d-]+)\)/g,(_,k)=>icon(k))
const room=brand(read('src/room.html'))
 .replace('<!--ARCADE-->',()=>arcade)
 .replace('/* payload */',()=>JSON.stringify(payload))
 .replace('/* Studio */',()=>studio.replaceAll('</script','<\\/script'))
 .replace('/* Desk styles */',()=>read('src/desk.css')+'\n'+read('src/prints.css')+'\n'+read('src/channels.css')+'\n'+read('src/runner.css')+'\n'+read('src/handheld.css')+'\n'+read('src/touch.css'))
 .replace('<!--DESK-->',()=>desk+'<script src="silk/mascot.js"></script>')
 .replace('/* Room theme */',read('src/room-theme.css'))
 .replace('<!--ROOM_WORDS-->',lettering)
 .replace('<!--ROOM_MUSIC-->',read('src/room-music.html'))
writeFileSync(dir+'/room.html',room)
const html=brand(read('src/index.html'))
 .replace('<!--ARCADE-->',()=>arcade)
 .replace(/@art\(([a-z-]+)\)/g,(_,k)=>read('src/'+k+'.svg'))
 .replace(/@icon\(([a-z\d-]+)\)/g,(_,k)=>icon(k))
writeFileSync(dir+'/index.html',html)
for(const f of ['site.css','ink.js','main.js']){
 const code=read('src/'+f)
 .replace('/* Arcade */',()=>read('src/runner.css'))
 .replace('/* Touch controls */',()=>read('src/touch.css'))
 .replace('/* playlist */',()=>['score','arrange','playlist'].map(name=>read('src/'+name+'.js')).join('\n'))
 .replace('/* music */',()=>read('src/music.js'))
 .replace('/* runner */',()=>read('src/runner.js').replace('export function installRunner','function installRunner'))
 .replace('/* interactions */',()=>read('src/character.js')+'\n'+read('src/portal.js'))
 const loader=f.endsWith('.css')?'css':'js'
 writeFileSync(dir+'/'+f,hosted?transformSync(code,{minify:true,loader,target:'es2020'}).code:code)
}
console.log(dir)
