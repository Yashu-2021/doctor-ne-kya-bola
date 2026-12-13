# Design

The parchi is something every patient already knows, so the app keeps that look and just makes it readable: ruled paper, a ℞ at the top, timings as 1 — 0 — 1, the doctor's words in blue "handwriting", and a red जाँचा stamp when you confirm it. Medicine names and numbers stay in a plain print font, because a handwritten "1" looks too much like "।".

Everything else is kept quiet so the parchi stands out: big text, big buttons, a bottom bar like the apps people already use (WhatsApp, PhonePe), and one main thing per screen.

The website and the app are separate pages. A phone opens straight into the app. On a laptop, the site explains the product in three pages (home, how it works, privacy and safety), and "Open the app" shows the app on its own, inside a phone frame.

## Direction (Dec 2026)

This is the plan for the next pass on the site and the app. Where it says "now", that is what the site looked like before this pass.

### 1. How it should feel

It should feel like a good parchi from a doctor you trust: warm paper, dark ink, one red stamp, and nothing in a hurry. An elderly patient in a small town opens it and sees the medicine they have to take now, in big Hindi letters, with one round button to say they took it. No colour asks for attention unless something needs doing. Someone who looks for ten seconds should see one thing happen without clicking: an unreadable handwritten prescription turns into a clear Hindi one that gets read aloud and stamped. Right below it is the real app on a phone, already showing a medicine. Both of them should come away thinking it's calm, it's for someone's grandmother, and it works.

### 2. Palette

One palette for the site and the app. Red is the only accent. Blue, green and amber each mean one thing and appear only when that thing is true, and only inside the app. The site around the phone is Paper and Ink, plus red in three places (see §6).

| Name | Hex | Used for |
|---|---|---|
| Paper | `#F7F3EA` | Page background, site and app. Also the text colour on the one dark surface |
| Card | `#FFFFFF` | Cards, sheets, the tab bar |
| Parchi | `#FBF7EC` | Only the parchi itself (the slip with ruled lines) |
| Sunken | `#F1EBDF` | Chips, table headers, input fields, an empty tick circle |
| Line | `#E8E0CF` | Hairlines, ruled lines on the parchi, card borders |
| Line strong | `#D9CFBA` | Input borders, the faded 0 in 1-0-1. Never used for text that has to be read |
| Ink | `#1D1A15` | Main text. Also the only dark surface: the phone frame on laptop |
| Ink 2 | `#4B4439` | Secondary text |
| Ink 3 | `#6F6658` | Labels, hints, dates. Replaces `#7C7364`, which is 4.2:1 on Paper and too faint for older eyes. This one is 5.1:1 |
| Stamp red | `#C23B22` | The one accent: main buttons, ℞, the जाँचा stamp, the active tab, the kicker text on the site. White text on it is 5.3:1 |
| Stamp dark | `#9E2C17` | Pressed state, and red text on Stamp soft |
| Stamp soft | `#FBE7E1` | Icon backgrounds on the action cards and try buttons |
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
- **Kalam** (handwriting) only for handwriting inside a parchi: the doctor's own words, like "तीनों लगातार चलेंगी" on the hero parchi and the notes in the app. The sticker band is set in Mukta.
- Three weights only: 400, 600, 800. Now there are six: 500 and 900 are used once each and go, and the 17 uses of 700 become 600 or 800.

| Role | Face | Site (laptop) | App (phone) |
|---|---|---|---|
| Headline | Tiro 400 | 72px / 1.05 (clamp 56–80) | Greeting 34px / 1.1 |
| Section / screen title | Tiro 400 | 44px / 1.15 | 30px / 1.2 |
| Card title, medicine name | Mukta 800 | 22px / 1.25 | 22px / 1.25 |
| Body | Mukta 400 | 19px / 1.55, intro line 21px | 19px / 1.5 |
| Label, meta, button text | Mukta 600 (buttons 800) | 15px | 15px |
| Kicker (Latin only, caps) | Mukta 800, 1.5px tracking | 13px | not used |

Nothing in the app goes below 15px. Now 26 rules in the stylesheet use 11 to 13px (stamp text, tags, tab labels). They move up to 15. One exception: the date inside the round जाँचा stamp stays at 13px, because it's part of the stamp drawing and a bigger date runs out of the circle. There are 34 different font sizes now, and this table has 9.

### 4. Spacing, shape, shadow

