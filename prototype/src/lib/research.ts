import type { QuestionNumber } from './model.ts'

export type Cited = { text: string; sources: number[] }

export type Segment = {
  id: string
  title: string
  ask: string
  why?: Cited
  /** The guest's answers that belong here. */
  questions: QuestionNumber[]
}

export type Research = {
  summary: Cited
  told: { title: string; note: string; sources: number[] }[]
  angles: Cited[]
  check: Cited | null
  sources: { title: string; kind: string }[]
  segments: Segment[]
}

const priya: Research = {
  summary: {
    text: 'Priya managed a café and built a payroll spreadsheet for her own staff. Other café owners asked for it, and she started Kettle with Tom Abara. Cafés in three countries now use it.',
    sources: [1, 2, 4],
  },
  told: [
    {
      title: 'The spreadsheet that became a company',
      note: 'In four of six sources, told the same way each time. Keep it short.',
      sources: [1, 2, 4, 6],
    },
    {
      title: 'The failed bank integration',
      note: 'She stops at “we fixed it”. No one has asked what she said to the team.',
      sources: [2, 3],
    },
  ],
  angles: [
    { text: 'She still gives customers her mobile number.', sources: [5] },
    { text: 'She said that she misses the café, but not what she misses.', sources: [6] },
    { text: 'No interview asks about her co-founder.', sources: [2, 3] },
  ],
  check: { text: 'The year Kettle started is different in two sources.', sources: [1, 4] },
  sources: [
    { title: 'Kettle, About page', kind: 'Website' },
    { title: 'Small Shop Radio, episode 41', kind: 'Podcast' },
    { title: 'The Second Shift, “Payday”', kind: 'Podcast' },
    { title: 'Harbour Business Weekly, profile', kind: 'Article' },
    { title: 'Priya Raman, public posts', kind: 'Social' },
    { title: 'Southern Founders Day, talk', kind: 'Video' },
  ],
  segments: [
    {
      id: 'start',
      title: 'How it started',
      ask: 'When did you first think, “this might actually work”?',
      why: {
        text: 'She tells the spreadsheet story the same way each time. Keep it short.',
        sources: [2, 4],
      },
      questions: [1],
    },
    {
      id: 'payday',
      title: 'The payday the bank failed',
      ask: 'What did you say to the team that night?',
      why: { text: 'She stops at “we fixed it”.', sources: [2, 3] },
      questions: [2],
    },
    {
      id: 'wrong',
      title: 'What people get wrong',
      ask: 'What do people get wrong about how you got here?',
      why: { text: 'She said that she misses the café, but not what she misses.', sources: [6] },
      questions: [3],
    },
    {
      id: 'people',
      title: 'The people behind it',
      ask: 'Who changed your direction, and do they know it?',
      why: { text: 'No interview asks about her co-founder.', sources: [2, 3] },
      questions: [5],
    },
  ],
}

const hana: Research = {
  summary: {
    text: 'Hana skippered a crab boat for nine years. She started Netmend to find worn fishing gear from photos, before it breaks at sea. Forty boats now use it.',
    sources: [1, 2],
  },
  told: [
    {
      title: 'The night the winch line broke',
      note: 'In both podcasts. She tells it well, so give it room once.',
      sources: [2, 3],
    },
  ],
  angles: [
    { text: 'She turned down a buyer, and has never said why.', sources: [4] },
    { text: 'Her first test photos came from her father’s boat.', sources: [1] },
  ],
  check: null,
  sources: [
    { title: 'Netmend, Our story', kind: 'Website' },
    { title: 'Working Water, episode 12', kind: 'Podcast' },
    { title: 'Deck Talk, spring special', kind: 'Podcast' },
    { title: 'Coastal Trade News, funding note', kind: 'Article' },
  ],
  segments: [
    {
      id: 'winch',
      title: 'The night the line broke',
      ask: 'What did you decide on the way back to port?',
      why: { text: 'She stops the story when the boat is safe.', sources: [2, 3] },
      questions: [1, 2],
    },
    {
      id: 'buyer',
      title: 'The buyer she turned down',
      ask: 'What did you know that the buyer did not?',
      why: { text: 'She turned down a buyer, and has never said why.', sources: [4] },
      questions: [3],
    },
    {
      id: 'father',
      title: 'Her father’s boat',
      ask: 'What did your father say when the photo was right?',
      why: { text: 'Her first test photos came from his boat.', sources: [1] },
      questions: [5],
    },
  ],
}

const owen: Research = {
  summary: {
    text: 'Owen taught woodwork for twelve years. He started Benchrow so that schools could share machines that stand idle most of the week.',
    sources: [1, 2],
  },
  told: [
    {
      title: 'The lathe that nobody used',
      note: 'In each source. Ask what came after it.',
      sources: [1, 2, 3],
    },
  ],
  angles: [
    { text: 'He still teaches one class each week.', sources: [3] },
    { text: 'He lost his first three schools in one month.', sources: [2] },
  ],
  check: null,
  sources: [
    { title: 'Benchrow, About page', kind: 'Website' },
    { title: 'Staffroom Stories, episode 8', kind: 'Podcast' },
    { title: 'Regional Schools Review, interview', kind: 'Article' },
  ],
  segments: [
    {
      id: 'lathe',
      title: 'After the lathe',
      ask: 'Who said yes first, and why?',
      why: {
        text: 'The lathe story is in each source. No one asks what came after it.',
        sources: [1, 2, 3],
      },
      questions: [1],
    },
    {
      id: 'lost',
      title: 'Three schools in one month',
      ask: 'What did the third school tell you?',
      why: { text: 'He lost his first three schools in one month.', sources: [2] },
      questions: [2, 3],
    },
    {
      id: 'class',
      title: 'The class he kept',
      ask: 'What would you lose if you stopped teaching?',
      why: { text: 'He still teaches one class each week.', sources: [3] },
      questions: [5],
    },
  ],
}

const PREPARED: Record<string, Research> = { priya, hana, owen }

/** Questions that work for any person. The prototype must not invent facts about a real name. */
const OPEN_SEGMENTS: Segment[] = [
  {
    id: 'start',
    title: 'How it started',
    ask: 'When did you first think, “this might actually work”?',
    questions: [1],
  },
  {
    id: 'hard',
    title: 'When it nearly went wrong',
    ask: 'What did you do in the first hour?',
    questions: [2],
  },
  {
    id: 'wrong',
    title: 'What people get wrong',
    ask: 'What do people get wrong about you?',
    questions: [3],
  },
  {
    id: 'people',
    title: 'The people behind it',
    ask: 'Who changed your direction, and do they know it?',
    questions: [5],
  },
]

export function researchFor(id: string | null): Research | null {
  return (id && PREPARED[id]) || null
}

export function segmentsFor(id: string | null): Segment[] {
  return researchFor(id)?.segments ?? OPEN_SEGMENTS
}
