# Build plan: shareable prototype

Date: 30 Dec 2026. Status: **the host, guest and friend pages are built and connected.** The friend page is live. The other two are not published yet. Not tested with a real microphone or on a phone. What each page does is in [host-spec.md](host-spec.md) and [guest-spec.md](guest-spec.md).
Finding IDs (F1, G3 …) refer to [persona-review.md](persona-review.md). Visual rules are in [ui-principles.md](ui-principles.md).

## Goal

Three separate URLs, one for each persona. Kah sends a link, watches the tester on a call, and sees how the experience feels. There is no backend, no analytics and no upload.

## Architecture

Four static HTML pages (host, guest, friend, link maker) share components and plain logic modules. Each persona has one reducer, saved to `sessionStorage`. Steps move through the browser history, but the URL does not change. Audio stays in memory. After the page loads, there are no network calls.

## Changed on 30 Dec 2026: one shared episode

The three pages now show the same episode when they are open in the same browser. This replaces the parts of this plan that say that the pages do not share data, and the "Host" type below.

- The episode is in `localStorage`. `lib/store.ts` is the only file that reads or writes it, so a server can replace that one file later.
- A guest or friend page can only ask for its own invite and send its own answers. It never gets a friend's story or status.
- Audio stays in memory. An open page gives a recording to another open page when it asks. When the page closes, the recording is gone.
- On two devices, the pages cannot reach each other. The host page then plays the guest and the friends: "opened" after 12 seconds, "answered" after 25.

## Decisions

| Topic | Decision | Reason |
|---|---|---|
| Hosting | GitHub Pages, deployed by GitHub Actions. A push to `main` that changes `prototype/` deploys, if lint, tests and build pass | Kah's choice. HTTPS, so the microphone works |
| Repo | `mission-control-proto`, public: the app and the design documents | Kah's choice. Free GitHub plans need a public repo for Pages |
| Language | TypeScript 6.0 | Most of Kah's apps use it, and so does shadcn. `typescript-eslint` does not support 6.1 or later |
| Components | shadcn/ui, style `base-nova`, on Base UI | The current shadcn default, with the smallest shapes to change |
| Routing | One HTML page for each persona, no router | Refresh always finds a real file. Names stay in the link. The phone's Back button moves between steps |
| State | `sessionStorage`, one key for each persona | Survives a refresh. A new tab is a new start |
| Audio | In memory only | "It goes when you close the page" is true |
| Links | `friend/#f=Tom&g=Priya`, `guest/#g=Priya` | Easy to read. The part after `#` is never sent to the server |
| Dates | The recording is the first Thursday at least 21 days from today | Always a believable lead time (A1) |
| Search engines | `noindex` on each page | The pages are public but not listed |
| Tests | `node:test` for links, dates, the recorder states and the host doc | No new dependency. These four are easy to break and hard to see |

## Where the two plans disagreed

| Topic | Options | Result |
|---|---|---|
| Host voice stories | A player, or written text only | **Written text, labelled "Voice · 0:52", no play button.** There is no real audio, and a dead control repeats F4 |
| "Your note" on a voice answer | Add, or not | **Not added.** It is a new feature, not a fix |
| Consent buttons (F2) | "Send" is grey until both are chosen, or always active | **Always active.** If a choice is missing, a tap moves to it and shows "Choose one". No dead button |
| Left nav | shadcn Sidebar, or a plain `<nav>` | **A plain `<nav>`.** Sidebar adds seven more items, tooltips included, for a list of links |
| Font | Geist from the preset, Inter, or another | **Hanken Grotesk, hosted with the app.** See the UI principles, section 3 |
| Calendar (G9) | A real event, or a simulation | **A simulation.** The button changes to "Added". A real event for an invented recording annoys testers |

## What testers are told

- **At the recorder, once:** "Test version. Your recording stays on this device and goes when you close the page."
- **On the last screen, once:** "This was a test. Nothing was sent."
- **Link preview in chat apps:** "Poducer prototype. A test version for a feedback call."

These lines break product rule 4 on purpose. A real person must not believe that Mara has their story.