- **Spacing**, on a base of 4: `4 · 8 · 12 · 16 · 24 · 32 · 48 · 72`.
  - 4 and 8: inside chips, and between an icon and its text.
  - 12: between items in a list, and between the action cards.
  - 16: padding inside cards, and the screen's side margin on the phone. Now it's 18.
  - 24: between blocks on one screen.
  - 32: between groups on a screen, and padding inside the site's cards.
  - 48: the site's side gutters.
  - 72: between sections on the site. Now it's 120, which is part of why the try section is so far down.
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

Four addresses, one job each:

- **`/` Home.** Nav (brand; "How it works", "Privacy and safety"; an "Open the app" outline button). The hero: headline in Tiro, one English sentence, the 10-second voice note and the parchi it becomes, a red "Hear it" button and an "Open the app →" link. Three numbered steps between hairlines. "What it does": six features, each an icon in a white circle, a bold line and one sentence, three across on a laptop. An "Open the app" button. The safety line. Footer with the same links.
- **`/how` How it works.** One idea per block, each next to a real screen from the app at phone size: the two ways in (photo: what to take; recording: why and how), the parchi and the yes/no check, the name question, the day after, asking in your own words. Text and screen swap sides from block to block; on a phone the screen comes under its text.
- **`/privacy` Privacy and safety.** Your data, safety, and what it does not do yet, as plain lists.
- **`/app` The app.** Only the app. On a laptop it sits centred in the phone frame, with "← Doctor Ne Kya Bola" at the top left to go back.

**Red, outside the phone.** At most three places on a screen: the "Hear it" or "Open the app" button, the waveform as it plays, and the जाँचा stamp on the parchi. Inside the phone the app keeps its own colours (Pen blue, Green, Amber), because there they mean something.

**Widths.** Every page holds at 390, 820, 1000 and 1280 with no sideways scrollbar.

- **Below 760px**, `/` is the app itself, full screen with no frame, the same as the installed app. `/how` and `/privacy` still open as pages, with only "Open the app" in the nav.
- **760px and up**, `/app` shows the phone frame. The app column and its tab bar are the same width, and the tab bar is the last strip of the phone's own screen.
- **Installed on a phone**, only the app shows.

**Inside the app.** The home screen holds what the patient needs today and nothing that repeats the tab bar. With no parchi yet, it shows two buttons, "डॉक्टर की बात रिकॉर्ड करें" and "पर्ची की फ़ोटो लें", and a link for a voice note. After that: what to take now, reminders, the latest parchi, today's chart. Every Hindi label uses the respectful form (करें, भेजें, पूछें), the same on every screen.

### 7. The first ten seconds (laptop, 1440×900)

- **0 s, first paint.** The headline, the sentence, the waveform and the **finished parchi** are all there. The parchi is plain HTML and says exactly what the clip says, the same as the app's own result for that clip: Telma 40 1-0-0, Ecosprin 75 0-1-0 after food, Rosuvastatin 10 0-0-1, all लगातार, the जाँचा stamp and "दोबारा दिखाना: 1 महीने बाद". With no JavaScript, no audio or no network, this is what stays.
- **When the hero is on screen,** after 2 s on the finished parchi, the visit replays **silently**: it resets in one frame to the pencil state (rows not reached yet at 50%, never lower), builds in about 4 s (rows, then the stamp pressing in, then the next visit) while the waveform fills red, then holds the finished parchi fully for 6 s, and again. So the finished card is what a visitor sees most of the time. The times are a pace, not word timing, and the copy never claims they line up with words. When the hero scrolls away it stops on the finished parchi.
- **"Hear it".** Sound starts only inside this button's click, never on load and never from anything else: if the audio element is ever started some other way, it is paused at once. One press restarts the sequence on the audio's own clock (rows at about 1.2, 3.4 and 5.6 s, stamp 7.8 s, next visit 9.0 s), followed by the same 6 s hold, and the button shows "Playing · tap to stop"; a second press stops it. If the sound can't load, one line says so and the parchi stays filled. The waveform is decoded with an OfflineAudioContext, which cannot make a sound.
- **Entrances.** On the home page, each section below the hero comes in once as it enters view: a 12px rise and fade over 560ms, 60ms apart. Only transform and opacity move. There is no scroll-jacking, parallax, 3D or cursor effect.
- **Reduce motion.** Nothing moves: the finished parchi, a still waveform and every section visible. "Hear it" still plays the sound.
- The waveform bars are in the HTML, from the clip's own peaks, so they show at once. When JavaScript can, it decodes the clip once with Web Audio and redraws the same 72 peaks.

On the phone, for the patient, the first ten seconds are just the home screen standing still:

1. The greeting with today's date and a small sun or moon.
2. The "अभी लेनी है" card with the medicine name, dose and food, and one big empty circle to tick.
3. The four action cards.

The only thing that moves is the tick circle when you press it.

