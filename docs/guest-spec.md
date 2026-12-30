# Guest flow: specification

Date: 30 Dec 2026. Read this with [UI principles](ui-principles.md) and [the persona review](persona-review.md) (G1 to G14).

## The person

Priya has ten minutes, on a phone, between two meetings. Priya thinks: "What will they ask me? What can they say? Who will they talk to?" The flow must feel like the friend flow. A person who saw one of them knows the other.

## Rules for the full flow

1. Reuse `FlowShell`, `StepTitle`, `MessageScreen`, `ChoiceGroup`, `QuestionScreen`, `Player`, `ClosedLink`, `FacilitatorPanel`, `usePersistentReducer`, `useStepHistory`, `useInvite` and `useDraft`. Move `QuestionScreen` and `AnswerView` from `features/friend` to `components/answer`. Do not copy them.
2. The page structure is `pages/GuestPage.tsx`, the same as `FriendPage.tsx`: address, state, steps, screens, test controls.
3. State is `features/guest/state.ts` (pure, with tests), in `sessionStorage` under `poducer:guest`.
4. The guest page never reads a friend's status or story. It uses only `guestInvite` and `deliver`.
5. Text, spacing, button sizes and the pinned phone bar are the same as in the friend flow.

## Steps

`message, basics, q1 to q5, away, people, thanks, pack`. The laptop nav has: About you, Question 1 to 5, Keep away from, People, Done. The phone counter shows "1 of 5" on questions only.

### Message
`invite.words`. Link title: "Your recording with {host}". Opening it sends `opened`.

### About you (`basics`)
- Host face, name and "Host", as on the friend welcome.
- Title: "Is this right?"
- "Your name", filled with the full name. "How should {host} introduce you?", filled with the intro, or empty.
- Below the second field, as the text changes: "On the show, {host} says: “My guest today is {name}, {intro}.”" With no intro, it ends with "…", so that the guest sees that something goes there.
- Only when `invite.research === 'priya'`: "Are these accounts yours?" with two checkboxes, checked at first: "Kettle, kettle.example" and "Priya Raman, public posts". The full row (52) is the target. An account that is not theirs goes to the host's list of sources: "Priya says: not mine".
- Action: "Continue". The name is necessary: with no name, the field shows "Write your name." and gets focus.

### Questions
`GUEST_QUESTIONS[q].ask`. The shared `QuestionScreen`, with "Skip" on each. On question 1, "Read an example" (closed at first) with `EXAMPLE_ANSWER`, then the test note. The main button must stay visible at 390 × 664.

### Keep away from (`away`)
Title: "Anything {host} should keep away from?" A text field. "Continue", or "Nothing comes to mind" as the second action, which also clears the text.

### People
Title: "Who knows the real stories?" Then "See what {host} asks them" (closed at first), with the two `friendQuestions`. See the wireframe in UI principles, section 7.
- No people: "Add a person" (filled) and "Send without names".
- One or more: the rows (name, role, contact or "No contact", "Remove"), then "Send to {host}" (filled) and "Add a person" (second). Removal shows "Removed. Undo" in the row.
- "Maybe" with "Add" only when `invite.research === 'priya'`, from `PRIYA_PEOPLE`. "Add" fills name and role, and the cursor goes to the contact field. Suggestions keep their token. Never show a contact that the guest did not write.
- "Add a person" is the same page with three fields in place of the list: "Name", "How do you know them?", "Phone or email" (keyboard with @). Actions: "Add" and "Cancel". Only the name is necessary. Return adds the person. A person who is not finished is kept after Back.
- One promise sentence, above the actions: "{host} writes to them. You do not hear their stories before the show."
- Send: `deliver({ type: 'intake', ... })` with `toReplies`, `shareTake` for each voice answer, then `thanks`.

### Thanks
- Title: "Thank you, {first name}."
- The answers as in the friend's thanks page: question, answer or player, "Change". Then the introduction, the "keep away from" text and the people, each with "Change".
- After "Change", the step has one action, "Save", and returns here. The page then shows "Send the changes" (filled), and the title is "Send the changes to {host}?". Nothing new reaches the host before that.
- With nothing changed, "See your prep pack" is the filled button.

### Prep pack (`pack`)
- Title: "Your recording with {host}".
- "When": day and time, with "Add to calendar", a real `.ics` file (`lib/calendar.ts`, pure, with tests; local time, one hour; the name of the show; the place).
- "Where": the studio address, or "{host} sends you the address." if there is none. Online: "{host} sends you a link."
- "Bring": studio, "Nothing. The microphones and water are there." Online, "Headphones, and a quiet room."
- "Stories to have ready": the topics of the questions that have an answer. With none, leave the section out.
- "{host} keeps away from": the text, if there is any.
- "Back to your answers" as the second action.

## Coming back

A guest or a friend who opens a link again after sending must see what they sent, not an empty form that would replace it. `guestInvite` and `friendInvite` get a `sent` field with their own answers only, and the first state comes from it. If the host cancels, `ClosedLink`.

A friend who said no, or took the story back, sees that same end page again. Mara sees both as new, because the friend was told that Mara knows.

A second send must not undo the host's work: a corrected contact, a removed friend and a note all stay. If the guest takes away a name that already has a link, the host sees "{guest} took this name off the list.", and the guest sees nothing about that friend.

A recording is shared only when it is the one that was sent.

"Nothing comes to mind" is not there while the field has text, so a slip of the thumb cannot erase it. A cancelled link has no steps and no "Back".