## Personal links

- First names only. The link maker page builds each link and copies it.
- Any name must work: `Zoë`, `李`, `Mary Ann`. A name is limited to 40 characters.
- No name in the link: the sample cast is used.
- A personal guest link hides "Are these accounts yours?" and the suggested people. We know nothing real about the tester, so we cannot show them. G3 and G11 are tested with the sample cast only.
- The chat app still sees the full link. The link maker is not listed, but it is not protected.

## Controls for Kah

- Five quick taps on "Powered by Poducer" open a panel: jump to any screen, next event, restart.
- `&at=<screen>` in a link opens that screen directly. Use this when the tester has the phone.

## The host works alone

- After Mara copies a link, "opened" arrives in about 12 seconds and "answered" in about 25 seconds. The panel can trigger them at once.
- Two starts: a new host with no episodes, or `&at=home` with four episodes in progress.
- A copied link opens the sample guest or friend page on this site. It does not use `poducer.com`.

## State

```ts
type Answer =
  | { kind: 'voice'; ms: number }   // the audio is in memory, keyed by question
  | { kind: 'text'; text: string }
  | { kind: 'skipped' }

type Friend = {
  v: 1; link: string; today: string; step: FriendStep
  answers: Partial<Record<1 | 2, Answer>>
  use: 'air' | 'background' | null
  credit: 'name' | 'friend' | null
  status: 'open' | 'sent' | 'withdrawn' | 'declined'
}

type Guest = {
  v: 1; link: string; today: string; step: GuestStep
  name: string; intro: string; accounts: Record<string, boolean>
  answers: Partial<Record<1 | 2 | 3 | 4 | 5, Answer>>
  offLimits: string
  people: { id: string; name: string; role: string; contact: string }[]
  peopleSkipped: boolean
}

type Host = {
  v: 1; today: string; view: View; tab: Tab
  show: { name: string; host: string } | null
  episodes: Episode[]
  seenAt: Record<string, number>              // for "New" marks
  pending: { at: number; event: HostEvent }[] // simulated replies
}
```

- Counts, "New" marks and host doc sections are always calculated, never stored. This removes the cause of H1 and H2.
- Text fields commit on blur. "Next" becomes active on the first character, and also saves the draft, because iOS may not blur a field when a button is tapped.
- After a refresh, a voice answer still counts. Its player says "This recording was cleared when the page reloaded", with "Record again".

A change after Send makes the state unsent. The person must tap Send again.

## Recorder

| State | Event | Next state |
|---|---|---|
| idle | tap | asking, or unsupported when the browser has no recorder |
| asking | allowed | recording |
| asking | refused | blocked: typing is the main path, one line on how to allow the microphone (F5) |
| asking | no microphone | no-mic: typing is the main path |
| asking | other error | failed: try again, or type |
| recording | stop, 3:00, or leaves the step | saving |
| recording | call, lock screen, or app switch | saving, marked as interrupted. The recording is kept |
| saving | data of at least 1 second | recorded |
| saving | empty or too short | failed |
| recorded | record again | asking. The old recording stays until the new one is saved |

- "Type instead" is available in each state except recording and saving. Stop is one tap, and then "Type instead" is next to the player. A recording is never discarded by accident.
- Restart, "No thanks" and "Take my story back" discard a recording in progress. "Skip" also does.
- A failed or refused second recording keeps the first one on the screen.
- Prefer `audio/webm;codecs=opus`, then `audio/mp4`. iOS 26 had a fault that cut MP4 recordings short.
- Measure the length with a clock (F9). MP4 files can have no length.
- Release the microphone before playback.

## Files

| Path | Job |
|---|---|
| `host/`, `guest/`, `friend/`, `links/` + `index.html` | The four pages |
| `src/index.css` | All theme tokens. The one place for a brand |
| `src/pages/` | `HostPage`, `GuestPage`, `FriendPage`, `LinksPage` |
| `src/components/ui/` | shadcn components, changed once here |
| `src/components/layout/` | `FlowShell`, `StepLayout`, `HostShell`, `MessageScreen`, `FacilitatorPanel` |
| `src/components/answer/` | `AnswerInput`, `Recorder`, `Player`, `TextAnswer` |
| `src/features/{host,guest,friend}/` | Screens, `state.ts`, `seed.ts` |
| `src/hooks/` | `useRecorder`, `useStepHistory`, `usePersistentReducer`, `useDraft` |
| `src/lib/` | `recorderMachine`, `personalLink`, `dates`, `hostDoc`, `takes`, `content` |

