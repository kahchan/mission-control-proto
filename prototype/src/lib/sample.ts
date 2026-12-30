import { SAMPLE_SHOW } from './content.ts'
import { recordingDay } from './dates.ts'
import { guestSent, newEpisode, newFriend } from './model.ts'
import type { Episode, Friend, Reply, Workspace } from './model.ts'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const said = (heard: string, seconds: number): Reply => ({
  kind: 'voice',
  ms: seconds * 1000,
  take: null,
  heard,
  note: '',
})
const typed = (text: string): Reply => ({ kind: 'text', text })

/** People that a sample guest can suggest, and what each one says. */
export const PRIYA_PEOPLE = {
  tom: { token: 'tomabara', name: 'Tom Abara', role: 'Co-founder', contact: 'tom@kettle.example' },
  lena: { token: 'lenarama', name: 'Lena Raman', role: 'Sister', contact: '021 555 0142' },
  sam: { token: 'samwhitl', name: 'Sam Whitlock', role: 'First customer', contact: '' },
  jo: { token: 'jomarsh0', name: 'Jo Marsh', role: 'First investor', contact: 'jo@marsh.example' },
}

export const PRIYA_REPLIES = {
  1: said('A café owner I had never met rang to ask if she could pay for the spreadsheet.', 48),
  2: said('The bank integration failed on a payday. I rang every customer myself that night.', 72),
  3: typed('People think it was a clever idea. It was a tired manager who hated Sunday nights.'),
  4: said('I still have the napkin with the first payroll screen on it.', 31),
  5: said('Sam, our first customer. She said, “I will pay, but you have to answer the phone.”', 40),
}

export const PRIYA_INTRO = 'co-founder of Kettle, which does payroll for cafés'
export const PRIYA_OFF_LIMITS = 'The first co-founder who left.'

type Story = Pick<Friend, 'replies' | 'use' | 'credit' | 'segment'>

const TOM_STORY: Story = {
  replies: {
    1: said(
      'She paid the team from her own savings for two months and told nobody. I found out from the accountant.',
      52,
    ),
    2: said(
      'Our first week. She rang a customer to say sorry before the customer knew there was a problem.',
      34,
    ),
  },
  use: 'air',
  credit: 'name',
  segment: 'payday',
}

const SAMPLE_STORIES: Record<string, Story> = {
  [PRIYA_PEOPLE.tom.token]: TOM_STORY,
  [PRIYA_PEOPLE.lena.token]: {
    replies: { 1: typed('She had a job offer printed and signed that month. She never sent it.') },
    use: 'background',
    credit: null,
    segment: 'payday',
  },
  [PRIYA_PEOPLE.sam.token]: {
    replies: {
      1: said(
        'She drove to my café at six in the morning and fixed the wages on my laptop. Then she worked my till through the rush.',
        70,
      ),
    },
    use: 'air',
    credit: 'name',
    segment: 'start',
  },
  [PRIYA_PEOPLE.jo.token]: {
    replies: {
      1: said('She pitched me with a printed spreadsheet and a flat white. No slides.', 40),
    },
    use: 'air',
    credit: 'friend',
    segment: 'start',
  },
}

/** A stand-in answer, for a test where nobody plays the friend. */
export function storyFor(token: string, guest: string): Story {
  return (
    SAMPLE_STORIES[token] ?? {
      replies: {
        1: said(`${guest} rang me back at midnight, because I had sounded worried.`, 35),
        2: typed('The first time a plan fell over. No drama, just a new plan by breakfast.'),
      },
      use: 'air',
      credit: 'name',
      segment: null,
    }
  )
}

/** Stand-in answers that suit any guest. */
export const OPEN_REPLIES = {
  1: said('A person I did not know asked if they could pay for it.', 41),
  2: typed('We lost our biggest customer on a Friday. I spent the weekend on the phone.'),
  3: said('People think that I had a plan. I had a list, and most of it was wrong.', 38),
  5: said('My first boss. She said, “Stop asking me, and show me.”', 29),
}

