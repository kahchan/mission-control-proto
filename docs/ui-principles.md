# UI principles: shareable prototype

Date: 30 Dec 2026. Status: **in use in the host, guest and friend pages.**

## The problem to solve

The three MVP boards use **18 font sizes, 15 gap values and 9 corner radii**. Gaps inside a group are almost the same as gaps between groups, so the boards need boxes to show what belongs together. Default shadcn has the same fault: small grey text, 32 px controls, and a card around everything.

**The main decision: no cards.** A white page, one large question, wide space, and the record button as the one strong object.

## 1. Principles

1. **One filled button.** Squint: you see one dark shape, or none.
2. **Space first, then a line, then a box.** No box in a box. No line next to a box edge.
3. **Inside is tighter than outside.** The gap around a group is at least 1.5 times the largest gap in it.
4. **The control says it.** No grey sentence under a heading. One plain sentence is permitted where a person gives a name, a voice or permission.
5. **Colour means state.** Orange = recording or new. Red = deletion. Blue = a link in a message, which looks like the phone's own. All else is ink on white, and a text button has an underline.
6. **Nothing jumps.** Start and stop share one position. The main action does not move between states.
7. **Tinted page = message. White page = dopod.** This replaces the tags (A3).

## 2. Spacing

The full scale: **4, 8, 16, 24, 32, 48, 64**. Between small things, use only **4, 8 and 16**. The larger steps are for space between sections.

There is no 12 (Kah, 30 Dec 2026). It was between "these belong together" (8) and "these are separate" (16), so it said neither.

**How the spaces nest** (Kah, 30 Dec 2026). Each level out is larger: 8 between the parts of one thing, 16 for the padding around it, 24 or 32 between groups. If the gap in a card is the same as the padding of the card, the parts look like separate things.

Two examples. Choices are 8 apart, their group label is 16 above them, and the next group is 32 away. The record button is 8 from its label, and the text buttons are 16 below that. The voice ring grows by 7.9 at most, so do not make the ring larger. [The 12 px comparison](spacing-12px-comparison.jpg) shows the gaps before this rule.

| Relationship | Phone (guest, friend) | Laptop (guest, friend) | Laptop (host) |
|---|---|---|---|
| Title to its meta line | 4 | 4 | 4 |
| Parts of one thing: icon, radio, face, show art or play button to what is next to it | 8 | 8 | 8 |
| Label to field, choice to choice | 8 | 8 | 8 |
| Record button to its label | 8 | 8 | 8 |
| Record button and label to the text buttons | 16 | 16 | 16 |
| Main action to second action | 8 | 8 | 8 |
| Group label to its choices | 16 | 16 | 16 |
| List row, top and bottom | 16 | 16 | 16 |
| Field to field | 24 | 24 | 24 |
| Heading to content | 24 | 32 | 24 |
| Group to group | 32 | 32 | 32 |
| Content to action | pinned bar, 24 clear above | 32 | 32 |
| Box padding | 16 | 24 | 24 |
| Page gutter | 16 | 48 | 32 |
| Top of page to heading | 24 | 64 | 32 |

**Forbidden**
- Any other value, including the shadcn defaults `gap-1.5`, `px-2.5` and `p-2.5`.
- Margins on children. The parent sets the gap.
- An empty spacer that pushes a button down. This caused G12.
- A spacing override where a component is used. Change the component file once.

In a dialog that asks a question, the keyboard starts on the safe button, and the main action is on the right. A second action that throws text away is not there while there is text.

A lint rule rejects off-scale spacing classes and margins, so this does not depend on memory.

## 3. Type

One family: **Hanken Grotesk Variable**, 400, 500 and 600. It replaced Inter, the shadcn default. Its numbers all have one width, so the timer does not move. It has the macrons for Māori names, and it is narrower than Inter. Compared on the real screens: Figtree (softer, second choice), Schibsted Grotesk (wide colon in the timer), Instrument Sans, Onest, Host Grotesk, Mona Sans, Space Grotesk (its shapes slow the reading of sentences), Albert Sans and Wix Madefor (numbers of different widths).

| Role | Size/line | Weight | Tracking |
|---|---|---|---|
| Question or page title, phone | 28/34 | 600 | -0.02em |
| Question or page title, laptop | 32/38 | 600 | -0.022em |
| Host page title | 24/30 | 600 | -0.015em |
| Section title | 18/24 | 600 | -0.01em |
| Host doc "Ask" line | 18/28 | 500 | -0.01em |
| Body, stories, guest and friend labels and buttons | 16/24 | 400, labels and buttons 500 | 0 |
| Host interface and all meta text | 14/20 | 400, names and labels 500 | 0 |
| Recording timer | 32/38 | 500 | -0.022em |