## Dependencies

| Group | Packages |
|---|---|
| Runtime | `react`, `react-dom`, `tailwindcss`, `@tailwindcss/vite`, `shadcn`, `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react`, `tw-animate-css`, `@fontsource-variable/hanken-grotesk` |
| Development | `vite`, `@vitejs/plugin-react`, `typescript`, the `@types` packages, `eslint` and its TypeScript, hooks and refresh plugins, `globals` |
| Not used | Router, form, date, state, animation or toast libraries |

## Build order

A `coder` agent builds each slice, and `reviewer` checks it against the UI checklist. Kah can stop after any slice.

| Slice | Contents | Findings | Done when |
|---|---|---|---|
| 0 | Project, tokens, layout parts, deploy | – | The empty friend page opens on a phone and survives a refresh |
| **1** | **Friend, typed answers** | F1 F2 F3 F6 F7 F8 A1 A3 | Both answers show on the last screen. Back and refresh work |
| **2** | **Friend, voice. First link to share** | F4 F5 F9 | Real playback on an iPhone and an Android phone. A refused microphone can still finish |
| 3 | Link maker | – | Kah makes a link in less than 30 seconds |
| 4 | Guest: message, basics, five questions, off limits | G2 G4 G6 G10 G11 G12 | Voice and text work. The introduction updates as she types |
| 5 | Guest: people, done, prep pack | G1 G3 G5 G7 G8 G9 | The list is empty at the start. The prep pack has only her answered questions |
| 6 | Host: setup, new episode, research, home | H6 H7 H9 H10 H12 G8 | A new host reaches the research with no help |
| 7 | Host: friend links, replies, "New" marks | H3 H4 H5 H8 | A copied link leads to a reply marked "New" |
| 8 | Host doc, print, phone layout | H1 H2 H11 F1 | Each answer appears once. Counts match. It works at 390 px |
| 9 | Device and accessibility pass | A2 | The test plan passes |

## Device test plan

- **Devices:** iPhone, Android with Chrome, Samsung Internet, desktop Safari and Chrome.
- **Open the link from:** WhatsApp, iMessage, Instagram, Gmail and Slack. Check that the names survive.
- **Microphone:** allow, refuse, refuse then allow, ignore the prompt, incoming call, lock screen, 3:00 limit.
- **Navigation:** Back from each step, Back while recording, refresh on each step.
- **On each call:** hold the call on a laptop and run the prototype on the phone. A call on the same phone may take the microphone.

## Risks and points not verified

1. **The microphone may not work inside WhatsApp or Instagram.** Their built-in browsers can block it. Typing still works, and the page offers "Copy link" for Safari or Chrome. Slice 2 tests this.
2. **Some chat apps may cut the names from a link.** The sample cast then appears. Slice 2 tests this.
3. **The address is `impreciselyaccurate.com/mission-control-proto`,** and neither name is the show or Poducer. This can affect trust on the friend link (F8).
4. **GitHub Pages does not permit a commercial SaaS product.** It is correct for a prototype, not for the real product.
5. **An invented name can match a real company.** Search for each one before use.

## Sources

- shadcn: [Vite install](https://ui.shadcn.com/docs/installation/vite), [Base UI default](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default)
- GitHub Pages: [plans and visibility](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site), [limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- Vite: [static deploy](https://vite.dev/guide/static-deploy), [multi-page build](https://vite.dev/guide/build)
- Recording: [getUserMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia), [WebKit bug 299164](https://bugs.webkit.org/show_bug.cgi?id=299164), [MP4 length](https://blog.addpipe.com/duration-in-mp4-files-produced-by-chrome-safari.md)