/** A sample guest wrote the contacts too, so a second visit shows them. */
function asSent(e: Episode): Episode {
  const people = e.friends.map(({ token, name, role, contact }) => ({ token, name, role, contact }))
  return { ...e, sent: { ...guestSent(e)!, people } }
}

export function sampleWorkspace(today: string, now: number): Workspace {
  const base = { time: '10:00', mode: 'studio' as const }
  const friend = (person: Parameters<typeof newFriend>[0], change: Partial<Friend>): Friend => ({
    ...newFriend(person, 'guest', now - 4 * DAY),
    ...change,
  })
  const { tom, lena, sam, jo } = PRIYA_PEOPLE

  const hana = newEpisode(
    {
      ...base,
      id: 'hana',
      token: 'hanawhit',
      guest: 'Hana Whitford',
      about: 'netmend.example',
      intro: 'founder of Netmend, and a crab boat skipper for nine years',
      research: 'hana',
      recordOn: recordingDay(today, 5),
      status: 'answered',
      replies: {
        1: said(
          'The winch line broke at two in the morning. I thought, a photo would have shown us that.',
          44,
        ),
        2: said(
          'We told a skipper that his gear was fine, and it was not. He got home, but I stopped sales for a month.',
          63,
        ),
        3: typed('That I left fishing. I still go out in June.'),
        5: said('My father. He looked at the first result and said, “Now do it in the rain.”', 27),
      },
      offLimits: 'My brother’s accident.',
      friends: [
        friend(
          {
            token: 'reubenda',
            name: 'Reuben Dass',
            role: 'First crew',
            contact: 'reuben@dass.example',
          },
          {
            status: 'answered',
            at: now - 3 * DAY,
            replies: {
              1: said(
                'She went back out for another boat’s dog. She will say it was on the way. It was not.',
                58,
              ),
            },
            use: 'air',
            credit: 'name',
            segment: 'winch',
          },
        ),
        friend(
          {
            token: 'mereanat',
            name: 'Mere Anaru',
            role: 'First engineer',
            contact: '021 555 0177',
          },
          {
            status: 'answered',
            at: now - 2 * DAY,
            replies: {
              1: typed(
                'The buyer wanted the photos, not the company. She worked that out before the lawyers did.',
              ),
            },
            use: 'background',
            segment: 'buyer',
          },
        ),
        friend(
          {
            token: 'colinfry',
            name: 'Colin Fry',
            role: 'Harbour master',
            contact: 'colin@fry.example',
          },
          { status: 'declined', at: now - 3 * DAY },
        ),
      ],
    },
    now - 5 * DAY,
  )

  const priya = newEpisode(
    {
      ...base,
      id: 'priya',
      token: 'priyaram',
      guest: 'Priya Raman',
      about: 'kettle.example',
      intro: PRIYA_INTRO,
      research: 'priya',
      recordOn: recordingDay(today),
      status: 'answered',
      replies: PRIYA_REPLIES,
      offLimits: PRIYA_OFF_LIMITS,
      friends: [
        friend(tom, { ...TOM_STORY, status: 'answered', at: now - 2 * HOUR }),
        friend(lena, { status: 'copied', at: now - 2 * DAY }),
        friend(sam, {}),
        friend(jo, { status: 'opened', at: now - DAY }),
      ],
    },
    now - 4 * DAY,
  )

  const owen = newEpisode(
    {
      ...base,
      id: 'owen',
      token: 'owentull',
      guest: 'Owen Tully',
      about: 'benchrow.example',
      research: 'owen',
      mode: 'online',
      recordOn: recordingDay(today, 28),
    },
    now - 3 * HOUR,
  )

  return {
    v: 1,
    show: SAMPLE_SHOW,
    episodes: [asSent(hana), asSent(priya), owen],
    seen: { hanawhit: now, priyaram: now, reubenda: now, mereanat: now, colinfry: now },
  }
}
