# Progress

## Design pass (branch `hero-fixes`, local only, not deployed)

Stack: FastAPI in Docker serving a plain HTML, CSS and JS page (no build step, no npm), calling the Gemini API.

### What changed

- **Hero.** The photo-to-parchi animation is replaced by the real 10-second doctor's voice note (`static/demo/doctor-voice.ogg`) and the parchi it becomes. Its waveform bars are in the HTML (72 peaks of the clip), and JS redraws them once from the decoded clip. The finished parchi is plain HTML, so it is there on first paint. JS only replays it: the waveform fills red, the rows stamp in, then the जाँचा stamp, then the next visit, and it holds for 3 s before looping. One red "Hear it" button plays the clip; nothing plays before a press. Headline is `clamp(40px, 6.4vw, 84px)`, line-height 1.0.
- **The hero parchi matches the clip and the app.** It shows what the clip says and what the app's audio sample returns for the same clip: Telma 40 1-0-0, Ecosprin 75 0-1-0 after food, Rosuvastatin 10 0-0-1, all लगातार, next visit 1 महीने बाद.
- **`doctor-voice.m4a`** is the same clip in AAC, a second `<source>` for Safari on older iPhones that can't play Ogg.
- **Red** outside the phone is only the "Hear it" button, the waveform and the stamp (plus the live dot in Under the hood). The nav button, demo buttons and sample links, how-it-works numbers, safety icon and sticker band are Ink now.
- **How it works**: three numbered steps with hairlines, no cards or icons.
- **Sticker band**: a still Ink strip, ends faded with a mask, wrapper clipped. No marquee.
- **Under the hood**: Ink card, radius 20, mono 13–14px, red hairline, one red live dot. It shows the pipeline steps and the latest request only: what ran, model, latency, name check. On load it shows the saved run of the hero clip.
- **One latency figure**: only Under the hood shows one, and it is `meta.ms` from the server, the same number the app shows on an unconfirmed parchi. The hero's hardcoded "2.2 s" is gone. A saved answer used after a failed live request now shows the time that run really took and is labelled "saved run" (before, it showed 0).
- **Phone mockup**: the app scrolls inside its own screen and the tab bar is the strip under it, so it never covers a tile or card and never floats over the page. The app has bottom padding of the bar height + 16px. The notch room is on the sticky top bar, so nothing scrolls into view above it.
- **Entrances**: each section below the hero rises 12px and fades in once (560ms, 60ms stagger). Only transform and opacity. Off with reduced motion or with no JS (a 3 s failsafe in `<head>` shows everything if app.js never runs).
- **Audio never plays on its own.** The only `play()` of the clip is inside the "Hear it" click. A guard pauses the element if anything else ever starts it. The waveform is decoded with an OfflineAudioContext (no speakers), so no AudioContext is created on load. There is no muted-then-unmuted start.
- **Same parchi in the app (server fixes).** Live runs of the clip sometimes dropped the strength ("Telma" though the transcript says "Telma 40"). The server now puts back a number that comes right after the same name in the transcript, and the "Kya ye dawai thi?" options keep the spoken strength, so picking gives "Rosuvastatin 10". A dose of "not_said" from the model is no longer shown or spoken (it showed as "not_said" on the English home screen).
- **Samples never hang on stage.** A sample request now waits at most 20 s for Google, then shows the saved answer for that sample, labelled "saved run". Before, a slow Gemini meant up to 2 minutes of spinner (seen tonight: one call took 72 s, one failed with 502).
- The hero waveform class is `vwave`, so it no longer collides with the app's `.wave` canvas on the Ask screen. The live dot in Under the hood no longer blinks.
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

| Silent on load, even with autoplay allowed | Pass: Chrome with `--autoplay-policy=no-user-gesture-required`, 25 s with no press: 0 AudioContexts, 0 `play()` calls, 0 speech, audio paused at 0 s while the waveform and rows ran their own loop. A script calling `play()` with no press was paused before any sound |
| Press / press again / press | Pass: plays from 0 with "Playing · tap to stop"; second press stops and resets; third press restarts from 0 in sync |
| App sample of the same clip gives the same parchi | Pass: 4 live runs after the fix: 3 × Telma 40, Ecosprin 75, Rosuvastatin 10, 1 महीने बाद; 1 × the third name asked, and picking "Rosuvastatin 10" gives the same parchi |

