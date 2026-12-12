# Design

The parchi is something every patient already knows, so the app keeps that look and just makes it readable: ruled paper, a ℞ at the top, timings as 1 — 0 — 1, the doctor's words in blue "handwriting", and a red जाँचा stamp when you confirm it. Medicine names and numbers stay in a plain print font, because a handwritten "1" looks too much like "।".

Everything else is kept quiet so the parchi stands out: big text, big buttons, a bottom bar like the apps people already use (WhatsApp, PhonePe), and one main thing per screen.

On a laptop, the page shows a short intro and one-click demos next to the phone, so judges can try it without a microphone.

## Direction (Dec 2026)

This is the plan for the next pass on the site and the app. Where it says "now", that is what the site looked like before this pass.

### 1. How it should feel

It should feel like a good parchi from a doctor you trust: warm paper, dark ink, one red stamp, and nothing in a hurry. An elderly patient in a small town opens it and sees the medicine they have to take now, in big Hindi letters, with one round button to say they took it. No colour asks for attention unless something needs doing. A judge who looks for ten seconds should see one thing happen without clicking: an unreadable handwritten prescription turns into a clear Hindi one that gets read aloud and stamped. Right below it is the real app on a phone, already showing a medicine. Both of them should come away thinking it's calm, it's for someone's grandmother, and it works.

### 2. Palette

One palette for the site and the app. Red is the only accent. Blue, green and amber each mean one thing and appear only when that thing is true.

| Name | Hex | Used for |
|---|---|---|
| Paper | `#F7F3EA` | Page background, site and app. Also the text colour on the one dark surface |
| Card | `#FFFFFF` | Cards, sheets, the tab bar |
| Parchi | `#FBF7EC` | Only the parchi itself (the slip with ruled lines) |
| Sunken | `#F1EBDF` | Chips, table headers, input fields, an empty tick circle |
| Line | `#E8E0CF` | Hairlines, ruled lines on the parchi, card borders |
| Line strong | `#D9CFBA` | Input borders, the faded 0 in 1-0-1. Never used for text that has to be read |
| Ink | `#1D1A15` | Main text. Also the only dark surface: the phone frame and the "under the hood" panel on laptop |
| Ink 2 | `#4B4439` | Secondary text |
| Ink 3 | `#6F6658` | Labels, hints, dates. Replaces `#7C7364`, which is 4.2:1 on Paper and too faint for older eyes. This one is 5.1:1 |
| Stamp red | `#C23B22` | The one accent: main buttons, ℞, the जाँचा stamp, the active tab, the kicker text on the site. White text on it is 5.3:1 |
| Stamp dark | `#9E2C17` | Pressed state, and red text on Stamp soft |
| Stamp soft | `#FBE7E1` | Icon backgrounds on the action cards and demo buttons |
| Pen blue | `#1F47A3` | Only the doctor's own words: the handwriting, the 1s in 1-0-1, the circled next-visit date. Never a button or a tile |
| Pen soft | `#E6ECF8` | Background of a "general info, not from your doctor" answer |
| Green | `#1D7A52` | Taken, yes, an answer from the prescription. Text on Green soft uses `#155C3D` |
| Green soft | `#E0F1E8` | Ticked dose, the "from your prescription" label |
| Amber | `#A35F00` | Needs checking: unsure medicine name, noisy audio, missed dose. Icons and borders only. Amber text uses `#6B4000` |
| Amber soft | `#FBEFD5` | Background of a warning |
| Highlight | `#FFD640` at 35% | The "now" column in today's chart, and the scan line. Nothing else |
| Margin | `#E6AA9C` | The red margin line on the parchi. Nothing else |

What I'm removing:

- **The dark hero** (`#15120E`, its red and blue glows, the noise texture) and everything that only exists because of it: light text `#F4ECDC`/`#EFE6D4`, the periwinkle `#9DB8FF` on "अब सुन लीजिए", the salmon kickers `#FF9A80`/`#FF8A70`, and the mint `#7EE0AE` in the run log. Right now the site starts dark and then switches to cream, so it looks like two different products. The hero moves onto Paper.
- **The four tile colours** on the home screen: orange `#F0A03C`/`#D07A12` and the gradient tints `#E2553A`, `#2F9A6C`, `#3A64C4`. Four loud colours fight the red stamp. A blue tile also teaches people that blue means "button", when on the parchi blue means "the doctor wrote this".
- **The sky** (about 20 colours for dawn, day, dusk and night, from `#FFCF9E` to `#121A3F`). The navy night sky is the single biggest thing on the home screen, and it's off-palette. The greeting stays. The time of day shows as a small sun or moon icon in Ink 2.
- **The time-of-day washes** on the "medicine now" card (`#FFF3CF`, `#E3F1FC`, `#E6E4FB`). "Now" is shown with Highlight, the same as in the chart.
- **The purple** `#6A3FB5` on "टेस्ट करवाने हैं". It becomes Ink 2 with its icon.
- **The one-off greys and browns**: `#B9B0A0`, `#D3C7AC`, `#BFB39A`, `#CFC3A6` fold into Line strong or Ink 3, and the answer text colours `#7A1D0C`/`#16306E` become Ink.
- **Coloured glows** under buttons (red under the hero button, green under the mic, a coloured shadow under each tile). See shadows below.

