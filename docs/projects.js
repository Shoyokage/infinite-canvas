// Desk order follows this list. Duplicate an entry to add another project.
// Give it a unique lowercase slug, place its art in media/ and list the cover first.
// Optional titleLines use the room lettering. A custom heading SVG or plain title also works.
window.DESK_PROJECTS = [
  {
    slug: 'butterfly-effect',
    sketch: 'illustrations/butterfly-effect.svg',
    title: 'Butterfly Effect',
    titleLines: ['BUTTERFLY', 'EFFECT'],
    client: 'Butterfly Effect',
    service: 'Brand design',
    year: '2024',
    collaborators: ['Varad Kulkarni','Vedanta Maheshwari'],
    statement: ['How far can', 'two wings', 'travel?'],
    intro: 'Picture opening a fridge. Before you read a single word, there’s a flash of colour on a black can. That split second is where Butterfly Effect starts.',
    story: 'We broke the wings into little steps of pink, green and blue. Look closely and you can see the edges skip, as if the butterfly moved while we were drawing it.',
    spreads: [
      {
        title: 'Pocket to port.',
        text: 'On the business card, the wings spill into the lettering. On the shipping container, the ridges in the steel pick up the rhythm of the stripes. Same butterfly, two very different ways to carry it.',
        images: [2,1],
        captions: ['A business card, up close', 'A shipping container, from across the yard']
      },
      {
        title: 'What if the butterfly flew off?',
        text: 'We kept the path it might leave behind. A loop, a sharp turn, a streak of colour. With a dry brush, even a question mark started to feel like part of the family.',
        images: [6],
        captions: ['Brushwork and colour studies']
      },
      {
        title: 'Out in the wild.',
        text: 'The posters strip the marks back to black and white. On the back of a shirt, the colour comes rushing back. The tote catches just a piece of the same sweeping line.',
        images: [3,4,5],
        captions: ['On the street', 'On your back', 'Over your shoulder']
      }
    ],
    behance: 'https://www.behance.net/gallery/194005453/Butterfly-Effect-Beverage-Brand-Identity',
    images: [
      ['media/butterfly-1.png', 'Beverage packaging', 'A black Butterfly Effect can on ice, with a spectrum of colour across its wings.'],
      ['media/butterfly-2.png', 'Environmental graphics', 'The multicoloured butterfly and white wordmark on the corrugated side of a shipping container.'],
      ['media/butterfly-3.png', 'Business card', 'A white business card with wide black lettering and pastel wings on a metal grid.'],
      ['media/butterfly-4.png', 'Street posters', 'Black and white Butterfly Effect posters wrapped around a street column beside concrete steps.'],
      ['media/butterfly-5.png', 'Apparel', 'The back of a black shirt printed with a sweeping, iridescent brushstroke.'],
      ['media/butterfly-6.png', 'Tote bags', 'A dark tote and a light tote carrying the brushstroke graphics against a metal fence.'],
      ['media/butterfly-7.png', 'Graphic language', 'White dry-brush symbols and a flowing multicolour mark on black.']
    ]
  },
  {
    slug: 'silk',
    sketch: 'illustrations/silk.svg',
    title: 'Silk',
    service: 'Product design & development',
    shortService: 'Product design',
    year: 'In progress',
    titleLines: ['SILK'],
    board: 'silk/board.html',
    deck: 'Visual research for designers on Mac.',
    statement: ['A brief.', 'A board.', 'A shortlist.'],
    cover: 'media/silk-board.png',
    tabs: ['Silk pick', 'Canvas', 'Start', 'Sources'],
    intro: 'I’m building Silk for the moment when I can picture a reference but can’t quite put it into words.',
    story: 'I started with “editorial illustration”. One pick stood out. Look at the man trying to balance on his credit card. You get the story before you read a word. These are artists’ references from Silk, with a link to each original in Details.',
    images: [
      ['silk/editorial/0.jpg', 'Credit card debts · Elly Walton', 'A figure balancing on an oversized blue credit card against a green field.'],
      ['media/silk-board.png', 'The reference canvas', 'Editorial illustrations gathered around Elly Walton’s figure balancing on a credit card.'],
      ['media/silk-start.png', 'Starting a brief', 'Silk’s new session screen with a spider, a creative prompt and floating prints.'],
      ['media/silk-controls.png', 'Choosing sources', 'Pinterest and Behance selected in the Silk search controls.']
    ],
    sections: [
      {
        heading: 'One brief, four sources',
        text: 'I wanted to search across the places I already use. In the Chrome extension, I can type a brief, attach visual guides and choose Pinterest, Behance, Awwwards or Dribbble. A browser clipper also saves individual passages, pages and screenshots.',
        note: 'Search depth and the size of the shortlist are separate controls. I can search widely and still come back to a small edit.',
        image: 3
      },
      {
        heading: 'A spider with a job',
        text: 'While Silk collects references, the spider walks along a thread. A print travels to the folder as results come in. I used that little handoff to show what’s happening while the search runs.',
        note: 'The browser visits the selected sites. A helper on the Mac organises each workspace and compares saved images locally.',
        video: 'media/silk-motion.mp4'
      },
      {
        heading: 'How do you draw debt?',
        text: 'Elly Walton puts a man on a tilted credit card. The second I saw his arms wobble, I could feel what he owed. That’s the kind of reference I want Silk to surface.',
        note: 'Open the sample canvas to compare 15 editorial references. Select a piece and open Details to visit its source. You can also switch to Midnight Radio for a record sleeve study. Live search runs in the Mac app.',
        image: 1,
        interactive: true
      },
      {
        heading: 'When 260 previews meant one new idea',
        text: 'I wanted a repeating wave tattoo that wrapped around a forearm. Across two searches, Silk found 260 previews. Only one new design made the cut. A wider shot of the same tattoo almost counted twice.',
        note: 'That distinction shaped Silk. Designs shows one example of each idea. Similar lets me inspect the variations. In this example, I grouped the illustrations by hand. Choose Balance to see how three artists use a precarious pose to tell different stories.',
        takeaway: 'Designs',
        comparison: 'Similar'
      }
    ]
  }
]
