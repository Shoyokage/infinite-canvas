// Roof Rush uses a fixed pixel grid, with simulation steps independent of refresh rate.
export function installRunner({game,page,handheld,cue,onExit,onPress}){
 const $=s=>game.querySelector(s)
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 const clamp=(a,b,x)=>Math.max(a,Math.min(b,x))
 const field=$('.playfield'),toggle=$('.pause')
 const pad=game.parentElement.querySelector('.gamepad')
 const touch=matchMedia('(pointer:coarse), (max-width:740px), (max-height:560px) and (max-width:1024px)')
 const canvas=field.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false})
 const W=canvas.width,H=canvas.height,X=66,floor=159
 const ink='#1c1728',cream='#fff6e4',red='#ff4026',gold='#ffdc36',blue='#1645f6'
 const scoreEl=$('.points'),hp=$('.lives'),meter=$('.power'),message=$('[role=status]')
 const key='infinite-canvas.roof-rush.best'
 const digits=n=>String(n).padStart(5,'0')
 const saved=()=>{try{return Number(localStorage.getItem(key))||0}catch{return 0}}
 let best=saved(),mode='off',raf=0,last,clock,travel,speed,score,bonus,life,charge,rush,grace
 let height,vy,jumps,queue,objects,bursts,nextRoof,section,beaten,combo,notice
 let diving=false,peakCombo=0,impact=0
 const rect=(x,y,w,h,color,c=ctx)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
 const pixelLine=(x,y,u,v,color,width=1,c=ctx)=>{
   const n=Math.max(Math.abs(u-x),Math.abs(v-y),1)
   for(let i=0;i<=n;i++)rect(x+(u-x)*i/n,y+(v-y)*i/n,width,width,color,c)
 }
 const motion=(offset)=>reduced.matches?0:offset
 const palettes=[
  ['#134cf6','#397bff','#84baff','#ffd7b2','#ff5028','#7682db','#364595','#272050','#ff9975'],
  ['#572a97','#b449a0','#ff7663','#ffcf7c','#fff4b2','#b24e82','#733577','#422357','#ff9364'],
  ['#141455','#202594','#384de4','#988deb','#fff6cc','#5046a2','#22277b','#181447','#82b4ff']
 ]
 const layers=[]
 function skyline(colors,index){
  let seed=86
  const rand=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
  const strip=(w,draw)=>{
   const tile=document.createElement('canvas')
   tile.width=w;tile.height=H
   const c=tile.getContext('2d')
   draw((x,y,w,h,col)=>rect(x,y,w,h,col,c),(x,y,u,v,col)=>pixelLine(x,y,u,v,col,1,c),c)
   return tile
  }
  const [top,mid,pale,horizon,sun,far,near,shade,lit]=colors
  const sky=strip(W,(box,line,c)=>{
   const g=c.createLinearGradient(0,0,0,148)
   ;[top,mid,pale,horizon].forEach((col,i)=>g.addColorStop(i/3,col))
   box(0,0,W,H,g)
   for(let i=0;i<56;i++){
    const x=rand(W),y=rand(92)
    box(x,y,1,1,cream)
    if(i%9===0){box(x-1,y,3,1,cream);box(x,y-2,1,5,cream)}
   }
   const r=index===2?24:39,cy=index===2?47:79
   for(let dy=-r;dy<=r;dy++){
     if(index!==2&&dy>6&&dy%5===1)continue
     const half=Math.round(Math.sqrt(r*r-dy*dy))
     box(313-half,cy+dy,half*2,1,sun)
   }
   if(index===2){
    box(312,34,9,6,'#ffe6b4');box(309,36,9,5,'#ffe6b4')
    box(321,49,6,4,'#ffe6b4');box(299,46,4,4,'#ffe6b4')
   }
  })
  const clouds=strip(W*2,(box,line)=>{
   for(const [x,y,size] of [[-1,45,2],[89,63,1],[227,29,1],[276,72,1],[341,40,2],[478,65,2],[572,30,1],[636,76,1]]){
    const face=index===2?'#6974db':'#fff5e8'
    for(let i=0;i<14;i++){
     const dx=i*3*size,h=(1+rand(6)+Math.round(Math.sin(i/13*Math.PI)*6))*size
     box(x+dx,y-h,4*size,h,index===2?'#4144b1':pale)
     box(x+dx,y-h,4*size,Math.ceil(h*.65),face)
    }
    box(x-7,y-3,47*size,2,face);box(x+24,y+2,43,1,face)
    box(x+40,y-5,21,1,face)
   }
   for(let i=0;i<44;i++)box(rand(W*2),64+rand(43),rand(49)+6,rand(2)+1,index===2?mid:'#ffecda')
   for(let j=0;j<3;j++){
    const x=37+10*j,y=60+(j===1?3:-1)
    line(x,y,x+3,y+2,ink);line(x+3,y+2,x+6,y-1,ink)
   }
  })
  const city=(back)=>strip(W*2,(box,line)=>{
    let x=-4
    while(x<W*2){
     const w=(back?9:13)+rand(back?15:23)
     const y=(back?78:107)+rand(36)
     const color=back?far:near,side=back?near:shade
     box(x,y,w,H-y,color);box(x+w-5,y,5,H-y,side)
     if(rand(3)){
       box(x+2,y-4,w-7,4,color)
       if(rand(2)){box(x+4,y-11,1,10,color);box(x+4,y-12,1,1,lit)}
     }
     for(let u=x+3;u<x+w-6;u+=5)for(let v=y+4;v<floor;v+=6){
      if(rand(4))box(u,v,2,3,rand(5)?side:lit)
     }
     x+=w+rand(5)
    }
    if(back){
     // Narrow broadcast tower and its red warning lights.
     for(let d=0;d<55;d++){
      const h=Math.floor(d*d/430)
      box(48-h,44+d,h*2+1,1,d%11<6?lit:far)
     }
     box(48,34,1,16,far);box(47,34,3,2,red)
     box(41,65,14,5,far);box(42,66,12,2,horizon)
    }else{
     for(const px of [12,355,612]){
      box(px,72,3,89,shade);box(px-5,75,14,2,shade)
      box(px-3,72,2,5,shade);box(px+5,72,2,5,shade)
      box(px-4,86,5,10,shade);box(px+4,81,4,7,shade)
     }
     for(const [a,b] of [[-156,12],[12,355],[355,612],[612,780]]){
      for(let u=a;u<b;u++){
       const sag=Math.sin((u-a)/(b-a)*Math.PI)
       box(u,76+sag*31,1,1,shade);box(u,81+sag*18,1,1,shade)
      }
     }
    }
  })
  return [sky,clouds,city(true),city(false)]
 }
 function background(){
  const time=clock/17,idx=Math.floor(time)%3
  const band=(i)=>{
   const tiles=layers[i]??=skyline(palettes[i],i)
   tiles.forEach((tile,j)=>{
    const dx=Math.round((motion(travel)*[0,.075,.18,.38][j])%tile.width)
    ctx.drawImage(tile,-dx,0)
    if(dx+W>tile.width)ctx.drawImage(tile,tile.width-dx,0)
   })
  }
  band(idx)
  // Blend in the next time of day over the last few seconds of each stage.
  if(time%1>.84){
   const old=ctx.globalAlpha
   ctx.globalAlpha=clamp(0,1,((time%1)-.84)/.16)
   band((idx+1)%3)
   ctx.globalAlpha=old
  }
  // A roof parapet with repeating bricks, conduits and lit apartment windows.
  rect(0,floor,W,H-floor,ink)
  for(let x=-(Math.floor(travel)%64);x<W;x+=64){
   rect(x,floor,63,3,cream);rect(x,floor+3,64,2,'#ff7a45')
   rect(x,floor+6,64,1,'#645a7c')
   rect(x+6,floor+10,51,1,'#524669')
   for(let u=0;u<3;u++){
    rect(x+8+u*17,floor+14,14,19,'#423761')
    rect(x+10+u*17,floor+16,5,14,u===1?'#252352':'#ff734f')
    rect(x+16+u*17,floor+16,4,14,u===1?'#343570':'#ffc173')
    rect(x+9+u*17,floor+20,12,2,ink)
   }
   rect(x+57,floor+7,2,26,'#4a405d')
  }
 }
 // Designed at 1:1 in the playfield. The runner's feet, shadow and collisions share a baseline.
 const hair=[
  '       k         kk    ',
  '   kk   kk    kkkk   k ',
  '  kkkkkkkkkkkkkkkkkkk  ',
  '   kkkkkkkkkkkkkkkkkk  ',
  'kkkkkkkkkkkkkkkkkkkkkk ',
  ' kkkkkwwkkkkkkwwwkkkkkk',
  '  kkkwwwkkkkkkwwkkkkk  ',
  ' kkkkkkkkkkkkkkkkkkkkk ',
  'kkkkkkkkkkkkkkkkkkkkkkk',
  ' kkkkkkkskkkkkskkkskkk ',
  ' kkkkkksskksksssssskk  ',
  ' kkkksssssssskssssssk  ',
  ' kkksskkkkkkkkskkkkkkk ',
  ' kkkskkwwwwwwkkkwwwwwk ',
  ' kkkkkkwwwkkwksskwkkwk ',
  ' ksskskwwwkkwksskwkkwk ',
  ' ksskskwwwwwwkssskwwwk ',
  '  kkssskkkkkksssskkkk  ',
  '    kssssssssssssssk   ',
  '     kkssssssskkkssk   ',
  '       kkksssssskkk    ',
  '          kkkkkkk      '
 ]
 const colors={k:ink,w:cream,s:'#ffcf9b'}
 function sprite(x,y,map,scale=1){
   for(let v=0;v<map.length;v++)for(let u=0;u<map[v].length;u++){
    const col=colors[map[v][u]]
    if(col)rect(x+u*scale,y+v*scale,scale,scale,col)
   }
 }
 function runner(){
   const intro=mode==='ready',air=height>0||intro
   const stride=Math.sin(travel*.086),y=floor-Math.round(height)-(intro?6:0)
   const head=y-44-(air?0:Math.round(Math.abs(stride)*2))
   const front=diving?.32:air?1:stride
   if(diving){
     for(let i=0;i<5;i++)rect(X-14+i*7,head-19+(i%2)*9,2,16,i%2?cream:gold)
   }
   rect(X-14,floor-1,28,2,'#37243f')
   if(grace>0&&!reduced.matches)ctx.globalAlpha=.56+.3*Math.cos(16*grace)
   for(let i=0;i<2;i++){
    for(let dx=0;dx<=55;dx++){
      const wave=Math.sin(dx*.147+motion(clock*9)+i*3)*dx*.097
      rect(X-5-dx,head+4+wave+i*3+dx*.17,2,2,rush?gold:i?red:blue)
    }
   }
   const limb=(a,b,c,d,col)=>{
    pixelLine(a-1,b-1,c-1,d-1,ink,6);pixelLine(a,b,c,d,col,4)
   }
   for(const s of [-1,1]){
    const side=s*front,fx=X+Math.round(side*9)-2
    const fy=y-5-(side<0?Math.round(-side*5):air?3:0)
    limb(X-3,y-13,fx,fy-2,cream)
    rect(fx-1,fy,9,5,ink);rect(fx,fy+1,6,2,red);rect(fx,fy+3,7,1,cream)
    limb(X-1,y-21,X-1+8*side,y-16-6*Math.abs(side),cream)
   }
   rect(X-7,y-18,14,11,ink)
   rect(X-7,y-26,15,14,ink);rect(X-6,y-25,12,11,cream)
   rect(X-6,y-14,11,2,'#86aafa');rect(X+3,y-23,2,3,red)
   sprite(X-10,head,hair)
   if(rush>0){
    rect(X-3,head+14,6,3,blue);rect(X+7,head+14,4,3,red)
    for(let i=0;i<4;i++)rect(X-24-i*6,y-12-i*7,17,2,gold)
   }
   ctx.globalAlpha=1
 }
 function bolt(x,y){
  const shine=Math.round(motion(Math.sin(clock*5+x*.029)*2))
  y+=shine
  const shape=[[0,6],[-1,5],[-2,4],[-3,3],[-4,2],[-5,1],[-5,5],[-6,5],[-1,4],[-2,3],[-2,2],[-3,1],[-3,0],[-4,-1],[-4,-3]]
  for(let i=0;i<shape.length;i++){
   const [a,b]=shape[i];rect(x+a-1,y+i-8,b-a+3,3,ink)
  }
  for(let i=0;i<shape.length;i++){
   const [a,b]=shape[i];rect(x+a,y+i-7,b-a+1,1,gold)
  }
  rect(x+1,y-6,3,2,cream);rect(x-3,y-1,2,2,cream)
 }
 function gremlin(x,y){
  const step=Math.sin(clock*18)>0?1:-1
  rect(x-11,y-12,22,10,ink);rect(x-8,y-16,16,5,ink)
  for(let i=-1;i<=1;i++){
   for(let j=0;j<7;j++)rect(x-1+i*8-j*.42,y-21+j,j+1,1,ink)
  }
  rect(x-9,y-12,18,7,red);rect(x-6,y-14,12,2,red)
  for(let s of [-1,1]){
   rect(x+s*4-2,y-10,4,4,cream);rect(x+s*4-2,y-8,2,2,ink)
   rect(x+s*6-2+step*s,y-3,5,3,ink)
  }
  pixelLine(x-5,y-13,x-1,y-11,ink,2);pixelLine(x+4,y-13,x,y-11,ink,2)
 }
 function feedback(text,color=gold){
   notice={text,color,until:clock+.84}
   message.textContent=text
 }
 function heart(x,y){
   for(const [i,bits] of [54,127,127,127,62,28,8].entries()){
     for(let j=0;j<7;j++)if(bits&(1<<j))rect(x-7+j*2,y-7+i*2,3,3,ink)
   }
   for(const [i,bits] of [54,127,127,127,62,28,8].entries()){
     for(let j=0;j<7;j++)if(bits&(1<<j))rect(x-6+j*2,y-6+i*2,2,2,red)
   }
   rect(x-3,y-4,2,2,cream)
 }
 function paint(){
   background()
   for(const obj of objects){
    if(obj.x>W+18||obj.taken)continue
    if(obj.kind==='bolt')bolt(obj.x,floor-obj.y)
    else if(obj.kind==='heart')heart(obj.x,floor-obj.y)
    else{
     gremlin(obj.x,floor)
     if(obj.kind==='stack')gremlin(obj.x,floor-20)
    }
   }
   if(impact>0){
     const r=Math.round(9+motion((.22-impact)*147))
     for(let s of [-1,1]){
       const x=X+s*r
       pixelLine(x,floor-3,x+s*6,floor-15,ink,4)
       pixelLine(x+1,floor-4,x+s*6+1,floor-15,gold,2)
     }
   }
   runner()
   for(const p of bursts)rect(p.x,p.y,p.size,p.size,p.c)
   if(rush)rect(0,H-4,Math.ceil(W*rush/4),4,gold)
   if(mode==='running'&&notice&&notice.until>clock){
     const y=Math.round(15+motion(Math.max(0,notice.until-clock)*6))
     ctx.font='bold 15px monospace'
     const width=Math.ceil(ctx.measureText(notice.text).width)
     rect(10,y-15,width+14,20,ink)
     ctx.fillStyle=notice.color
     ctx.fillText(notice.text,17,y)
   }
 }
 function emit(x,y,colors,n=12){
   if(reduced.matches)return
   for(let i=0;i<n;i++)bursts.push({x,y,c:colors[i%colors.length],size:1+i%3,
    dx:Math.random()*116-83,dy:Math.random()*110-89,life:.18+Math.random()*.24})
 }
 function save(){
   if(score<=best)return
   best=score;beaten=true
   try{localStorage.setItem(key,String(best))}catch{}
 }
 function stats(){
   hp.innerHTML=[0,1,2].map(i=>i<life?'<i></i>':'<i class="empty"></i>').join('')
   hp.setAttribute('aria-label',life+' lives')
   meter.innerHTML=[0,1,2,3,4].map(i=>i<charge||rush>0?'<i class="lit"></i>':'<i></i>').join('')
   meter.classList.toggle('boost',rush>0)
   meter.setAttribute('aria-label',rush>0?'Invincible':charge+' of 5 bolts')
   $('.record b').textContent=digits(Math.max(best,score))
   scoreEl.textContent=digits(score)
   const tips=$('#how')
   if(mode==='lost'&&peakCombo)tips.textContent='Best chain ×'+peakCombo
   else if(mode==='paused')tips.textContent=touch.matches?'Tap Resume to keep running.':'Press P to resume.'
   else if(mode!=='running')tips.textContent=touch.matches?'Auto-run. Flick ↑ to jump, ↓ to slam.':'Space to jump. Again for a double jump.'
   else if(rush>0)tips.textContent='Smash through!'
   else if(touch.matches)tips.textContent=charge<3?'Tap Jump again in midair.':'Slam on bots. Grab 5 bolts!'
   else tips.textContent=charge<2?'Grab 5 bolts!':'Slam onto bots!'
 }
 // Ring the Slam key only while a dive is available, including after a bounce.
 function showSlam(){
   if(pad.hidden)return
   const canDive=mode==='running'&&height>=1&&!diving
   if(canDive!==pad.hasAttribute('data-airborne'))pad.toggleAttribute('data-airborne',canDive)
 }
 function setMode(next){
   mode=next;game.dataset.state=next
   if(mode!=='running')resetStick()
   showSlam()
   down.disabled=mode!=='running'
   cancelAnimationFrame(raf)
   if(mode==='off')return
   if(mode==='lost')save()
   stats()
   const action={ready:'Start run',paused:'Resume',lost:'Run again',running:'Jump'}[mode]
   $('.prompt').textContent=action
   $('.result').textContent=mode==='paused'?'Paused':mode==='lost'?(beaten?'New best! ':'Game over ')+digits(score):''
   field.setAttribute('aria-label',action)
   toggle.disabled=mode==='lost'||mode==='ready'
   toggle.title=mode==='paused'?'Resume (P)':'Pause (P)'
   toggle.setAttribute('aria-label',mode==='paused'?'Resume game':'Pause game')
   message.textContent=mode==='running'?(touch.matches?'Run started. Jump twice or slam in midair.':'Run started. Press P to pause.'):$('.result').textContent+' '+action
   paint()
   if(mode==='running'){last=performance.now();raf=requestAnimationFrame(loop)}
 }
 function addGroup(x,n){
   const stacked=n>=3&&n%4===3,high=n>3&&n%4===1
   const arch=high?[81,108,81]:stacked?[62,83,62]:[51,75,51]
   for(let i=0;i<3;i++)objects.push({kind:'bolt',x:x+(i-1)*33,y:arch[i]})
   objects.push({kind:stacked?'stack':'bot',x,y:stacked?39:19})
   if(n>0&&n%4===0&&life<3)objects.push({kind:'heart',x:x+88,y:62})
   else if(n%3===1)objects.push({kind:'bolt',x:x+94,y:18})
 }
 function reset(){
   travel=clock=charge=rush=bonus=grace=height=vy=queue=jumps=score=0
   diving=false;impact=peakCombo=0
   speed=126;life=3;bursts=[];objects=[];beaten=false;combo=0;notice=null
   addGroup(294,0);section=1;nextRoof=514
   objects.push({kind:'bolt',x:138,y:19})
   objects.push({kind:'bolt',x:174,y:19})
 }
 function hit(obj,stomp=false){
   obj.taken=true
   if(obj.kind==='bolt'){
    bonus+=rush>0?50:25
    emit(obj.x,floor-obj.y,[gold,cream,red])
    cue([67,71,74,79,83][charge])
    if(!rush&&++charge===5){
     charge=0;rush=4
     feedback('SUPERCHARGED!')
     emit(X,floor-height-23,[gold,cream,blue],26)
    }
   }else if(obj.kind==='heart'){
     life=Math.min(3,life+1);bonus+=50;cue(88)
     feedback('+1 LIFE',cream);emit(obj.x,floor-obj.y,[red,cream],20)
   }else if(rush>0||stomp){
     combo=Math.min(5,combo+1)
     peakCombo=Math.max(peakCombo,combo)
     const slamHit=diving&&stomp&&!rush
     const perfect=slamHit&&Math.abs(obj.x-X)<=4
     const points=(perfect?300:slamHit?200:100)*combo
     bonus+=points
     if(!rush){
       // Kick back up, leaving one midair jump to reach the next arch.
       height=obj.y+2;vy=273;jumps=1;queue=0;diving=false
       onPress?.('bounce')
       if(slamHit)impact=.22
     }
     feedback((rush?'SMASH':perfect?'PERFECT':slamHit?'SLAM':'BOUNCE')+' x'+combo+'  +'+points)
     if(perfect)cue(91)
     cue(67+combo*3);emit(obj.x,floor-obj.y,[cream,red,gold],26)
   }else if(!grace){
     life--;combo=0;grace=1.15;cue(38)
     emit(X,floor-height-23,[red,cream])
     message.textContent=life+' lives left'
   }
   stats()
 }
 function jump(){
   const second=jumps===1
   jumps++;queue=0;vy=second?270:305
   onPress?.(second?'double':'jump')
   cue(second?76:62)
   emit(X,floor-height,[cream,second?blue:red],second?14:6)
 }
 // A committed dive consumes any spare jump. Only a clean landing on
 // the top of a bot restores a jump, using the same collision as a bounce.
 function slam(){
   if(mode!=='running'||diving||height<1)return
   diving=true;vy=-510;queue=0;jumps=2;showSlam()
   onPress?.('slam');cue(49)
   emit(X,floor-height-12,[gold,cream],9)
 }
 function advance(dt){
   impact=Math.max(0,impact-dt)
   clock+=dt
   speed=Math.min(226,126+clock*2.9)+(rush?26:0)
   travel+=speed*dt
   grace=Math.max(0,grace-dt)
   if(rush>0){
    rush=Math.max(0,rush-dt)
    if(!rush){grace=.55;stats()}
   }
   if(queue>0&&jumps<2)jump()
   queue=Math.max(0,queue-dt)
   const previousHeight=height
   vy-=760*dt
   height+=vy*dt
   if(height<=0){
     if(jumps)emit(X,floor-1,[cream,ink],4)
     if(diving){impact=.17;cue(40)}
     diving=false
     height=vy=jumps=0
   }
   // Distance between sets always exceeds one full jump at the current speed.
   if(nextRoof-travel<W+56){
     addGroup(nextRoof-travel,section++)
     nextRoof+=Math.max(195,speed*1.12)+Math.floor(Math.random()*58)
   }
   for(const obj of objects){
    obj.x-=speed*dt
    if(obj.taken)continue
    const dx=Math.abs(obj.x-X)
    if(obj.kind==='bolt'||obj.kind==='heart'){
     if(dx<=14&&obj.y>=height-5&&obj.y<=height+45)hit(obj)
    }else if(dx<=16&&vy<0&&previousHeight>=obj.y-5&&height<=obj.y+2){
      hit(obj,true)
    }else if(dx<=14&&height<obj.y-2)hit(obj)
    else if(!obj.missed&&obj.x<X-17){obj.missed=true;combo=0}
    if(!life)break
   }
   objects=objects.filter(o=>!o.taken&&o.x>-20)
   bursts=bursts.filter(p=>{
     p.x+=p.dx*dt;p.y+=p.dy*dt;p.dy+=165*dt;p.life-=dt
     return p.life>0
   })
   const points=Math.floor(travel/10)+bonus
   if(points!==score){
    score=points;scoreEl.textContent=digits(score)
    if(score>best)$('.record b').textContent=digits(score)
   }
   if(!life)setMode('lost')
 }
 function loop(now){
   if(mode!=='running')return
   let elapsed=clamp(0,.07,(now-last)/1000)
   last=now
   while(elapsed>0&&mode==='running'){
     const dt=Math.min(elapsed,1/120)
     advance(dt);elapsed-=dt
   }
   if(mode==='running'){showSlam();paint();raf=requestAnimationFrame(loop)}
 }
 function open(on){
   if(on===!game.hidden)return
   if(!on)save()
   else best=Math.max(best,saved())
   game.hidden=!on
   layoutControls()
   if(handheld){
    page.classList.toggle('gaming',on)
    handheld.setAttribute('aria-pressed',String(on))
    handheld.setAttribute('aria-label',on?'Close Roof Rush':'Play Roof Rush')
    handheld.querySelector('span').textContent=on?'Exit game':'Press start!'
   }
   if(!on){
     setMode('off');handheld?.focus({preventScroll:true})
     return
   }
   reset();setMode('ready');field.focus({preventScroll:true})
   if(!handheld)return
   const area=touch.matches?game.parentElement:game
   const box=area.getBoundingClientRect()
   if(box.top<0||box.bottom>innerHeight)area.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'})
 }
 function play(launchJump=false){
   const fromSplash=mode==='ready'||mode==='lost'
   if(mode==='lost')reset()
   if(mode==='running'){
     if(!diving)queue=.11
   }else if(mode!=='off'){
     if(launchJump&&fromSplash)queue=.11
     else onPress?.('start')
     setMode('running')
   }
 }
 function freeze(){if(mode==='running')setMode('paused')}
 function switchPause(){
   if(mode==='paused')play()
   else freeze()
   field.focus({preventScroll:true})
 }
 handheld?.addEventListener('click',e=>{
   if(e.detail===2&&mode==='ready')play()
   else open(game.hidden)
 })
 const exit=()=>onExit?onExit():open(false)
 $('.stop').addEventListener('click',exit)
 toggle.addEventListener('click',switchPause)
 const down=$('.slam'),up=pad.querySelector('.jump'),stick=pad.querySelector('.stick')
 const knob=stick.querySelector('.knob')
 let grip=null
 function layoutControls(){
   const visible=touch.matches&&!game.hidden
   page.classList.toggle('touch-arcade',visible)
   pad.hidden=!visible
   if(!visible)pad.removeAttribute('data-airborne')
   // Keep a single Slam button, including its keyboard and screen reader behaviour.
   if(visible)up.before(down)
   else meter.before(down)
   resetStick()
   if(!game.hidden&&mode!=='off')stats()
 }
 touch.addEventListener('change',layoutControls)
 function padAction(direction){
   field.focus({preventScroll:true})
   if(direction===1)return slam()
   // A press from the splash both starts the run and jumps.
   play(true)
 }
 for(const [button,direction] of [[down,1],[up,-1]]){
   button.addEventListener('pointerdown',e=>{
     if(e.button!==0)return
     e.preventDefault()
     padAction(direction)
   })
   // Keyboard and assistive activation do not have a pointerdown.
   button.addEventListener('click',e=>{if(!e.detail)padAction(direction)})
 }
 function resetStick(){
   if(!grip)return
   grip=null
   stick.removeAttribute('data-held')
   knob.style.removeProperty('transform')
   pad.removeAttribute('data-tilt')
 }
 function tilt(e){
   if(e.pointerId!==grip?.id)return
   const {x,y,r}=grip
   const dx=clamp(-1,1,(e.clientX-x)/r),dy=clamp(-1,1,(e.clientY-y)/r)
   knob.style.transform='translate('+dx*6+'px,'+dy*r*.49+'px)'
   // Rearm only when the stick returns through neutral or changes direction.
   if(Math.abs(dy)<.15){grip.direction=0;delete pad.dataset.tilt}
   if(Math.abs(dy)<.33||grip.direction===Math.sign(dy))return
   grip.direction=Math.sign(dy)
   pad.dataset.tilt=dy<0?'jump':'slam'
   padAction(grip.direction)
 }
 stick.addEventListener('pointerdown',e=>{
   if(grip||e.button!==0)return
   e.preventDefault()
   const rect=stick.getBoundingClientRect()
   grip={id:e.pointerId,x:rect.left+rect.width/2,y:rect.top+rect.height/2,r:rect.height/2,direction:0}
   stick.setPointerCapture(e.pointerId)
   stick.dataset.held=''
   tilt(e)
 })
 stick.addEventListener('pointermove',tilt)
 for(const type of ['pointerup','pointercancel','lostpointercapture']){
   stick.addEventListener(type,e=>{if(e.pointerId===grip?.id)resetStick()})
 }
 pad.addEventListener('contextmenu',e=>e.preventDefault())
 field.addEventListener('pointerdown',e=>{
   if(e.button===0&&e.isPrimary){field.focus({preventScroll:true});play()}
 })
 field.addEventListener('click',e=>{if(e.detail===0)play()})
 document.addEventListener('keydown',e=>{
   if(game.hidden||page.inert||e.altKey||e.ctrlKey||e.metaKey)return
   if(e.key==='Escape'){e.preventDefault();exit();return}
   if(e.code==='KeyP'){e.preventDefault();if(!e.repeat)switchPause();return}
   if((e.code==='KeyS'||e.key==='ArrowDown')&&mode==='running'){
     e.preventDefault();if(!e.repeat)slam();return
   }
   const jumpKey=e.key==='ArrowUp'||e.code==='KeyW'||e.key===' '||e.key==='Enter'
   if(jumpKey&&(e.target===field||(!handheld&&!e.target.closest?.('button,a')))){
    e.preventDefault()
    if(!e.repeat)play()
   }
 })
 for(const area of [game,pad])area.addEventListener('focusout',e=>{
   if(!game.contains(e.relatedTarget)&&!pad.contains(e.relatedTarget))freeze()
 })
 window.addEventListener('blur',freeze)
 window.addEventListener('pagehide',()=>{if(!game.hidden)save()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)freeze()})
 return {freeze,open,play,slam}
}