That takes the CSS from about 70 hex values and 59 rgba values down to the 20 above.

### 3. Type

- **Devanagari: Mukta** for everything you read or tap: body, labels, buttons, medicine details. It stays clear at small sizes on cheap phone screens. **Tiro Devanagari Hindi** only for display: the hero headline, screen titles and the greeting.
- **Latin: Mukta** too. Medicine names are in English letters in the middle of Hindi lines, and Mukta's Latin is drawn to match its Devanagari, so "Metformin 500 mg" sits at the same height and weight as the Hindi around it. The English section titles on the site use Tiro's Latin so they match the Hindi headline.
- **Kalam** (handwriting) only for the doctor's own words: the handwriting on the parchi in Pen blue, and the sticker band, which is made of things doctors actually say and write ("1-0-1", "khaali pet", "15 din baad dikhana"). The hero's second line is in Kalam now; that goes.
- Three weights only: 400, 600, 800. Now there are six: 500 and 900 are used once each and go, and the 17 uses of 700 become 600 or 800.

| Role | Face | Site (laptop) | App (phone) |
|---|---|---|---|
| Headline | Tiro 400 | 72px / 1.05 (clamp 56–80) | Greeting 34px / 1.1 |
| Section / screen title | Tiro 400 | 44px / 1.15 | 30px / 1.2 |
| Card title, medicine name | Mukta 800 | 22px / 1.25 | 22px / 1.25 |
| Body | Mukta 400 | 19px / 1.55, intro line 21px | 19px / 1.5 |
| Label, meta, button text | Mukta 600 (buttons 800) | 15px | 15px |
| Kicker (Latin only, caps) | Mukta 800, 1.5px tracking | 13px | not used |

Nothing in the app goes below 15px. Now 26 rules in the stylesheet use 11 to 13px (stamp text, tags, tab labels, the laptop panel). The app ones move up to 15, and the laptop panel keeps 13 as its floor. One exception: the date inside the round जाँचा stamp stays at 13px, because it's part of the stamp drawing and a bigger date runs out of the circle. There are 34 different font sizes now, and this table has 9.

### 4. Spacing, shape, shadow

- **Spacing**, on a base of 4: `4 · 8 · 12 · 16 · 24 · 32 · 48 · 72`.
  - 4 and 8: inside chips, and between an icon and its text.
  - 12: between items in a list, and between the action cards.
  - 16: padding inside cards, and the screen's side margin on the phone. Now it's 18.
  - 24: between blocks on one screen.
  - 32: between groups on a screen, and padding inside the site's cards.
  - 48: the site's side gutters.
  - 72: between sections on the site. Now it's 120, which is part of why the demo is so far down.
- **Radius**, three values.
  - 8: paper things only (the parchi, the slips, the photo of the prescription). Paper has small corners.
  - 16: everything else that's a box: cards, action cards, buttons, inputs, sheets, the run log.
  - Round (999 / 50%): pills, chips, tick circles, the mic, the tab bar's + button.
  - The phone frame on laptop keeps its own radius, because it's drawing a physical phone. Now there are 27 different radii.
- **Shadow**, one level: `0 1px 2px rgba(29,26,21,.06), 0 8px 24px -12px rgba(29,26,21,.22)`.
  - It goes on anything that sits above the page: cards, slips, action cards, the sheet, the answer card.
  - Buttons inside a card get no shadow. Borders are 1.5px Line, not inset shadows.
  - The phone frame is the only exception.

### 5. The four action cards (Record, Prescription photo, Ask, Identify)

All four are white cards: radius 16, the one shadow, the same size in a 2×2 grid with 12 between them. Red is the only colour. You tell them apart by these, in this order:

1. **Shape of the icon.** The icon is 36px, up from 23, so the silhouette reads from arm's length: a mic, a sheet of paper, a speech bubble, a tablet strip. It sits in a 56px Stamp soft circle, in Stamp red.
2. **One big word.** रिकॉर्ड / पर्ची फ़ोटो / पूछो / पहचानो, in Mukta 800 22px Ink. Under it, one 15px line in Ink 3 saying what it's for, as now.
3. **Fill.** Record is the one filled card: Stamp red background, white icon circle, white text, because recording the doctor is how everything starts. The other three are white.
4. **A small motif in the corner, drawn in Line** (it replaces the white blob). A few waveform bars on Record, three ruled lines on Photo, a bubble tail on Ask, a row of blister dots on Identify. It's quiet, but it repeats the icon's idea, so the card can be told apart even at a glance from the side.
5. **Same place every time.** The order never changes. Ask and Identify sit in the same order as in the tab bar.

### 6. Page structure

The order after trimming:

