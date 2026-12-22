import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,readdirSync,statSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import {join} from 'node:path'

const folder='docs'
const files=readdirSync(folder,{recursive:true}).map(p=>p.replaceAll('\\','/'))
 .filter(p=>statSync(join(folder,p)).isFile()&&!p.endsWith('.DS_Store')).sort()
const names=new Set(files)
const read=name=>readFileSync(join(folder,name))
const hash=body=>createHash('sha256').update(body).digest('hex')
const required=name=>assert(names.has(name),'Missing file or case mismatch: '+name)
const fingerprint={}
let bytes=0
for(const name of files){
 const file=read(name)
 bytes+=file.length
 assert(file.length<100*1024*1024,'Oversized file: '+name)
 assert(!file.toString('ascii',0,54).includes('version https://git-lfs.github.com/spec'),'Unresolved LFS pointer: '+name)
 assert(!name.endsWith('.blend')&&!name.endsWith('.env')&&!name.endsWith('.map'),'Unexpected source: '+name)
 if(/\.(js|css|html|svg|md)$/.test(name)){
   const text=file.toString('utf8')
   assert(!/(?:file:\/\/\/|\/Users\/|localhost:\d|127\.0\.0\.1:\d)/i.test(text),'Local dependency: '+name)
   assert(!/(?:src|href)=["']\//.test(text),'Root-relative path: '+name)
 }
 fingerprint[name]=hash(file)
}
for(const n of ['index.html','room.html','main.js','ink.js','mark.svg','site.css','.nojekyll','scene/mesh.bin','silk/board.html','silk/radio.html','media/desk.png','fonts/sans.woff2','fonts/pen.woff2'])required(n)
for(let i=0;i<8;i++)required('scene/'+i+'.jpg')
assert(gunzipSync(read('scene/mesh.bin')).length>1e6)
const prints=files.filter(n=>n.startsWith('prints/')&&n.endsWith('.png'))
assert.equal(prints.length,5)
globalThis.window={}
await import('../docs/projects.js')
await import('../docs/renders.js')
await import('../docs/television.js')
for(const item of ['illustrations/room.webp','media/saahieel.png','media/port-preview.mp4'])required(item)
assert(!files.some(p=>p.startsWith('port09/')||p==='port-09.html'),'Port 09 is a preview only')
const projects=[...window.DESK_PROJECTS,...window.RENDER_PROJECTS,...window.TV_PROJECTS]
const slugs=new Set()
for(const p of projects){
 assert(!slugs.has(p.slug),'Duplicate project slug: '+p.slug)
 slugs.add(p.slug)
 for(const f of [p.cover,p.heading,p.board,p.sketch])if(f)required(f)
 for(const [url,caption,alt,thumb] of p.images){
   required(url)
   if(thumb)required(thumb)
   assert(caption&&alt)
 }
 for(const [file,,,options] of p.films||[]){
   required('media/'+file+'.mp4')
   if(options?.poster)required(options.poster)
   if(options?.captions)required(options.captions)
 }
 for(const section of p.sections||[])if(section.video)required(section.video)
}
const inventory='test/release-sha256.json'
if(process.argv.includes('--record'))writeFileSync(inventory,JSON.stringify(fingerprint,null,2)+'\n')
const saved=JSON.parse(readFileSync(inventory))
for(const name of new Set([...Object.keys(saved),...files]))assert.equal(fingerprint[name],saved[name],'Release file changed: '+name)
console.log(files.length+' files · '+(bytes/1048576).toFixed(1)+' MiB · '+slugs.size+' projects · '+prints.length+' prints · SHA-256 OK')
const base=process.argv.find(a=>a.startsWith('https://')||a.startsWith('http://127.0.0.1:'))
if(base){
 const root=new URL(base.endsWith('/')?base:base+'/')
 const queue=files.filter(name=>name!=='.nojekyll')
 async function compare(){
   while(queue.length){
     const name=queue.shift(),response=await fetch(new URL(name,root),{signal:AbortSignal.timeout(60000)})
     assert(response.ok,'HTTP '+response.status+' for '+name)
     assert.equal(hash(new Uint8Array(await response.arrayBuffer())),saved[name],'Hosted file differs: '+name)
   }
 }
 await Promise.all(Array.from({length:4},compare))
 console.log('All public files match the local release.')
}
