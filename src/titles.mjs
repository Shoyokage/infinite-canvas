// Upright lettering from the room wordmark. All outlines share a 261-unit cap height.
const bowl='M0 51Q0 -5 81 -5Q162 -5 162 51V210Q162 266 81 266Q0 266 0 210ZM64 50V211Q64 228 81 228Q98 228 98 211V50Q98 33 81 33Q64 33 64 50Z'
const shapes={
 A:[179,'M0 261L40 0H139L179 261H113L109 212H66L61 261ZM70 171H105L88 43Z'],
 B:[160,'M0 0H84Q156 0 156 55V85Q156 114 126 123Q160 132 160 166V206Q160 261 91 261H0ZM63 40V105H75Q94 105 94 86V59Q94 40 76 40ZM63 144V221H79Q97 221 97 202V164Q97 144 78 144Z'],
 C:[163,'M163 107H98V50Q98 33 81 33Q64 33 64 50V210Q64 227 81 227Q98 227 98 210V146H163V209C163 246 131 266 81 266C29 266 0 247 0 210V51C0 16 28 -5 81 -5C136 -5 163 15 163 52Z'],
 D:[162,'M0 0H80Q162 0 162 57V204Q162 261 80 261H0ZM64 41V220H77Q98 220 98 200V61Q98 41 77 41Z'],
 E:[146,'M0 0H146V43H64V106H136V149H64V218H146V261H0Z'],
 F:[134,'M0 0H134V43H64V106H126V149H64V261H0Z'],
 H:[162,'M0 0H64V106H98V0H162V261H98V149H64V261H0Z'],
 I:[62,'M0 0H62V261H0Z'],
 K:[172,'M0 0H64V104L102 0H169L119 122L172 261H102L64 142V261H0Z'],
 L:[134,'M0 0H64V218H134V261H0Z'],
 M:[224,'M0 0H89L112 144L135 0H224V261H165V90L135 261H89L59 90V261H0Z'],
 N:[159,'M0 261V0H57L99 122V0H159V261H103L59 137V261Z'],
 O:[162,bowl],
 P:[160,'M0 0H81Q160 0 160 57V109Q160 166 81 166H64V261H0ZM64 40V126H76Q97 126 97 106V60Q97 40 76 40Z'],
 R:[160,'M0 0H81Q160 0 160 57V102Q160 134 131 146Q160 156 160 189V261H97V186Q97 168 77 168H63V261H0ZM63 40V128H76Q97 128 97 108V60Q97 40 76 40Z'],
 S:[162,'M161 94H97V50Q97 33 81 33Q65 33 65 50V68C65 89 79 95 107 112C146 136 162 152 162 186V211Q162 266 80 266Q0 266 0 212V162H64V210Q64 227 81 227Q98 227 98 210V190C98 169 84 163 54 144C16 120 1 104 1 71V50Q1 -5 81 -5Q161 -5 161 51Z'],
 T:[157,'M0 0H157V43H110V261H47V43H0Z'],
 U:[162,'M0 0H64V207Q64 224 81 224Q98 224 98 207V0H162V209Q162 265 81 265Q0 265 0 209Z'],
 V:[179,'M0 0H67L90 212L112 0H179L138 261H40Z'],
 X:[176,'M0 0H68L88 83L108 0H176L132 126L176 261H108L88 171L68 261H0L44 126Z'],
 Y:[172,'M0 0H64L86 102L109 0H172L118 160V261H54V160Z'],
 Z:[151,'M0 0H151V43L68 218H151V261H0V218L83 43H0Z'],
 0:[162,bowl],
 1:[104,'M0 27Q37 24 48 0H104V261H40V66H0Z'],
 9:[162,'M0 52Q0 -5 81 -5Q162 -5 162 52V210Q162 266 81 266Q0 266 0 210V182H64V211Q64 228 81 228Q98 228 98 211V144Q88 157 54 157Q0 157 0 110ZM64 50V103Q64 120 81 120Q98 120 98 103V50Q98 33 81 33Q64 33 64 50Z']
}
const svgNS='http://www.w3.org/2000/svg'
const element=tag=>document.createElementNS(svgNS,tag)
const tracking=16
export function setTitle(heading,project){
 heading.textContent=project.title
 const lines=project.titleLines
 if(!lines){
   if(project.heading){
     const mark=new Image()
     mark.alt=project.title
     mark.onerror=()=>{heading.textContent=project.title}
     mark.src=project.heading
     heading.replaceChildren(mark)
   }
   return
 }
 const svg=element('svg')
 svg.setAttribute('aria-hidden','true')
 let width=0
 for(const [i,line] of lines.entries()){
   let x=0
   const group=element('g')
   for(const char of line){
     if(char===' '){x+=67; continue}
     const glyph=shapes[char]
     if(!glyph)return
     const path=element('path')
     path.setAttribute('transform','translate('+x+' '+(i*287+5)+')')
     path.setAttribute('d',glyph[1])
     group.append(path)
     x+=glyph[0]+tracking
   }
   width=Math.max(width,x-tracking)
   svg.append(group)
 }
 svg.setAttribute('viewBox','0 0 '+width+' '+(lines.length*287-16))
 // Keep a real, selectable title and a text fallback for future titles.
 const label=document.createElement('span')
 label.textContent=project.title
 heading.replaceChildren(label,svg)
}
