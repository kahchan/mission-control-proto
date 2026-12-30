import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildDoc } from './hostDoc.ts'
import {
  EMPTY,
  friendEnded,
  friendSent,
  guestSent,
  initials,
  isNew,
  newEpisode,
  reduce,
  firstName,
  hasOwnDate,
  sentCount,
  toReplies,
} from './model.ts'
import type { Action, Episode, Workspace } from './model.ts'
import { docKey, firstFriend, friendLabel, nextStep } from './nextStep.ts'
import { OPEN_REPLIES, sampleWorkspace } from './sample.ts'

const NOW = 1_000_000
const person = (token: string, contact = 'a@b.example') => ({
  token,
  name: `${token} Lee`,
  role: '',
  contact,
})
const episode = newEpisode(
  {
    id: 'e1',
    token: 'guest001',
    guest: 'Ana Bo',
    about: '',
    recordOn: '2027-01-21',
    time: '10:00',
    mode: 'studio',
  },
  NOW,
)
const start: Workspace = reduce(EMPTY, { type: 'createEpisode', episode })
const run = (ws: Workspace, ...actions: Action[]) => actions.reduce(reduce, ws)
const only = (ws: Workspace): Episode => ws.episodes[0]
const intake = (people: ReturnType<typeof person>[], at = NOW + 1): Action => ({
  type: 'intake',
  token: 'guest001',
  at,
  guest: 'Ana Bo',
  intro: 'a baker',
  replies: OPEN_REPLIES,
  offLimits: 'x',
  people,
  notMine: [],
})
const story = (token: string, use: 'air' | 'background', at = NOW + 2): Action => ({
  type: 'story',
  token,
  at,
  replies: { 1: { kind: 'text', text: `story ${token}` } },
  use,
  credit: use === 'air' ? 'name' : null,
})

test('a link goes from not sent to answered, and never back', () => {
  let ws = run(start, { type: 'copied', token: 'guest001', at: NOW })
  assert.equal(only(ws).status, 'copied')
  ws = run(ws, { type: 'opened', token: 'guest001', at: NOW })
  assert.equal(only(ws).status, 'opened')
  ws = run(ws, { type: 'copied', token: 'guest001', at: NOW })
  assert.equal(only(ws).status, 'opened')
  ws = run(ws, intake([]), { type: 'opened', token: 'guest001', at: NOW })
  assert.equal(only(ws).status, 'answered')
})

test('a cancelled episode takes no answers', () => {
  const ws = run(start, intake([person('tom')]), {
    type: 'setCancelled',
    id: 'e1',
    cancelled: true,
  })
  assert.equal(only(run(ws, story('tom', 'air'))).friends[0].status, 'unsent')
  assert.equal(only(run(ws, { type: 'opened', token: 'tom', at: NOW })).friends[0].status, 'unsent')
})

test('a guest who changes the list cannot remove a link that was sent', () => {
  let ws = run(start, intake([person('tom'), person('jo')]), {
    type: 'copied',
    token: 'tom',
    at: NOW,
  })
  ws = run(
    ws,
    { type: 'addFriend', id: 'e1', person: person('own'), at: NOW },
    intake([person('sam')]),
  )
  assert.deepEqual(
    only(ws).friends.map((f) => f.token),
    ['tom', 'own', 'sam'],
  )
})

const stories = (ws: Workspace) =>
  buildDoc(only(ws)).segments.flatMap((s) => s.items.filter((i) => i.kind === 'surprise')).length

test('a story that is taken back leaves nothing', () => {
  const ws = run(start, intake([person('tom')]), story('tom', 'air'), {
    type: 'withdrawn',
    token: 'tom',
    at: NOW,
  })
  assert.deepEqual(only(ws).friends[0].replies, {})
  assert.equal(only(ws).friends[0].status, 'withdrawn')
  assert.equal(JSON.stringify(ws).includes('story tom'), false)
  assert.equal(stories(ws), 0)
})

test('new means answered since the host last looked', () => {
  const ws = run(start, intake([], 50))
  assert.equal(isNew(ws, only(ws)), true)
  assert.equal(isNew(run(ws, { type: 'seen', token: 'guest001', at: 50 }), only(ws)), false)
  assert.equal(isNew(run(ws, { type: 'seen', token: 'guest001', at: 40 }), only(ws)), true)
})

