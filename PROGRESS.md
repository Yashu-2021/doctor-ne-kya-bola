# Progress

## Design pass (branch `hero-fixes`, local only, not deployed)

Stack: FastAPI in Docker serving a plain HTML, CSS and JS page (no build step, no npm), calling the Gemini API.

### What changed

- **Hero.** The photo-to-parchi animation is replaced by the real 10-second doctor's voice note (`static/demo/doctor-voice.ogg`) and the parchi it becomes. Its waveform bars are in the HTML (72 peaks of the clip), and JS redraws them once from the decoded clip. The finished parchi is plain HTML, so it is there on first paint. JS only replays it: the waveform fills red, the rows stamp in, then the जाँचा stamp, then the next visit, and it holds for 3 s before looping. One red "Hear it" button plays the clip; nothing plays before a press. Headline is `clamp(40px, 6.4vw, 84px)`, line-height 1.0.
- **The hero parchi matches the clip.** It shows what the clip says (Telma 40, Ecosprin 75, Rosuvastatin 10, "तीनों लगातार चलेंगी", 1 महीने बाद), not the photo sample's Telma / Glycomet GP / Pan / Dolo, because a judge who presses "Hear it" would otherwise hear different medicines from the ones on screen.
- **`doctor-voice.m4a`** is the same clip in AAC, a second `<source>` for Safari on older iPhones that can't play Ogg.
- **Red** outside the phone is only the "Hear it" button, the waveform and the stamp (plus the live dot in Under the hood). The nav button, demo buttons and sample links, how-it-works numbers, safety icon and sticker band are Ink now.
- **How it works**: three numbered steps with hairlines, no cards or icons.
- **Sticker band**: a still Ink strip, ends faded with a mask, wrapper clipped. No marquee.
- **Under the hood**: Ink card, radius 20, mono 13–14px, red hairline, one red live dot. It shows the pipeline steps and the latest request only: what ran, model, latency, name check. On load it shows the saved run of the hero clip.
- **One latency figure**: only Under the hood shows one, and it is `meta.ms` from the server, the same number the app shows on an unconfirmed parchi. The hero's hardcoded "2.2 s" is gone. A saved answer used after a failed live request now shows the time that run really took and is labelled "saved run" (before, it showed 0).
- **Phone mockup**: the app scrolls inside its own screen and the tab bar is the strip under it, so it never covers a tile or card and never floats over the page. The app has bottom padding of the bar height + 16px. The notch room is on the sticky top bar, so nothing scrolls into view above it.
- **Entrances**: each section below the hero rises 12px and fades in once (560ms, 60ms stagger). Only transform and opacity. Off with reduced motion or with no JS (a 3 s failsafe in `<head>` shows everything if app.js never runs).
- **DESIGN.md** updated to match (§2 Palette, Kalam rule, §6 page structure, §7 first ten seconds).

### Acceptance (checked on local Docker, http://localhost:8001, headless Chrome)

| Check | Result |
|---|---|
| No horizontal scroll at 390, 820, 1000, 1280 (also 320, 360, 430, 600, 759, 760, 999, 1199, 1920) | Pass: overflow 0 at every width |
| Hero parchi filled on first paint at 390, 820, 1000, 1280 (0.4 s after load) | Pass: all rows and the stamp at full opacity |
| Headline readable | Pass: 40px at 390, 52px at 820, 64px at 1000, 82px at 1280 |
| Tab bar inside the phone only | Pass: tab bar width = app width (390 at 390, 386 inside the frame at 820/1000/1280); app content ends 94px above the bar when scrolled to the end |
| Sequence plays on press | Pass: after press, audio at 2.57 s and waveform at 25%; button shows "Playing" |
| Loops cleanly | Pass: on end, all rows back, button back to "Hear it", holds 3 s, then the silent replay starts again |
| Audio only on press | Pass: on load the audio is paused at 0 s and `preload="none"` |
| JS off | Pass: complete parchi, stamp visible, every section visible |
| Audio missing | Pass: the parchi stays complete; pressing "Hear it" shows "The sound could not load here…" |
| prefers-reduced-motion | Pass: nothing hidden, waveform still, every section visible; "Hear it" still plays sound |
| No console errors | Pass: none during a click-through at 390, 820, 1280 (tabs, language, Hear it on/off, ask sample) |
| Samples still use local `/static/demo/fallback-*.json` | Pass: with `/api/visit-photo` blocked, the photo sample showed Telma 40, Glycomet GP 1, Pan 40, Dolo 650 from `fallback-photo.json`, labelled "saved run", 3.4 s |

Screenshots: `~/Downloads/dnkb-step3-screens/` (first paint and full page at each width).

Not checked: a real iPhone (Safari audio playback) and Firefox.
