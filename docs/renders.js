// Ordered stills and their lightweight contact prints. Full frames load on selection.
{
 const frames=(prefix,labels)=>labels.map(entry=>{
   const [index,caption,description]=entry
   const path='media/'+prefix+'-'+index
   return [path+'.webp',caption,description,path+'-thumb.webp']
 })
 window.RENDER_PROJECTS=[
  {
   slug:'oxblood-boardroom',
    sketch: 'illustrations/oxblood-boardroom.svg',
    title:'Oxblood Boardroom',titleLines:['OXBLOOD','BOARDROOM'],service:'Blender · Cinematic interiors',shortService:'Environment design',year:'2026',
   deck:'The vote was unanimous.',statement:['A room', 'full of', 'silence.'],
   intro:'First you see the table. Then you notice the shoes hanging above it. I wanted the second look to change the story of the first.',
   story:'For this Arasaka fan study, I kept the red mist just high enough to hide the floor. I moved from a ceiling camera to a seat at the table. The last frame is the same room before anyone arrived.',
   attribution:'Figures by Microsoft Rocketbox. Texture scans from Poly Haven and ambientCG.',
   images:frames('oxblood',[
    [1,'The vote','A lone figure hangs over a red boardroom table beneath a grid of warm light.'],
    [2,'From the floor','The figure silhouetted against luminous ceiling panels.'],
    [3,'A seat at the table','The meeting seen from behind a seated figure.'],
    [4,'Off balance','A tilted view from behind the board.'],
    [5,'Head of the table','The two rows of seats seen from overhead.'],
    [6,'Surveillance','A distant view across the room from a high corner.'],
    [7,'Below the table','The light grid at an angle above the dark chairs.'],
    [8,'Before the meeting','The empty boardroom filled with red mist.']
   ])
  },
  {
   slug:'militech-bunker',
    sketch: 'illustrations/militech-bunker.svg',
    title:'Militech Bunker',titleLines:['MILITECH','BUNKER'],service:'Blender · Look development',shortService:'Look development',year:'2026',
   deck:'One briefing, three ways to see it.',statement:['Who’s', 'watching', 'whom?'],
   intro:'From the end of the table, this looks like a military briefing. From high in a corner it starts to look like surveillance.',
   story:'I used the same seats, map and overhead lights to test what a camera can imply. The last three frames put a painted finish, a softer filter and the photographic render side by side. A personal Militech environment study.',
   films:[['bunker-process','From geometry to light','Process breakdown · 5s'],['bunker-paint','A moving painting','Paint treatment · 5s'],['bunker-preview','Going Dark','Vertical preview · 4.7s']],
   images:frames('bunker',[
    [1,'The briefing','A line of soldiers sits at a long table facing a world map.'],
    [2,'Security feed','A monochrome view from a ceiling corner.'],
    [3,'In formation','The shoulders of soldiers form a receding line.'],
    [4,'Over the shoulder','A uniformed figure in front of the illuminated map.'],
    [5,'The presenter','A silhouette gestures at the wall map.'],
    [6,'Paint study','The meeting room rendered in loose brushstrokes.'],
    [7,'Paint filter','Hard edges dissolve in the light above the table.'],
    [8,'Photographic study','A detailed render of the bunker under cold lamps.']
   ])
  },
  {
   slug:'biotechnica',
    sketch: 'illustrations/biotechnica.svg',
    title:'Biotechnica',titleLines:['BIOTECHNICA'],service:'Blender · Environment design',shortService:'Environment design',year:'2026',
   deck:'The board is still in session.',statement:['Nature', 'takes a', 'seat.'],
   intro:'Grass grows through the centre of the conference table. Water has swallowed the floor. Four members of the board are still here.',
   story:'In this Biotechnica fan study I let the room keep its formal symmetry while plants, reflections and collapsed figures break it up. From the waterline, a blade of grass can hide an entire chair.',
   attribution:'Skeleton model by Z-Anatomy, based on BodyParts3D. Segmented and posed for this scene under CC BY-SA 4.0.',
   creditLink:'https://github.com/LluisV/Z-Anatomy',
   images:frames('bio',[
    [1,'The atrium','An overgrown round table in a flooded concrete atrium.'],
    [2,'The chairman','A slumped skeleton behind a strip of tall grass.'],
    [3,'Still here','A skull resting on the table in shallow focus.'],
    [4,'Waterline','Trees and concrete walls reflected in dark water.'],
    [5,'The oculus','An overhead study of the circular chamber.'],
    [6,'In the grass','Concrete columns seen through the blades of grass.']
   ])
  },
  {
   slug:'shrine-mountain',
    sketch: 'illustrations/shrine-mountain.svg',
    title:'Shrine Mountain',titleLines:['SHRINE','MOUNTAIN'],service:'Blender · Landscape & lighting',shortService:'Landscape study',year:'2026',
   deck:'A path through the red lilies.',statement:['Where', 'the path', 'ends.'],
   intro:'I wanted the way into the shrine to feel clear, even when you can barely see the mountains behind it. A trail of red flowers does most of the work.',
   story:'Five camera positions follow the path through the gate and up above the roofline. I kept the photographic passes and the Lightroom grades together so you can see what changes when the fog goes cool.',
   images:frames('shrine',['Through the gate','East approach','Above the roof','Looking back','West approach','Front · Photo pass','East · Photo pass','Elevated · Photo pass','Front · Lightroom','East · Lightroom','Elevated · Lightroom'].map((title,i)=>[i+1,title,title+' view of a mist-covered mountain shrine framed by red flowers.']))
  },
  {
   slug:'zombie-crash',
    sketch: 'illustrations/zombie-crash.svg',
    title:'PS1 Zombie Movie',titleLines:['PS1 ZOMBIE','MOVIE'],service:'Blender · PS1-style cutscene',shortService:'Animated short',year:'2026',
   deck:'49 seconds to get out.',statement:['Garage.', 'Bridge.', 'Bend.'],
   intro:'A technician runs out of a garage with two zombies at his heels. For a few seconds the car feels like the safest place to be. Then the road turns.',
   story:'I built the final bend in eight shots at 24 frames a second. A dashboard camera, a view through the fence and one last angle from a snowbank tell twelve seconds of the story. Each 320 × 240 frame is scaled up four times to keep the pixels sharp.',
   heroFrame:8,cover:'media/pod-9-thumb.webp',
   films:[['zombie-crash','Sensor Pod · Zombie Crash','Full cutscene · 49s · Sound']],
   images:[
    ...[
     ['At the workbench','A technician in an orange and blue jacket in the garage.'],
     ['Garage door','The technician makes for the car.'],
     ['In the mirror','The pursuers run up behind the sensor pod.'],
     ['Across the yard','The vehicle leaves the garage in the snow.'],
     ['Rear wheel','The sensor pod accelerates away.'],
     ['Passenger seat','The driver grips the wheel on the snowy road.'],
     ['In the headlights','The car approaches a figure waiting at the bend.'],
     ['From the pole','The tracks of the car on the snowy road seen from above.'],
     ['First contact','The front bumper hits a zombie at the bend.'],
     ['Through the fence','The impact seen through the roadside fence.'],
     ['Driver’s view','A cracked windscreen from inside the pod.'],
     ['Snowbank','The damaged vehicle moves along the lane in falling snow.']
    ].map(([caption,alt],i)=>['media/pod-'+(i+1)+'.png',caption,alt,'media/pod-'+(i+1)+'-thumb.webp']),
    ...frames('crash',[[1,'Cover · Getaway','The getaway cover in a snowy landscape.'],[2,'Cover · Break-in','A vertical poster for the garage scene.'],[3,'Cover · Impact','Poster with broken glass and a snowy road.']])
   ]
  }
 ]
}