- At most **three** sizes on a guest or friend screen (the timer may be a fourth), and **four** on a host screen.
- Nothing below 14, except the initials in the small show mark.
- Guest and friend inputs are 16 px, so that iOS does not zoom.

## 4. Colour and surface

```css
:root {
  color-scheme: light;
  --radius: 0.625rem;
  --background: oklch(1 0 0);
  --foreground: #141414;
  --paper: #f6f6f4;
  --popover: oklch(1 0 0);
  --popover-foreground: var(--foreground);
  --primary: var(--foreground);
  --primary-foreground: oklch(1 0 0);
  --muted: oklch(0.965 0.003 106);
  --muted-foreground: oklch(0.48 0.004 106);
  --accent: oklch(0.945 0.004 106);
  --destructive: oklch(0.5 0.185 27);
  --border: oklch(0.905 0.004 106);
  --input: oklch(0.62 0.004 106);
  --ring: var(--foreground);
  --sidebar: var(--paper);
  --sidebar-accent: oklch(0.935 0.004 106);
  /* Only for a link in a message, which looks like the phone's own. */
  --signal: oklch(0.5 0.19 262);
  /* The orange piece of the brand: a recording, or something new. */
  --record: #ff6a00;
  --message: oklch(0.925 0.004 106);
}```

Contrast, calculated twice from the tokens:

| Pair | Ratio | Needs |
|---|---|---|
| Ink on white / muted / message | 18.4 / 16.7 / 14.8 | 4.5 |
| Grey text on white / muted / message | 6.5 / 5.9 / 5.2 | 4.5 |
| Blue on white / message | 6.2 / 5.0 | 4.5 |
| Red on white | 6.6 | 4.5 |
| Control edge on white | 3.6 | 3 |
| Focus outline (ink) on white | 18.4 | 3 |
| Orange on ink | 6.4 | 3 |
| **Orange on white** | **2.9** | **3** |

- **Orange on white fails, so it never says something alone.** The "New" mark has an ink ring and a word. The record button has an ink ring of 88, a label and the timer.
- **A control edge on the message tint is 2.9, which fails.** A field on a tinted area always has a white fill.
- **Focus:** a solid 2 px outline with a 2 px offset. The shadcn glow is too weak.
- **Disabled:** grey fill with grey text, not 50% opacity.
- **Radius:** 6 for nav rows and checkboxes, 10 for buttons and inputs, 14 for choices and dialogs. Circles only for record, play, radio and avatar.
- **Shadow:** only on a layer that floats, such as a sheet, dialog or menu.
- **A brand replaces:** the font, `--primary`, `--ring` and `--radius`. **It does not replace** `--record`, `--destructive`, `--input` or `--muted-foreground`.

### Brand

- **Name:** dopod, always lower case. Use the Line logo in its small cut (`components/brand/Wordmark.tsx`). The orange dot is in the second o.
- **Where the logo is:** the setup page, the bottom of the host nav, and "Powered by" for guests and friends. Guests and friends see the show's brand first.
- **Posters** (`components/brand/Poster.tsx`): only on a page with nothing on it, never beside work or a form. One orange piece in each. They have their own grid: 40 from the left, a headline of 60 at 800, small type of 12 in the system mono. The type limits in section 3 do not apply to them.

| Poster | Page |
|---|---|
| What did you say that Friday? | Set up your show, laptop only |
| The good one is next. | No episodes yet |
| Ask the people who were there. | No friends named yet |
| Say the part you left out. | The root page, with no link |

## 5. Layout

| | Guest and friend | Host |
|---|---|---|
| Left nav | From 1024 px, 240 wide, rows 44 | From 1024 px, 240 wide, rows 36 |
| Below 1024 px | No nav. Header 56 | Header 56. The nav is a sheet from the left, 280 wide |
| Content | One column, max 560, centred | Max 1040. Host doc 720. Forms 560 |

- **Phone header:** artwork, show name, "1 of 2", Back. There is no progress line: it said one third when the text said "1 of 2".
- **Phone action bar:** pinned to the bottom, white. Main button 52 high, then 8, then a 44 text button. It respects the safe area.
- **Keyboard:** the second action stays when a field has focus. If it hides, the main button moves at the moment of the tap, and the tap misses. The bar is never moved by script.
- **Laptop:** one column, not two halves. The button is 32 below the content, left-aligned, at least 160 wide, never full width (G12).
- **Tabs on a phone:** one line that scrolls sideways. The next tab is cut by the edge, so it is clear that more exist (H11).

## 6. Components

### Permitted