test('the doc has each answer once, and the counts are real', () => {
  const ws = run(
    start,
    intake([person('tom'), person('jo'), person('sam')]),
    story('tom', 'air'),
    story('jo', 'background'),
  )
  const doc = buildDoc(only(ws))
  const all = [...doc.segments.flatMap((s) => s.items), ...doc.more]
  assert.equal(new Set(all.map((i) => i.key)).size, all.length)
  assert.equal(all.filter((i) => i.kind === 'answer').length, Object.keys(OPEN_REPLIES).length)
  assert.equal(stories(ws), 1)
  assert.equal(all.filter((i) => i.kind === 'background').length, 1)
  assert.equal(stories(run(ws, { type: 'setInDoc', token: 'tom', inDoc: false })), 0)
})

test('an answer with no segment goes to the end', () => {
  const priya = sampleWorkspace('2026-12-30', NOW).episodes.find((e) => e.id === 'priya')!
  assert.deepEqual(
    buildDoc(priya).more.map((i) => i.key),
    ['q4'],
  )
})

test('a new order moves the segments, not the stories inside them', () => {
  const ws = run(
    start,
    intake([person('tom'), person('jo')]),
    story('tom', 'air'),
    story('jo', 'air'),
  )
  const before = buildDoc(only(ws)).segments
  const order = before.map((s) => s.id).reverse()
  const after = buildDoc(only(run(ws, { type: 'setOrder', id: 'e1', order }))).segments
  assert.deepEqual(
    after.map((s) => s.id),
    order,
  )
  assert.deepEqual([...after].reverse(), before)
})

test('the next step follows the work', () => {
  const step = (ws: Workspace) => nextStep(ws, only(ws), NOW).text
  assert.equal(step(start), 'Send Ana the link')
  let ws = run(start, { type: 'copied', token: 'guest001', at: NOW })
  assert.equal(step(ws), 'Waiting for Ana')
  ws = run(ws, intake([person('tom'), person('jo', '')]))
  assert.equal(step(ws), 'Ana answered')
  ws = run(ws, { type: 'seen', token: 'guest001', at: NOW + 1 })
  assert.equal(step(ws), '1 friend link to send')
  ws = run(ws, { type: 'copied', token: 'tom', at: NOW })
  assert.equal(step(ws), 'Add a contact for jo')
  ws = run(ws, { type: 'removeFriend', token: 'jo' })
  assert.equal(step(ws), 'Waiting for tom')
  ws = run(ws, story('tom', 'air'))
  assert.equal(step(ws), 'tom answered')
  ws = run(ws, { type: 'seen', token: 'tom', at: NOW + 2 })
  assert.equal(step(ws), 'Host doc is ready')
})

test('skipped questions are not counted as answers', () => {
  const replies = toReplies<1 | 2>(
    { 1: { kind: 'voice', ms: 900 }, 2: { kind: 'skipped' } },
    (q) => `k${q}`,
  )
  assert.deepEqual(Object.keys(replies), ['1'])
  assert.deepEqual(replies[1], { kind: 'voice', ms: 900, take: 'k1', heard: null, note: '' })
})

test('initials leave out the article', () => {
  assert.equal(initials('The Long Runway'), 'LR')
  assert.equal(initials('The'), 'T')
  assert.equal(initials('Mara Ellison'), 'ME')
})

test('a removed friend comes back to the same place', () => {
  const ws = run(start, intake([person('tom'), person('jo')]))
  const [tom] = only(ws).friends
  const removed = run(ws, { type: 'removeFriend', token: 'tom' })
  const back: Action = { type: 'restoreFriend', id: 'e1', friend: tom, index: 0 }
  assert.deepEqual(only(run(removed, back, back)).friends, only(ws).friends)
})

