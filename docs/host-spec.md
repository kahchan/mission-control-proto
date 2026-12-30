# Host app: specification

Date: 30 Dec 2026. Read this with [UI principles](ui-principles.md) (spacing, type, permitted components, checklist) and [the persona review](persona-review.md) (H1 to H14).

## The person

Mara makes a weekly show alone, on a laptop, between two other jobs. Mara asks three questions: "Whose turn is it?", "What did they say?" and "What do I ask on the day?" Each screen answers one of them.

## Rules for the full host app

1. The logic exists. Use `lib/model.ts`, `nextStep.ts`, `hostDoc.ts`, `research.ts`, `sample.ts`, `store.ts` and `takes.ts`. Do not calculate a count, a status or a next step in a component.
2. One filled button on a page, or none. Host buttons use size `sm` (36 high). On a touch screen they are 44 high.
3. Text is `text-sm`. Page title `text-xl` 600. Section title `text-lg` 600. Four sizes at most.
4. Spacing: 8 in one thing, 16 for padding and from a section title to its content, 32 between sections, 24 from the page header to the tabs. (This replaces 48 for host groups: with 32 before an action, the levels did not nest.)
5. No cards, badges, toasts, tooltips or help text under a heading.
6. Status is a shape and words: an empty ring (not sent), a half ring (copied), a ring with a dot (opened), a solid ink dot (answered), a dash (said no, took it back, cancelled), an orange dot with an ink ring (new).
7. Do not use a pronoun for the host, or for a guest that the tester made.

## Address

`host/#e=<episode id>&tab=<research|answers|friends|doc>&f=<friend token>`. No `e` is the episodes list. All navigation is real links, so Back, refresh and "open in a new tab" work.

- `lib/hostRoute.ts` reads and writes the address (pure, with tests). `hooks/useHostRoute.ts` follows it.
- `#at=home` loads the sample, then removes itself from the address, so a refresh does not reset the work.
- `#panel=1` opens the test controls.
- An episode link always includes its tab, from `nextStep(...).tab`. An address with no tab gets one by replace. An unknown episode shows the list.
- On a change of page or tab: scroll to the top, and move focus to the page title. A change of friend does neither.

## Shell

`components/layout/AppShell.tsx`. The same nav surface as `FlowShell` (240, `bg-sidebar`, 16 inside), so the three pages look like one product. Move what they share to one place if it stays simple.

- Top: show art and show name. Then "Episodes", 36 high. Then the episodes that are not cancelled: guest name, short date, orange dot when something is new. Rows 36 high.
- Bottom: the dopod logo. Five quick taps open the test controls.
- Below 1024 px: a header 56 high with show art, name and a "Menu" button. The menu is a sheet from the left, 280 wide, no blur (base-ui Dialog). It closes after a tap on a link.
- Content: 32 at the sides and 32 above on a laptop, 16 and 24 on a phone, max 1040.

## Episodes (home)

Title "Episodes". One table, by recording date, cancelled last.

| Column | Content |
|---|---|
| Guest | Name, 500. The full row opens the episode |
| Next step | Status shape and `nextStep.text` |
| Answers | "5 of 5", or a dash before an answer |
| Friends | "1 of 4", or a dash with no friends |
| Recording | "Thu 21 Jan", and "in 22 days" below it |
| (no title) | A button with `nextStep.action`, only when the host must act |

The doc is "Host doc is ready" until Mara opens it after the latest answer (`seen` has the key `doc:<episode id>`). Then the row says "Ready to record" and needs nothing. A missing contact is an action: "Add a contact for Sam".

Only the first row that needs the host has a filled button. The others are outlined. Rows are at least 64 high, and columns line up. Below 1024 px a row is: name and date on one line, next step below, then the button. "Answers" and "Friends" are not shown there.

## Episode

- Header: guest name as the title. Below it "Thursday 21 January, 10:00 · In the studio · in 22 days".
- Next step: one line below that. A link to the right tab (and friend) when Mara is on another tab, and plain text in the same place when Mara is on it. It must not move the tabs.
- Four tabs, as links with the line style: Research, Answers, Friends, Host doc. 44 high, 24 between them, 2 px ink line. "Answers 5" and "Friends 1 of 4" show the count, and a orange dot when something is new. On a phone they scroll sideways and do not wrap.