| Need | shadcn component | Change from the default |
|---|---|---|
| All actions | Button | Heights 36, 44 and 52. Variants: default, outline, link, destructive. Delete the others |
| Fields, date, time | Field, Input | 52 high and 16 inside (guest, friend). 36 and 8 (host) |
| Long text | Textarea | At least 160 high, 16 inside, grows with the text |
| Account check | Checkbox | 20 box in a 52 row. The full row is the target |
| Consent, recording mode | RadioGroup | Inside our ChoiceCard |
| "Use in the host doc" | Switch | 40 × 24, label on the left |
| "See what Mara asks them", examples | Collapsible | 52 row, a line above and below |
| Episode tabs | Tabs, `line` | 44 high, gap 24, 2 px ink underline |
| Episodes list | Table | Rows 64. The first and last cell touch the edge |
| Nav on a phone | Sheet | 280 wide, no blur |
| Move date | Dialog | Max 440, 24 inside, no grey footer |
| Take back, cancel episode | AlertDialog | The same as Dialog |
| Move, cancel, new link | DropdownMenu | Rows 36, or 44 on touch |
| Audio position | Slider | 16 thumb, 44 touch area |
| Faces, show artwork | Avatar | 32, 40, 64. Initials until real images exist |

### Not permitted

| Component | Reason |
|---|---|
| Card | The default look. Use space and lines |
| Badge | Status is a mark and plain words |
| Toast | Confirm in place: "Copied" on the button, "Removed. Undo" in the row |
| Tooltip, Hover Card | Hidden text, and there is no hover on a phone |
| The Description parts (Field, Card, Item) | They invite subtext |
| Alert, Empty | A box for one sentence. Put the state in the control |
| Drawer | A form in a bottom sheet fights with the phone keyboard |
| Sidebar | Seven extra parts for a list of links. Use a plain `<nav>` |
| Spinner | Say what happens: "Researching Priya" |
| Calendar, Date Picker, Command, Chart, Carousel | Extra packages with no need here |

### Custom

| Component | Design | States |
|---|---|---|
| **Recorder** | No box. Fixed slots: record button 88, label 24, then 44 for the text buttons. During a recording, the timer takes the place of the text buttons. The answer area is at least 212 high in each mode, so the text below it does not move. The middle of the logo: ink circle, a white disc of 52, an orange dot of 28. The dot becomes a rounded square during a recording | Ready, asking, recording, near the limit, saved, failed |
| **Microphone refused or missing** | The same area becomes a text field with focus | Refused: how to allow it, and "Try again". Missing: the field only |
| **Player** | Play button 44, track 4, time in equal-width numbers | Loading, ready, playing, paused, ended, cleared |
| **ChoiceCard** | At least 56 high, radio on the left, label 16/500. Chosen = 2 px ink edge, no change in size | Empty, hover, focus, chosen, missing. Nothing is chosen at first (F2) |
| **Message page** | Tinted page, system font, sender's face and name, one white bubble with a link preview. No dopod nav | Received |
| **Message preview (host)** | The same bubble on a tinted area | Reading, editing |
| **Status** | An 8 px mark and 14 px words. The marks differ in shape, not only in colour | Not sent, Copied, Opened, Answered, Said no, Took it back, **New** |
| **PersonRow** | At least 64 high: name, role, contact, "Remove" | Normal, removed with undo, no contact (H4) |
| **StoryBlock** | Question 14, story 16, switch | On air = white. Background only = grey fill with a bold first line (H14) |
| **CopyButton** | Fixed width, so "Copied" does not move the row | Ready, copied, failed |

## 7. The two hardest screens

### Guest: "Who knows the real stories?" (390 × 844)

Before: 1,305 px tall. A sister who is already listed, chips, three open fields and a black box come before the button.
After: about 596 px, so all of it is visible with no scroll.

```
+--------------------------------------+
| [32] The Long Runway   4 of 4   Back | 56
|                                      | 24
| Who knows the                        |
| real stories?                        | 28/34
|                                      | 24
| ------------------------------------ |
| See what Mara asks them            v | 52, closed
| ------------------------------------ |
|                                      | 24
| Maybe                                | 14/20
|                                      | 8
| Tom Abara                        Add | 56
| Jo Marsh                         Add | 56
| Sam Whitlock                     Add | 56
|                                      |
+--------------------------------------+
| [           Add a person           ] | 52
|            Skip this step            | 44
+--------------------------------------+
```

- "Add" opens its own screen with three fields. A suggestion fills the name and puts the cursor in the contact field (G3).
- With one person or more, they show as rows above "Maybe". The filled button becomes "Send 1 name to Mara".
- With a personal link, "Maybe" is not shown.

### Host: Friends tab (1280)

Before: a raw template with `{name}`, up to four actions on each row, columns that do not line up, and stories below the fold.
After: a list and a detail pane.