test('a second send keeps the note on the same recording, and only there', () => {
  const voice = (ms: number) =>
    ({ kind: 'voice', ms, take: 'tom:1', heard: null, note: '' }) as const
  const send = (ms: number, at: number): Action => ({
    type: 'story',
    token: 'tom',
    at,
    replies: { 1: voice(ms) },
    use: 'air',
    credit: 'name',
  })
  const ws = run(start, intake([person('tom')]), send(900, 2), {
    type: 'setNote',
    token: 'tom',
    q: 1,
    note: 'the boat',
  })
  const note = (w: Workspace) => {
    const reply = only(w).friends[0].replies[1]
    return reply?.kind === 'voice' ? reply.note : null
  }
  assert.equal(note(run(ws, send(900, 3))), 'the boat')
  assert.equal(note(run(ws, send(950, 3))), '')

  const guest = (at: number): Action => ({
    ...(intake([], at) as Extract<Action, { type: 'intake' }>),
    replies: { 1: voice(900) },
  })
  const noted = run(start, guest(1), { type: 'setNote', token: 'guest001', q: 1, note: 'n' })
  const [again] = Object.values(only(run(noted, guest(2))).replies)
  assert.equal(again.kind === 'voice' && again.note, 'n')
})

test('a second list from the guest does not erase a contact', () => {
  const ws = run(
    start,
    intake([person('tom', '')]),
    { type: 'setContact', token: 'tom', contact: '021' },
    intake([person('tom', '')]),
  )
  assert.equal(only(ws).friends[0].contact, '021')
})

test('the host doc is ready until the host opens it, and again after a new answer', () => {
  const step = (ws: Workspace) => nextStep(ws, only(ws), NOW)
  let ws = run(start, intake([person('tom')], 10), story('tom', 'air', 20), {
    type: 'seen',
    token: 'guest001',
    at: 10,
  })
  ws = run(ws, { type: 'seen', token: 'tom', at: 20 })
  assert.equal(step(ws).text, 'Host doc is ready')
  ws = run(ws, { type: 'seen', token: 'doc:e1', at: 20 })
  assert.deepEqual(
    [step(ws).text, step(ws).needsHost, step(ws).tab, step(ws).mark],
    ['Ready to record', false, 'doc', 'answered'],
  )
  ws = run(ws, story('tom', 'air', 30), { type: 'seen', token: 'tom', at: 30 })
  assert.equal(step(ws).text, 'Host doc is ready')
})

test('a second visit gets what was sent, not what the host changed since', () => {
  assert.equal(guestSent(only(start)), null)
  const ws = run(
    start,
    intake([person('tom', '')]),
    { type: 'setContact', token: 'tom', contact: 'host@found.example' },
    { type: 'setNote', token: 'guest001', q: 1, note: 'host note' },
  )
  const sent = guestSent(only(ws))
  assert.deepEqual(sent?.people, [person('tom', '')])
  assert.equal(JSON.stringify(sent).includes('host'), false)
  assert.equal(
    JSON.stringify(guestSent(only(run(ws, story('tom', 'air'))))).includes('story'),
    false,
  )
})

test('without a stored copy, a second visit shows no contact and no note', () => {
  const hana = sampleWorkspace('2026-12-30', NOW).episodes[0]
  assert.ok(hana.sent?.people.every((p) => p.contact))
  const old = guestSent({ ...hana, sent: undefined })
  assert.ok(old?.people.every((p) => p.contact === ''))
  assert.doesNotMatch(JSON.stringify(old), /note|heard|take/)
})

test('a friend gets only the own answers back', () => {
  const ws = run(start, intake([person('tom'), person('jo')]))
  assert.equal(friendSent(only(ws).friends[0]), null)
  const after = only(run(ws, story('tom', 'background'), story('jo', 'air'))).friends[0]
  assert.deepEqual(friendSent(after), {
    answers: { 1: { kind: 'text', text: 'story tom' } },
    use: 'background',
    credit: null,
  })
})

test('sending a sample answer again does not lose its words', () => {
  const ws = sampleWorkspace('2026-12-30', NOW)
  const tom = ws.episodes[1].friends[0]
  const sent = friendSent(tom)!
  const after = reduce(ws, {
    type: 'story',
    token: tom.token,
    at: NOW,
    replies: toReplies(sent.answers, (q) => `again:${q}`),
    use: 'background',
    credit: null,
  })
  assert.deepEqual(after.episodes[1].friends[0].replies, tom.replies)
})