### New marks

An answer is new until Mara sees it. Opening the tab, or the friend, sends `seen`. The item keeps its "New" mark until Mara leaves it (compare with the `seen` value from when the page opened, do not use an effect that sets state). On a phone, the list of friends alone does not count as seen.

### Research

"In short", "Stories {name} has told before", "Angles no one has asked about", "Check before you use", "Sources". Facts end with source numbers, as [2] [4], 44 high on touch. A number is a button that opens a small popover with the title and the kind of source. For an episode with no research: "This prototype does not search the web. The host doc starts with questions that suit any guest." While `isResearching`: "Researching {name}", with the list of what it looks at. No spinner. It changes by itself when the time is reached.

### Answers

- **Not sent:** the finished message as a white bubble on a `bg-message` area, with the real link in it (opens in a new tab). Below it: "Copy message" (filled) and "Edit". Editing is a textarea in the same place, with "Done" and "Use the original". The words commit on blur. An empty text brings back the original.
- **Copied or opened:** the status with the time ("Copied, not opened yet · 2 minutes ago"), the message, and an outlined "Copy again".
- **Answered:** each of the five questions with its answer, or "Skipped" in grey. Then "Keep away from" and "How {host} introduces {guest}". An answer to a question shows how it came: "Voice · 0:48" or "Typed".
- **A real recording** (`take` is set): `wantTake(key)`, then the shared `Player` when the audio arrives. Under it a field "What did you hear?" that fills the host doc (`setNote`). With no audio: "Voice · 0:52. The recording is gone: its page is closed." The field stays.
- Copy puts the paragraphs and the link on the clipboard. The button keeps its width when it says "Copied". If the browser refuses: "Could not copy. Select the message." Copy sends `copied`.

### Friends

A list (320) and a detail pane, 32 apart. See the wireframe in UI principles, section 7. With no `f` on a laptop, show `firstFriend(...)`. On a phone, the list is one page and a friend is the next: no tabs, "All friends" to go back, and focus on the friend's name.

- List row: name, then the status shape and words. The row needs at least 64. A friend with no contact and no message sent says "No contact".
- **No contact:** a field "Phone or email" and "Add". The message is below, and can still be copied (outlined). The filled button is "Add" with no contact, and "Copy message" with one. "Change contact" corrects a wrong one until the friend answers.
- **Answered:** the consent line, both answers with their questions, and the switch "Use in the host doc". Consent lines: "Can say it on air, with {friend}'s name", "Can say it on air as “a friend”", "Background only · do not repeat on air" (grey fill, 600).
- **Said no** and **took it back:** one sentence. Nothing of the story stays.
- "Add a friend" below the list: name, how they know the guest, contact. Only the name is necessary. "Remove" only while nothing is sent, with "Removed. Undo" in place of the row.
- The message says "gave me your name" only when the guest named the friend.
- No friends: "{guest} has not named anyone yet.", "Add a friend" and a poster. The poster goes when the form opens.

### Host doc

The page that Mara has open while recording. Max 720. It reads like a document, not like a form.

- Head: the intro on the left, "Print" and "Edit" on the right. The guest name and the date are for print only, because the page header has them. The first question is visible at 1280 × 500. Then "Keep away from: …" with a line above and below, and 600 weight on the label.
- Each segment: number, title (`text-sm` 500, grey), **the question to ask** (`text-lg` 500, line height 28), the reason with its source numbers, then the items. Item: who said it (500), then the words. A surprise has a 2 px ink line on its left and says "Tom's story · on air". Background says "Lena's story · background only, do not repeat", on a grey fill.
- **First line:** "My guest today is {name}, {introduction}.", the sentence that the guest saw while writing it.
- **Close to what the guest avoids:** when a question, title or reason shares a word with "keep away from", the line "Close to what {guest} wants to avoid." is directly under the question. It compares words only (`isClose` in `hostDoc.ts`), so it can warn too often. A server can do this better later.
- "More from {guest}" for the rest, so that no answer is lost.
- **Edit:** each question becomes a textarea (an empty text brings back the original). Each segment gets "Move up" and "Move down" icon buttons, and focus follows the segment. Each friend story gets "Leave out". "Done" is the filled button, in the place of "Print". Stories left out appear at the end as "Left out" with "Put back".
- **Print:** A4, one page for the sample. Black on white, no nav, no controls, cited sources in one small paragraph at the end. The browser's own title is "{guest} · host doc".
- With no answers yet, the doc still shows the segments and their questions.