**Full stage run (Chrome 156, the stage laptop's default browser, 1440×900, live Gemini):** Hear it played and ended cleanly; photo sample 2.3 s (Telma 40, Glycomet GP 1, Pan 40, Dolo 650); audio sample 2.6 s (Telma 40, Ecosprin 75, Rosuvastatin 10); strip 1.1 s (Amlokind-5 → Amlodipine); ask 1.1 s (refused, "ask the doctor"); parchis tab and English home fine; no console errors. Screenshots of every step: `~/Downloads/dnkb-stage-run/`.

Screenshots: `~/Downloads/dnkb-step3-screens/` (first paint and full page at each width), `~/Downloads/dnkb-step4-screens/` (hero at 1280 and 390, full page at 390).

Not checked (skipped on purpose for now): a real iPhone and Firefox.

## 13 Dec: off-script reliability, visible build depth, voice pick

- **12 s budget on every model call.** One deadline across all models and keys (8 s per try at most). Past it, the app shows one sentence and a retry button. Samples go to their saved run. ffmpeg has a 10 s cap. Every request in the browser aborts at 14 s.
- **Honest failures.** Failures show a plain panel, never a spinner or a raw error. Cases: timeout, no internet, model busy, bad answer, unreadable file, no speech, and no medicine found (with what was heard or read). Buttons: retry, record again, sample, home.
- **No speech, no model call.** Silence or steady hiss measures under 5 dB, so nothing is sent. A model given silence once made up a question.
- **Dose parser (`app/dose.py`).** Reads 1-0-1, ½-0-½, OD/BD/TDS/HS/SOS, subah/dopahar/raat, "bukhar ho to", and khali pet / khane ke baad. It works on the stretch of the transcript that belongs to each medicine. It checks the model's timing and fills in gaps. An explicit 1-0-1 pattern always wins.
- **Strength said in words** ("Metformin paanch sau", "Ecosprin seventy five") is kept as 500 / 75.
- **No brand list for voice.** Given the list, the model swapped brands with the same salt: "Crocin 650" → "Dolo 650" (3 of 5 runs), "Tazloc 40" → "Telma 40". Now it writes what it hears, and our matcher (208 names) corrects the spelling or asks. Photos still get the list.
- **Pick by voice.** "Kya ye dawai thi? 1) … 2) … 3) …" is spoken. The patient answers "pehli", "doosri", the name, or "pata nahi". "Pata nahi" / "nahi pata" is never taken as a "nahi" for yes/no.
- **Under the hood** shows the latest run: the model chain with times, noise in dB, each name (exact / corrected with score / asked and why), each dose (source words → 1-0-1), what was asked and what the patient said.

### Tested with new input (local Docker, live Gemini, muted headless Chrome)

| Input | Result |
|---|---|
| My own Hindi doctor recording, 23 s, 4 medicines, through Chrome's mic (fake capture device) | Parchi 3.7 s after stop: Amlodipine 5, Metformin 500, Pantop 40, Crocin 650 (SOS), sugar test, 2 हफ्ते बाद |
| Same with heavy pink noise | 3.1 s, 12 dB. Noise turned Pantop into Pantocid, and an unclear name was asked |
| Second recording with a brand not in the list (Tazloc 40) | Asked "1) Tazloc 40 2) Betaloc 40 3) Stamlo 40". Voice answers "pehli", "pata nahi" and a mumble each did the right thing |
| Advice only, no medicine | Parchi with the advice only |
| 4 s of silence (upload and mic) | "कुछ सुनाई नहीं दिया" in 0.2 s, model not called |
| Random bytes named .ogg | "ये ऑडियो फ़ाइल खुल नहीं पाई" in 0.2 s |
| Typed prescription with Azithral, Montair LC, Ascoril syrup TDS, Pantocid AC | All four right in 2.0 s, next visit 5 दिन |
| Landscape photo as a prescription | "इस फ़ोटो में किसी दवाई का नाम नहीं पढ़ा जा सका" with the sample button, 1.2 s |
| Landscape photo as a tablet strip | "नाम साफ़ नहीं दिखा…", 1.2 s |
| Spoken questions (my recordings) through the mic | Answered from the parchi in 9.8 s, including recording time |
| Typed: French capital, gibberish, chest pain, Dolo while on Ecosprin | Not my job / unclear → follow-up / 108 / general advice that warns about Ecosprin |
| Model never answers (server pointed at a dead address) | Fail panel at 12.2 s for audio and for questions. Retry ends again at 12.2 s. Sample after a failure: saved parchi in 0.6 s |
| Network blocked | "इंटरनेट नहीं मिला" right away; sample photo from the saved run in 0.6 s |
