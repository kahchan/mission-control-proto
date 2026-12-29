# Persona review: MVP prototype

Date: 30 Dec 2026. Source: the "MVP prototype" page of the product canvas. Some fixes were changed after the build plan, because the three URLs do not share data.

## Method

- I ran local copies of the three boards and completed each flow: friend, guest, then host with the guest's data.
- Sizes: 390 × 844 (all three) and 1280 × 900 (host in full, one screen each for guest and friend).
- The three personas use apps each day, but are not experts. They know voice messages and link sharing. They do not know podcast production terms or how browser permissions work.
- This is an expert review, not a test with people. "Seen" means that I saw it in the running board. "Judgement" means that I expect it, and a tester must confirm it.

**Must fix** = it breaks the task, or it breaks trust. **Should fix** = it slows or confuses. **Leave** = it works, or it is not in this prototype.

## Summary

The structure is good. Each flow has one task on each screen, and the friend flow is short. The weak point is **trust at the moments when a person gives something**: a name, a voice, or permission. The weakest screen is the guest's "Who knows the real stories?". It also carries the riskiest assumption in the plan.

---

## Friend: Tom, on a phone

*Situation: a message from a person he does not know. He has three minutes.*

| ID | Rank | Finding | Basis | Fix |
|---|---|---|---|---|
| F1 | Must | The answer to question 2 is lost. Only answer 1 is sent to the host. | Seen | Keep both answers. Show both on Tom's last screen, and in the sample stories on the host side. |
| F2 | Must | "OK to mention on air" and "Say my name" are selected before Tom chooses. He can give consent without a decision. | Seen | Select nothing at the start. A tap on "Send" with a choice missing moves to that choice. |
| F3 | Must | "Only Mara hears your answer" is next to "Mara may bring it up on the show". The two statements conflict. | Seen | Say it once: "Mara hears this. Priya does not hear it before the show. You choose what Mara can say on air." |
| F4 | Must | The play control in "What we heard" is a picture, not a button. Tom cannot check what he said. | Seen | Real playback of his own recording. |
| F5 | Must | There is no state for a refused or missing microphone. | Seen | Show "Type instead" as the main path, and one line on how to allow the microphone. |
| F6 | Must | The questions use "she" and "herself", and assume a founder. With real names, they can be wrong. | Seen | Use the name, and no pronouns. |
| F7 | Should | Tom cannot skip question 2. The guest can skip any question. | Seen | Add "Skip" to question 2 only. |
| F8 | Should | A message from a stranger with an unknown link looks like phishing. The show name is plain text. | Judgement | The guest's name comes first. The landing page shows the host and the show artwork (initials until real images exist). |
| F9 | Should | The timer says 0:04 after a two-second recording. | Seen | Show the true length. |
| F10 | Leave | "No thanks", "Take my story back" and "Priya is not told" are clear and kind. | Seen | Keep. |

## Guest: Priya, on a phone

*Situation: she agreed to be on the show. She opens the link between two meetings.*

| ID | Rank | Finding | Basis | Fix |
|---|---|---|---|---|
| G1 | Must | Her sister Lena, with an email address, is already in the list. Priya did not add her. This looks like surveillance. | Seen | Start with an empty list. |
| G2 | Must | Mara's message does not say that Priya will be asked for names. The request is a surprise at step 4. | Seen | Say it in the message: "and two or three people who know you well". |
| G3 | Must | A suggested person is added with no contact detail. Mara then cannot send the link. | Seen | A suggestion fills the form and asks for the contact. It is not added in one tap. |
| G4 | Must | Changes to her name, her introduction and her accounts do not reach the host. | Seen | Show the corrected introduction on Priya's last screen. The separate URLs cannot send it to the host. |
| G5 | Must | The prep pack ignores what she did. She typed "My old boss", and it tells her to prepare "What Sam said". | Seen | Build the list from the questions that she answered. |
| G6 | Must | Mara's message says "every founder", and question 2 is about "the company". A tester who is not a founder cannot answer. | Seen | New wording that any person can answer. See below. |
| G7 | Should | The people step is 1.5 screens long on a phone. The button and "What Mara asks them" are below the fold, so the reassurance comes after the request. | Seen | Put "What Mara asks them" first, closed. Open the form only when she adds a person. |
| G8 | Should | "Hybrid" does not tell Priya where to be. The prep pack then shows a studio address. | Seen | Guest screens say "In the studio" or "Online". The host chooses which one this guest gets. |
| G9 | Should | "Your prep pack opens here on 26 Nov. Keep this link." Nobody reminds her. | Seen | Offer "Add to calendar". The prototype simulates it. |
| G10 | Should | "Hear an example" shows text. | Seen | "Read an example". |
| G11 | Should | "From your public record" and "Mara read these accounts" sound like an investigation. | Judgement | "Maybe" for suggestions. "Are these accounts yours?" |
| G12 | Should | On a laptop, "Next" is far below the recorder, at the bottom of an empty column. | Seen | Put the action directly below the content. |
| G13 | Leave | "On the show, Mara says…" shows the result of the form at once. It is the best detail in the flow. | Seen | Keep. |
| G14 | Leave | "Nothing comes to mind" on the off-limits step lets her continue without a feeling of failure. | Seen | Keep. |