```
| 240 nav |  Priya Raman · Kettle                    [...] |
|         |  Thu 21 Jan, 10:00                             |
|         |                                                |
|         |  Research   Answers 3   Friends 1 of 4   Doc   |
|         |  --------------------------------------------- |
|         |  320 list          48   detail                 |
|         |  Tom Abara              Sam Whitlock           |
|         |   o New · answered      First customer         |
|         |  ----------------                              |
|         |  Lena Raman             Phone or email         |
|         |   Copied, not           [____________] [Add]   |
|         |   opened · 2 days                              |
|         |  ----------------       +-- tinted ---------+  |
|         |  Sam Whitlock           | Hi Sam. Priya is  |  |
|         |   No contact            | my guest on ...   |  |
|         |  ----------------       +-------------------+  |
|         |  Jo Marsh                                      |
|         |   Opened                [Copy message]  Edit   |
|         |                                                |
|         |  [Add a friend]                                |
```

- **Not sent:** the filled button is "Copy message". **Copied or opened:** an outlined "Copy again". **Answered:** both answers, the consent line and the switch.
- First view: the first new answer, then the first friend with no message sent.
- Below 1024 px: the list comes first, and a tap opens the detail with Back.

**Host home:** one table with guest, next step, date and action. Only the first row that needs Mara has a filled button.

## 8. Motion

| Where | Why | Values |
|---|---|---|
| Button press | Feedback | Scale 0.97, 100 ms |
| Record dot to stop square | Shows the state | 200 ms, `cubic-bezier(0.23,1,0.32,1)` |
| Ring around the record button | Proof that the microphone hears you | Follows the real voice level |
| Collapsible | No jump | 200 ms |
| Nav sheet | Shows where it came from | 280 ms in, 200 ms out |
| Move a host doc segment | Shows what changed place. The button stays under the pointer | Slide, 200 ms |
| News that comes while the host looks | You see that it is new | Fade, 200 ms |
| Thank-you page, after the first send | The one moment to enjoy | Fade and up 8, 280 ms. The rest follows after 60 ms |
| Friend's "Your name" | Follows from the choice above it | Fade and down 8, 200 ms |
| Player after a recording | The recording became this | Fade, 200 ms |
| Menu, popover | Comes from its button | Scale 0.97 and fade, 150 ms in, 100 ms out |

Nothing moves because a screen opened. Tabs, lists, steps and "New" marks have no motion. With reduced motion, only a 120 ms fade stays.

## 9. Review checklist

Reject the screen if one answer is "no".

1. Is there one filled button, or none?
2. Can you say the task in two seconds?
3. Is each gap on the scale, and is the gap around each group larger than the gaps in it?
4. Is it free of cards, badges and boxes in boxes?
5. Is it inside the limit for type sizes?
6. Is there no grey sentence under a heading, and one promise sentence at most?
7. Is orange only recording or new? Is red only deletion? Is blue only a link in a message?
8. At 390 × 664, is the main action visible with no scroll?
9. With the keyboard open, is the field visible?
10. On a laptop, is the action 32 px below the content?
11. Are guest and friend targets at least 44 px?
12. Press Tab through the page: is the outline visible each time?
13. Change each state: does the control stay in place?
14. Do the refused, missing, empty and failed states exist?
15. Is consent empty at first?
16. Is each status clear without colour?
17. Is it free of placeholders, past dates, pronouns for the guest, and design tags?
18. Cover the logo: is it clear whether this is a message or dopod?

## Rules added from "How to unslop your UI"

Source: [the series by gokhan](https://x.com/gkurttech/status/2136014514784989589), 5 parts, 50 tips. Most were already rules here. These changed the friend flow:

| Tip (part) | Change |
|---|---|
| Delete more (1), fewer borders (3) | The welcome list has three lines of text, not four rows with icons. Lines are only between rows |
| No layout shift (1) | The answer area has one height for talk, type and play |
| Fewer font sizes (2) | The timer uses the laptop title size. The 40 px size is gone |
| Say what went wrong (4) | "That was too short" and "No microphone found", not one general message |
| Align exactly (3) | The picture in the message link starts on the same line as the message text |
| Fix the scrollbar (2) | Thin, in the colours of the page |

The default font changed also (part 5). See section 3.

## Double taps

The second tap of a double tap must not press a button on the next screen. Clicks are ignored for 0.4 s after a step changes or a dialog opens (`src/lib/doubleTap.ts`). Also, do not put a button that removes something where the last main button was.

## Not verified

- How the pinned bar behaves with the iOS keyboard. Test on an iPhone in slice 1.
- The visible Safari height of 664 px is an estimate.

## Sources

[Components](https://ui.shadcn.com/docs/components) · [Theming](https://ui.shadcn.com/docs/theming) · [Field](https://ui.shadcn.com/docs/components/base/field) · [Base UI default](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default)
