// Five original cover studies printed with three sets of inks.
const inks=[
  ['Signal red','#ff4428','#20192a','#fff3d5','#ffd446'],
  ['Electric blue','#284bff','#091438','#edff65','#f4ecdd'],
  ['Moonlight','#f2e8cd','#16171b','#2b38cf','#f44424']
]
const repeat=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('')
const circle=(x,y,r,fill,more='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`
const rect=(x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}"/>`
const text=(s,x,y,size,w,color,weight=950,font='Arial, sans-serif')=>
 `<text x="${x}" y="${y}" textLength="${w}" lengthAdjust="spacingAndGlyphs" font-family="${font}" font-weight="${weight}" font-size="${size}" letter-spacing="-.064em" fill="${color}">${s}</text>`
const path=(d,color,w=0)=>w?`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`:`<path d="${d}" fill="${color}"/>`
const star=(x,y,k,c)=>`<path transform="translate(${x} ${y}) scale(${k})" fill="${c}" d="M0-50Q2-2 42 0Q2 2 0 50Q-2 2-42 0Q-2-2 0-50"/>`
const micro=(s,x,y,w,c)=>text(s,x,y,14,w,c,700,'monospace')
const barcode=(x,y,c)=>repeat(23,i=>rect(x+4*i,y,i%3?1:3,28,c))
const designs=[
 ['Night Shift','eye record vinyl target sleepless','A record doubles as a wide-open eye. The pupil is still visible when the cover shrinks.',(bg,k,p,a)=>
  text('MIDNIGHT',15,134,170,570,k)+text('RADIO',15,565,178,570,k)
  +path('M-20 297 Q300-49 620 297 Q300 643-20 297Z',k)
  +path('M2 297 Q300 14 598 297 Q300 580 2 297Z',p)
  +circle(300,297,142,k)+repeat(13,i=>circle(300,297,63+i*6,'none',`stroke="${p}" stroke-width="1.4" opacity=".72" stroke-dasharray="95 8 16 2 100 44" transform="rotate(${i*5} 300 297)"`))
  +circle(300,297,57,bg)+circle(300,297,9,k)+star(366,217,1.08,p)+star(395,244,.35,p)
  +micro('STEREO  •  FM 102.4',21,588,145,k)+micro('A SIDE    /    02:00 – 04:00',377,588,204,k)],
 ['Dead Air','type grid typography broadcast frequency wave','A dial cuts through repeated type. Tight spacing gives the letters the pulse of a broadcast.',(bg,k,p,a)=>
  rect(0,0,600,600,k)+repeat(4,i=>text('RADIO',7,146+i*144,186,578,i===1?p:bg))
  +`<g transform="rotate(-18 300 300)">${rect(-90,236,780,125,p)+text('MIDNIGHT',17,333,118,566,k)+repeat(54,i=>rect(i*13-50,239,2,i%4?9:20,k))}</g>`
  +star(498,241,1.62,a)+circle(498,241,11,k)],
 ['Last Train','night city moon windows skyline illustration','A single lit window, a full moon and a skyline give the show a place and a time.',(bg,k,p,a)=>
  circle(408,252,182,p)+repeat(52,i=>rect(i*18%596,120+((i*73)%312),2,3,k))
  +text('Midnight',17,121,147,546,k,800,'Georgia,serif')+text('Radio',26,221,126,313,k,800,'Georgia,serif')
  +repeat(11,i=>{const y=244+Math.round(Math.abs(Math.sin(i*2.71))*152)
   return rect(i*57,y,56,600-y,k)+rect(i*57+9,y-10,21,11,k)+rect(i*57+14,y-(i%3?34:75),2,70,k)
    +repeat(27,j=>((i*17+j*7)%13<4)?rect(i*57+6+j%3*16,y+11+Math.floor(j/3)*19,9,10,i===5?a:p):'')})
  +rect(0,530,600,70,k)+micro('02 AM    /   THE NIGHT LINE',25,571,226,p)+barcode(478,546,p)+star(460,184,.94,k)],
 ['Signal Loop','vinyl ripple spiral grooves wave abstract sound','The grooves drift out of alignment. The bright centre holds the sleeve together across three palettes.',(bg,k,p,a)=>
  rect(0,0,600,600,p)+circle(310,339,315,k)
  +repeat(40,i=>`<ellipse cx="303" cy="330" rx="306" ry="${98+i*.7}" transform="rotate(${i*4.5} 303 330)" stroke="${i%2?p:bg}" stroke-width="5" fill="none"/>`)
  +circle(303,330,98,bg)+circle(303,330,12,k)+text('MIDNIGHT',234,303,30,138,k)+text('RADIO',242,382,38,122,k)
  +rect(0,0,600,72,p)+text('STEREO',13,57,62,196,k)+micro('LONG PLAY   /   33⅓ RPM',378,49,194,k)],
 ['Side B','cassette tape analogue stereo retro player','Two spools and a handwritten label make a late-night mix look like something you could pass to a friend.',(bg,k,p,a)=>
  text('02:00',16,182,228,566,k)
  +`<g transform="rotate(-12 300 310)">${rect(30,156,540,343,k,27)+rect(54,182,492,215,p,14)
   +text('Midnight Radio',84,247,70,427,k,800,'Georgia,serif')+rect(54,263,492,86,a)+rect(115,281,370,94,k,50)
   +[167,434].map(x=>circle(x,327,37,bg)+repeat(7,i=>`<g transform="rotate(${i*360/7} ${x} 327)">${rect(x-6,290,12,17,k)}</g>`)+circle(x,327,14,p)).join('')
   +rect(246,307,108,39,p,5)+repeat(9,i=>rect(255+i*11,313,1,i%2?9:20,k))
   +path('M125 493L158 421H442L475 493Z',bg)+circle(182,457,15,k)+circle(419,457,15,k)
   +text('B',83,383,32,21,k)+micro('C90',483,381,45,k)}</g>`
   +barcode(460,541,k)+micro('LIVE    /    STEREO    +    NR',32,586,189,k)]
]
export const sleeves=inks.flatMap(([palette,bg,ink,paper,accent],edition)=>designs.map(([design,tags,why,draw],family)=>{
 const art=draw(bg,ink,paper,accent)
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><title>${design} / ${palette}</title>${rect(0,0,600,600,bg)}${art}</svg>`
 return {svg,design,why,family,palette,edition,tags,title:design+' · '+palette,bg}
}))