## The host works alone

`lib/simulate.ts` (pure, with tests) and `hooks/useSimulation.ts`. After Mara copies a link: "opened" after 12 s, "answered" after 25 s. An event is sent only if nobody plays that person: the guest and friend pages call `claim(token)` when they load, and the simulation checks `isClaimed(token)` first. Timers start from the copy, not from stored data, so an old "Copied" does not answer after a refresh. Priya answers with `PRIYA_REPLIES` and `PRIYA_PEOPLE`. Any other guest answers with `OPEN_REPLIES` and two invented people, one with no contact.

Test controls: "Example" (sample), "New host" (empty), and for each person who has not answered: "{name} answers", and for a friend "{name} says no".

## Start: the show, a new episode, move and cancel

A host with no show sees the setup, not the sample. `#at=home` and "Example" load the sample. "New host" gives an empty start, and a refresh keeps it.

### Set up your show
One page with no nav, with the dopod logo above the title. On a laptop, a poster fills the right half. Title "Set up your show". Forms are 560 wide, fields 24 apart.
- "Show name", "Your name": necessary. "Studio address": optional, guests see it in the prep pack.
- "Show artwork": optional. The current artwork (64) or initials (a blank square until there is a name), then "Choose an image" and "Remove". The image is made 256 × 256 before it is stored. It replaces the initials on all three pages. If the browser cannot store it: "This browser did not keep the change."
- "Continue" (filled). An empty necessary field says "Write the show name." and gets focus. Next page: the first new episode.
- Later: "Show settings" in the nav, above the logo. The same form, with "Save". Address `#page=settings`.

### New episode
Address `#page=new`. "New episode" is an outlined button on the Episodes page, on the title row, and the filled one when there are no episodes.
- "Guest name" (necessary), "One link about them", "Recording date" (default: the first Thursday at least 21 days away), "Time" (10:00), "How do you record?" (In the studio, Online: the shared choice group).
- Native date and time fields. A date in the past says "Choose a day from today."
- "Create episode", then "Cancel" as the second action. It opens the Research tab, which says "Researching {name}" for 6 seconds. Then the next step is "Send {name} the link". The Research tab shows the link that the host gave.
- If this is the first episode, there is no "Cancel".

### Move and cancel
A "More" icon button at the right of the guest name opens a menu (base-ui Menu): "Move the recording", "Cancel the episode".
- **Move:** a dialog with date and time. When people have a link: "Links stay the same and show the new date. {n} people have a message with the old date." Actions "Move" and "Keep the date". A message that Mara edited gets the new date in place of the old one. If she wrote the date in another way, the dialog adds "Check the date in the messages that you changed." {n} counts the messages that were copied, opened or answered. After the move, a message that is out has "The date changed. Copy this again, and send it.", its button is the filled one, and Mara can edit it. The next step is "Send {name} the new date".
- **Cancel:** an alert dialog, with the first name. "Cancel {name}'s episode?", "Every link closes. You can restore the episode later." Actions "Cancel the episode" (red) and "Keep it".
- **Cancelled:** the next-step line says "Cancelled", with an outlined "Restore". The messages, "Add a friend", "Remove" and the days to go are not shown. Answers stay. The episode leaves the nav, and stays last in the table.

### Not decided
A friend who sent a story cannot take it back while the episode is cancelled, because the link shows only "This recording is cancelled."

## Not included

Accounts, billing, email, real research, past episodes from a feed (a field that does nothing would be a false promise), the recording day.
