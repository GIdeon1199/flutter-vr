export interface PoemTheme {
  sky: string[]        // gradient stops from zenith to horizon
  ground: string       // grass/ground color
  fog: string          // atmospheric fog color
  lightColor: string   // main directional light
  lightColor2: string  // fill light
  ambient: string      // ambient light color
  particleColor: string // floating motes
}

export interface Poem {
  title: string
  lines: string[]
  theme: PoemTheme
}

const POEMS: Poem[] = [
  {
    title: "Flutter Archive",
    lines: [
      "It began with a whisper caught in the reeds,",
      "a flutter of paper wings skimming the light,",
      "a name almost remembered,",
      "folded between today and tomorrow,",
      "and placed, at last, in the open of my hands."
    ],
    theme: {
      sky: ['#1a1a3e', '#4a3070', '#c06070', '#f0a050', '#ffe0a0'],
      ground: '#5a9a50',
      fog: '#d4a574',
      lightColor: '#ffcc80',
      lightColor2: '#e0b0ff',
      ambient: '#ffe0b2',
      particleColor: '#ffe4a0'
    }
  },
  {
    title: "The Meadow Remembers",
    lines: [
      "The grass bends to hold the shape of you,",
      "pressed into earth like a letter never sent.",
      "Somewhere, a bell rings without a tower,",
      "and the meadow remembers what the sky forgot."
    ],
    theme: {
      sky: ['#4a7aaa', '#7ab4d4', '#b8dce8', '#d4ecd0', '#e8f4e0'],
      ground: '#6aad5a',
      fog: '#c8e0d0',
      lightColor: '#e0f0ff',
      lightColor2: '#a0d8a0',
      ambient: '#d0e8d8',
      particleColor: '#d0ffd0'
    }
  },
  {
    title: "Lantern Keeper",
    lines: [
      "I carried a lantern through the quiet dark,",
      "not to see, but to be seen.",
      "The moths came first — then the questions,",
      "and by morning, the flame had answered them all."
    ],
    theme: {
      sky: ['#0a0a2e', '#0f1548', '#1a1a50', '#2a2044', '#3a2828'],
      ground: '#2a3a28',
      fog: '#1a1828',
      lightColor: '#ffaa44',
      lightColor2: '#4466aa',
      ambient: '#332244',
      particleColor: '#ffcc66'
    }
  },
  {
    title: "Salt and Honey",
    lines: [
      "Your voice was salt water and honey,",
      "a tide I could taste on the back of my tongue.",
      "I swallowed the ocean just to hear you again."
    ],
    theme: {
      sky: ['#1a3a5a', '#2a5a7a', '#4a8aaa', '#88bbcc', '#d0e8f0'],
      ground: '#c8b888',
      fog: '#a0c8d8',
      lightColor: '#f0e8c0',
      lightColor2: '#80b8d8',
      ambient: '#c0d8e8',
      particleColor: '#f0e8c0'
    }
  },
  {
    title: "Mapmaker",
    lines: [
      "I once drew a map of everywhere I'd been loved.",
      "It fit on the back of a postcard —",
      "mostly kitchens, mostly rain,",
      "and one bench beneath a crooked tree."
    ],
    theme: {
      sky: ['#3a2a1a', '#6a4a2a', '#aa6a30', '#cc8844', '#e8b868'],
      ground: '#7a6a40',
      fog: '#c8a868',
      lightColor: '#f0c060',
      lightColor2: '#cc8844',
      ambient: '#d8b880',
      particleColor: '#f0d080'
    }
  },
  {
    title: "Small Gods",
    lines: [
      "There are small gods in the cracks of the sidewalk,",
      "in the rust of a gate that no one opens.",
      "They do not ask for prayer —",
      "only that you pause, and notice."
    ],
    theme: {
      sky: ['#4a4a5a', '#6a6a7a', '#8a8a9a', '#b0b0c0', '#d0d0e0'],
      ground: '#6a7a6a',
      fog: '#b0b0c8',
      lightColor: '#d0d0e0',
      lightColor2: '#a0a0c0',
      ambient: '#b8b8d0',
      particleColor: '#d0d0f0'
    }
  },
  {
    title: "After the Storm",
    lines: [
      "The rain stopped but the trees kept weeping,",
      "shedding diamonds from every leaf.",
      "I stood beneath them and called it baptism,",
      "though no one was watching but the crows."
    ],
    theme: {
      sky: ['#2a3a4a', '#3a5a6a', '#5a8a9a', '#88b8cc', '#c8e0e8'],
      ground: '#3a6a3a',
      fog: '#88a8b8',
      lightColor: '#c0d8e0',
      lightColor2: '#6888a0',
      ambient: '#88a0b0',
      particleColor: '#c0e0f0'
    }
  },
  {
    title: "Origami Heart",
    lines: [
      "I folded my fears into cranes",
      "and set them on the river.",
      "By evening, they had learned to fly —",
      "by morning, so had I."
    ],
    theme: {
      sky: ['#3a1a3a', '#6a3a5a', '#c07090', '#e8a0b8', '#f8d8e0'],
      ground: '#5a8a50',
      fog: '#e0b0c0',
      lightColor: '#f8c8d8',
      lightColor2: '#d090b0',
      ambient: '#e8c0d0',
      particleColor: '#f8d0e0'
    }
  },
  {
    title: "The Gardener",
    lines: [
      "She planted grief in February,",
      "watered it with silence and old songs.",
      "By June it had become a rose —",
      "still thorned, but beautiful enough to hold."
    ],
    theme: {
      sky: ['#1a2a1a', '#2a4a2a', '#4a7a4a', '#6aaa6a', '#a0d0a0'],
      ground: '#4a7a3a',
      fog: '#88b888',
      lightColor: '#c0e0a0',
      lightColor2: '#e0a0a0',
      ambient: '#a0c8a0',
      particleColor: '#c8f0a0'
    }
  },
  {
    title: "Unfinished Letter",
    lines: [
      "Dear you, whom I never quite said goodbye to:",
      "the porch light is still on.",
      "The kettle still clicks before it boils.",
      "I am still here, still almost ready."
    ],
    theme: {
      sky: ['#1a1a3a', '#2a2a5a', '#4a3a7a', '#6a5a9a', '#9a88bb'],
      ground: '#3a4a3a',
      fog: '#6a5a8a',
      lightColor: '#c0b0e0',
      lightColor2: '#8878aa',
      ambient: '#8878aa',
      particleColor: '#c0b0f0'
    }
  }
]

export default POEMS