const friendsAfter = (ws: Workspace, ...actions: Action[]) => only(run(ws, ...actions)).friends
const setContact = (token: string, contact: string): Action => ({
  type: 'setContact',
  token,
  contact,
})

test('a second send does not undo the contact that the host corrected, or a removal', () => {
  const sent = run(start, intake([person('tom'), person('jo')]))
  const host = run(sent, setContact('tom', 'right@b.example'), {
    type: 'removeFriend',
    token: 'jo',
  })
  const after = friendsAfter(host, intake([person('tom'), person('jo')], NOW + 5))
  assert.deepEqual(
    after.map((f) => [f.token, f.contact]),
    [['tom', 'right@b.example']],
  )
  const again = friendsAfter(
    host,
    intake([person('tom'), person('jo')], NOW + 5),
    intake([person('tom'), person('jo')], NOW + 6),
  )
  assert.equal(again.length, 1)
})

test('a new contact from the guest arrives, also after the link was copied', () => {
  const ws = run(start, intake([person('tom')]), { type: 'copied', token: 'tom', at: NOW })
  const [tom] = friendsAfter(ws, intake([person('tom', 'new@b.example')], NOW + 5))
  assert.equal(tom.contact, 'new@b.example')
  assert.equal(tom.status, 'copied')
})

test('a name taken off after the link was sent stays, and is marked for the host', () => {
  const ws = run(start, intake([person('tom'), person('jo')]), {
    type: 'copied',
    token: 'tom',
    at: NOW,
  })
  const off = run(ws, intake([], NOW + 5))
  assert.deepEqual(
    only(off).friends.map((f) => [f.token, f.dropped]),
    [['tom', true]],
  )
  assert.deepEqual(guestSent(only(off))?.people, [])
  assert.equal(friendsAfter(off, intake([person('tom')], NOW + 6))[0].dropped, false)
})

test('the accounts that are not the guest’s own reach the host', () => {
  const ws = run(start, { ...intake([]), type: 'intake', notMine: [5] } as Action)
  assert.deepEqual(only(ws).notMine, [5])
  assert.deepEqual(guestSent(only(ws))?.notMine, [5])
})

test('a friend who says no or takes a story back is news for the host', () => {
  for (const [type, text] of [
    ['declined', 'said no'],
    ['withdrawn', 'took the story back'],
  ] as const) {
    const answered = run(start, intake([person('tom')]), {
      type: 'seen',
      token: 'guest001',
      at: NOW + 1,
    })
    const ws = run(answered, { type, token: 'tom', at: NOW + 3 })
    const [tom] = only(ws).friends
    assert.equal(isNew(ws, tom), true)
    const step = nextStep(ws, only(ws), NOW + 4)
    assert.deepEqual(
      [step.text, step.needsHost, step.action, step.tab, step.mark, step.friend],
      [`tom ${text}`, true, 'Open', 'friends', 'new', 'tom'],
    )
    assert.equal(friendEnded(tom), type)
    assert.match(friendLabel(tom, true).text, /^New · (said no|took it back)$/)
    assert.equal(isNew(run(ws, { type: 'seen', token: 'tom', at: NOW + 3 }), tom), false)
  }
})

test('a story taken back makes a doc that was read unread again', () => {
  const ws = run(
    start,
    intake([person('tom')]),
    story('tom', 'air'),
    { type: 'seen', token: 'guest001', at: NOW + 1 },
    { type: 'seen', token: 'tom', at: NOW + 2 },
    { type: 'seen', token: docKey('e1'), at: NOW + 2 },
  )
  assert.equal(nextStep(ws, only(ws), NOW + 3).text, 'Ready to record')
  const back = run(
    ws,
    { type: 'withdrawn', token: 'tom', at: NOW + 4 },
    { type: 'seen', token: 'tom', at: NOW + 4 },
  )
  assert.equal(nextStep(back, only(back), NOW + 5).text, 'Host doc is ready')
})

test('the sample has no news from a friend who said no before', () => {
  const ws = sampleWorkspace('2026-12-30', NOW * 1000)
  const colin = ws.episodes[0].friends[2]
  assert.equal(colin.status, 'declined')
  assert.equal(isNew(ws, colin), false)
})