### New guest questions

1. When did you first think, "this might actually work"?
2. Tell us about a time it nearly went wrong.
3. What do people get wrong about you?
4. What story do you love to tell, but nobody asks about?
5. Who changed your direction? What did they say or do?

### New friend questions

1. What is a story about {guest} that {guest} would never tell?
2. When did you first see what {guest} is really like?

## Host: Mara, on a laptop

*Situation: she prepares four episodes in the evenings. She wants to know what to do next.*

| ID | Rank | Finding | Basis | Fix |
|---|---|---|---|---|
| H1 | Must | The tab says "Priya's answers · 5" and the host doc says "5 answers" when Priya gave one. | Seen | Count the real answers. |
| H2 | Must | Answers 4 and 5 never reach the host doc. Priya's only answer was lost there. | Seen | Each answer appears in the doc. An answer with no segment goes to "More from Priya". |
| H3 | Must | Nothing tells Mara that an answer arrived. Email is not in the MVP. | Seen | Mark what is new since her last visit: on the episode row, the tab and the item. |
| H4 | Must | When a contact is missing, the row shows only the role. Mara does not see that something is missing. | Seen | Show "No contact" and an "Add" action. |
| H5 | Should | "Copied" is used as if it means "sent". Mara can copy a link and forget to paste it. | Judgement | Label: "Copied, not opened yet", with the time since the copy. |
| H6 | Should | Onboarding has seven cards of explanation. This is against product rule 4. | Seen | One screen for the show details, then straight to the first episode. |
| H7 | Should | The home page shows "Send links" two times for the same task: in the checklist and in the row. | Seen | Remove the checklist when an episode exists. |
| H8 | Should | "Message to copy" shows `{name}` and `{link}`, and the last line is cut off. | Seen | Show the finished message for one friend. Editing is a second step. |
| H9 | Should | Source numbers such as [5] are not links. | Seen | A number opens its source. |
| H10 | Should | On the home page, the status column does not line up between rows. | Seen | One table grid. |
| H11 | Should | On a phone, the left nav takes the top third of the screen, and the tabs wrap to two lines. | Seen | The nav becomes a sheet. The tabs scroll sideways. |
| H12 | Should | Research is complete at the same moment that Mara creates the episode. | Seen | A short "Researching" state, so that the tester believes the result. |
| H13 | Leave | The four tabs follow the order of the work, and the host doc is easy to scan. | Seen | Keep. |
| H14 | Leave | "Background only · do not repeat on air" is impossible to miss. | Seen | Keep. |

## All three

| ID | Rank | Finding | Fix |
|---|---|---|---|
| A1 | Must | The sample dates are in the past. 3 Dec 2026 was four weeks ago. | Calculate all dates from today. |
| A2 | Must | Placeholders such as [STUDIO ADDRESS], [GUEST 3] and [PAST INTERVIEW 1] are visible. They break the illusion for a tester. | Write invented content for each one. |
| A3 | Should | The "Poducer page" and "Message" tags are notes for a designer. | Remove them from the prototype. The message screen must look like a message, not like Poducer. **This changes product rule 5 for the prototype only: the difference stays, but the design shows it and not a tag.** |

## What to watch on the calls

These are the questions that this review cannot answer.

1. **Friend:** after the landing page, who does the tester think will hear the answer?
2. **Friend:** how long is the pause before the tap on "Tap to talk"? Do they choose to type?
3. **Guest:** do they name a real person? How many? What do they ask before they do it?
4. **Host:** without help, can they say what to do next on the home page in five seconds?