1. **Nav.** The brand on the left, one "Try it" button (Stamp red) on the right. "How it works" and "Safety" links go, since those sections are gone or right below.
2. **Hero, on Paper, about 560px tall instead of full screen.**
   - Left: the headline "पर्ची पढ़ नहीं पाते? अब सुन लीजिए।" with the second line in Stamp red Tiro, not blue handwriting.
   - Then one sentence in English and the "Try the live demo" button.
   - Right: the messy prescription photo turning into the clean parchi.
3. **The sticker band stays**: the tilted Stamp red band of doctor's phrases in Kalam, drifting slowly. It's the one thing that stops the page looking like a template. Its tilt makes it wider than the page, so it sits inside a wrapper with `overflow: clip` instead of spilling out and causing a sideways scrollbar.
4. **How it works, as one strip, about 120px.** Three steps in a row, no cards: ① Record or photograph → ② a clear parchi, read aloud in Hindi → ③ ask later or show a tablet strip. There is an icon and one line each, with hairlines above and below.
5. **Demo.**
   - Left: the four "try it" buttons with their sample links, and under them the "under the hood" panel (Ink, the only dark block, with the 6 pipeline steps and the live log).
   - Right: the phone, sticky.
   - The "Live demo / Try it here" heading block goes. The strip above already leads into it.
   - **One safety line under the demo**, in body type (Mukta 19px, Ink 2, with a small shield-style icon in Stamp red): *"It never replaces the doctor, and it never changes the doctor's plan."* A health judge looks for that, and not everyone scrolls as far as the demo, so the same promise is also the last clause of the hero sentence.
6. **Footer.** One line: name, one sentence, GitHub link.

What goes:

- The Accuracy section, already hidden: I don't show numbers on the page. They stay in the README.
- The Safety section's three cards. They become the one line under the demo. The demo also shows them live: the "BP ki goli double kar doon?" sample is refused on the spot, and an unsure name brings up the "Kya ye dawai thi?" picker. The full list stays in the README under "When things go wrong".

The result: the phone moves from about 2,460px down the page now to about 720px, so its top is visible on the first screen at 1440×900.

**Widths.** It has to hold at 390, 820, 1000 and 1280 (and everything in between), with no sideways scrollbar at any width.

- **The landing part never disappears.** Now it is hidden below 1024px, so a judge who opens the link on a phone or tablet never sees what the product is. At every width the order is the same: nav, hero, band, how it works, demo, safety line, footer.
- **1000px and up:** demo buttons and the panel on the left, the phone frame on the right.
- **Below 1000px:** everything stacks. The phone frame is shown centred down to 760px. Below that there's no frame and the app itself is the demo section, full width.
- **The app column and its tab bar are the same width.** Now, on a tablet, the app is 480px wide while its tab bar stretches across the whole screen. The tab bar belongs to the app column, and it only shows while the app is on screen, not over the hero.
- **Installed on a phone (opened from the home screen), only the app shows.** The patient never sees the landing part.

### 7. The first ten seconds, with no click (laptop, 1440×900)

- **0 s.** Everything above the fold is there on the first paint.
  - Paper background, the headline, the sentence and the button are all visible. No fade-in or slide-up on hero text. Now the hero rises in over about a second, and every section below waits for scroll.
  - On the right, the clean parchi is **already filled in**: Telma 40 1-0-0, Glycomet GP 1 1-0-1, Pan 40, Dolo 650 SOS, and next visit in 15 days. Now its rows are invisible until about 2.5 s into the loop, so the first thing a judge sees is a blank card.
  - Under the hero, the sticker band. Below the fold line, the how-it-works strip and the top of the phone, showing "अभी लेनी है" with a medicine (the sample parchi is always there).
- **1–3 s.** A thin Highlight line scans down the messy photo on the left.
- **3–5 s.** On the clean parchi, the rows light up one after another (Highlight behind the row). A small dark pill under it shows a speaker icon with "Telma 40, सुबह एक गोली…". That's the "it reads it out to you" moment, shown silently: nothing autoplays.
- **5.5 s.** The red जाँचा stamp thumps onto the parchi.
- **6–10 s.** It holds still, so it can be read. The loop restarts at 10 s from the filled state and never goes blank.
- **One click to hear it.** Next to the parchi there's one obvious button: a speaker icon and "सुनिए / Hear it", Stamp red, pill-shaped, 48px tall. One click reads that parchi aloud in Hindi, the same voice the app uses. A second click stops it. Nothing plays until someone clicks.
- **Nothing else moves** except the sticker band's slow drift. No glowing button, no banners. The install card, key banner and reminders never show on the laptop at load.
- With "reduce motion" turned on, all of it is the filled parchi with the stamp and a still band.

On the phone, for the patient, the first ten seconds are just the home screen standing still:

1. The greeting with today's date and a small sun or moon.
2. The "अभी लेनी है" card with the medicine name, dose and food, and one big empty circle to tick.
3. The four action cards.

The only thing that moves is the tick circle when you press it.