test('a move changes the date in the messages that the host wrote, and nowhere else', () => {
  let ws = run(start, intake([person('tom')]), {
    type: 'setMessage',
    token: 'tom',
    message: 'We record on Thursday 21 January. Not Thursday 28 January.',
  })
  ws = run(ws, { type: 'moveEpisode', id: 'e1', recordOn: '2027-02-04', time: '14:00' })
  assert.deepEqual([only(ws).recordOn, only(ws).time], ['2027-02-04', '14:00'])
  assert.equal(
    only(ws).friends[0].message,
    'We record on Thursday 4\u00a0February. Not Thursday 28 January.',
  )
  assert.equal(only(ws).message, null)
})

test('the people who got a message are counted', () => {
  let ws = run(start, intake([person('tom'), person('jo'), person('sam')]))
  assert.equal(sentCount(only(ws)), 1)
  ws = run(
    ws,
    { type: 'copied', token: 'tom', at: NOW },
    { type: 'declined', token: 'jo', at: NOW },
  )
  assert.equal(sentCount(only(ws)), 2)
})

test('a typed date changes in any case, and a short one is reported', () => {
  const say = (message: string) => run(start, { type: 'setMessage', token: 'guest001', message })
  const move = { type: 'moveEpisode', id: 'e1', recordOn: '2027-02-04', time: '10:00' } as const
  assert.equal(
    only(run(say('See you thursday 21 january.'), move)).message,
    'See you Thursday 4\u00a0February.',
  )
  assert.equal(hasOwnDate(only(say('See you thursday 21 january.'))), false)
  assert.equal(hasOwnDate(only(say('See you Thu 21 Jan.'))), true)
  assert.equal(hasOwnDate(only(start)), false)
})

test('a message that went out before a move is out of date until it is copied again', () => {
  const copied = { type: 'copied', token: 'guest001', at: NOW } as const
  const move = { type: 'moveEpisode', id: 'e1', recordOn: '2027-02-04', time: '10:00' } as const
  assert.equal(only(run(start, move)).outdated, undefined)
  assert.equal(only(run(start, copied, { ...move, recordOn: '2027-01-21' })).outdated, undefined)
  const ws = run(start, copied, move)
  assert.equal(only(ws).outdated, true)
  assert.equal(only(run(ws, copied)).outdated, false)
})

test('a message with a short date that is already out is reported, and the new date is the next step', () => {
  const step = (ws: Workspace) => nextStep(ws, only(ws), NOW).text
  const move = { type: 'moveEpisode', id: 'e1', recordOn: '2027-02-04', time: '10:00' } as const
  const copy = (token: string) => ({ type: 'copied', token, at: NOW }) as const
  const message = 'See you Thu 21 Jan.'
  const out = run(start, { type: 'setMessage', token: 'guest001', message }, copy('guest001'))
  assert.equal(hasOwnDate(only(out)), true)
  assert.equal(step(run(out, move)), `Send ${firstName(only(out).guest)} the new date`)
  assert.equal(step(run(out, move, copy('guest001'))), step(out))

  const seen = { type: 'seen', token: 'guest001', at: NOW + 100 } as const
  const friends = run(
    start,
    intake([person('tom'), person('jo')]),
    seen,
    copy('tom'),
    copy('jo'),
    move,
  )
  assert.equal(step(friends), 'Send 2 friends the new date')
  assert.match(step(run(friends, copy('jo'))), /^Send tom the new date$/i)
  assert.equal(step(run(friends, copy('jo'), copy('tom'))), 'Waiting for 2 friends')
})

test('a friend who said no before a move, and then comes back, needs the new date', () => {
  const move = { type: 'moveEpisode', id: 'e1', recordOn: '2027-02-04', time: '10:00' } as const
  const ws = run(
    start,
    intake([person('jo'), person('tom')]),
    { type: 'copied', token: 'tom', at: NOW },
    { type: 'declined', token: 'tom', at: NOW },
    move,
    { type: 'reopened', token: 'tom', at: NOW },
  )
  assert.equal(only(ws).friends[1].outdated, true)
  assert.equal(firstFriend({ ...ws, seen: { guest001: NOW, tom: NOW } }, only(ws))?.token, 'tom')
})
