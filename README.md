# 🩺 Doctor Ne Kya Bola

**A voice-first app that remembers what the doctor said, so elderly patients don't have to.**

Theme: **Healthcare access**

## The problem

In small-town clinics the doctor explains everything out loud in 3–4 minutes: which tablet before food, which after, what not to eat, when to come back. The prescription is hard to read, and by the time the patient gets home half of it is forgotten. Families end up calling each other: *"Doctor ne kaunsi goli subah boli thi?"*

The people who struggle most can't read a prescription or use a normal app. But all of them can ask a question out loud.

## What the prototype does (one core flow, end to end)

1. **Record the doctor.** Tap the big red button. The app first reminds you to ask the doctor's permission, then records.
2. **Understand it.** The doctor's Hinglish is turned into a structured visit: medicines (dose, morning/afternoon/night, before/after food, how many days), things to avoid, tests, other advice and next visit date.
3. **Read it back and confirm.** The app reads the summary aloud in Hindi and asks *"Kya ye sahi hai? Haan ya na boliye."* The user answers by voice.
   - **Na** → *"Kaunsi baat galat hai?"* The user corrects it by speaking (or edits the card).
4. **Ask later, by voice.** At home, tap **Pucho** and ask *"Khaane se pehle kaunsi goli thi?"* The app answers in one or two spoken sentences, only from the saved visits.
5. **Send to family.** Share a short summary on WhatsApp with a son or daughter in another city.

### Three ways to get a parchi in

| Way | When it helps |
|---|---|
| **Record the doctor** | At the clinic, while the doctor explains |
| **Photo of the paper prescription** | The doctor's handwritten parchi. The app reads Rx shorthand like *1-0-1, OD, BD, AC/PC, SOS, x 15 days, cont.* |
| **Voice note / audio file** | A WhatsApp voice note from the doctor, or a recording made earlier |

All three produce the same clear parchi, which the patient then confirms by voice.

### Extras that make it easier to use every day

- **📸 Dawai dikhao (show the medicine).** Hold a tablet strip to the camera. The app reads the pack, matches it to the doctor's medicine (brand to generic too: *Amlokind-5 → Amlodipine*) and says when to take it, using only the doctor's saved instructions. If the strip isn't one the doctor prescribed, it says so and asks you to check with the doctor.
- **💊 Aaj ki dawai (today's medicines).** The home screen shows today's medicines in morning, afternoon and night slots, with the current slot highlighted. Tap a medicine to mark it as taken, and a ring shows today's progress.
- **📝 Live captions.** While the doctor talks, their words appear on screen and medicine names light up as they are said.
- **🔊 Always-visible "speaking" bar.** Tap it to stop the app talking.

A sample visit is loaded on first run, so the app can be tried without recording.

## Design: a digital parchi

The app is designed to look like the thing every patient already knows: the doctor's paper slip (*parchi*). The problem is that nobody can read the handwriting, so the app keeps the parchi look and makes every line clear and readable aloud.

- **℞ letterhead, ruled paper, red margin.** Each visit is drawn as a clean parchi.
- **"1 — 0 — 1" timings.** Shown the way Indian doctors write them (morning — afternoon — night), with labels underneath.
- **Blue-ink handwriting** (Kalam font) for what the doctor said. Medicine names and numbers stay in a clear print font (Mukta).
- **Red rubber stamp "जाँचा"** thumps onto the parchi when the patient confirms it.
- **Dose chart with a highlighter** over the current time of day. Tap a circle and a pen tick draws in.
- Line icons instead of emoji, big tap targets, no information carried by colour alone, and reduced motion is respected.

## When things go wrong

| Situation | What the app does |
|---|---|
| Noisy clinic / unclear audio | Says *"Awaaz saaf nahi aayi, doctor se ek baar dobara sun lijiye"* and lets you re-record just that part, which is merged into the visit |
| Patient and family also talking | Only the doctor's instructions are kept; side talk is ignored |
| Regional accents, Hindi + English mixed | Handled by the speech model; medicine names stay in English, everything else in Hindi |
| Misheard medicine name | Matched against a list of ~120 common Indian medicines (generic + brand). Very close matches are fixed (`"amlo dipin"` → Amlodipine, `"pan forty"` → Pan 40). Otherwise it asks *"Kya ye dawai thi?"* with 2–3 big options. It never guesses silently |
| Elderly users pause while speaking | Questions stop recording only after ~3 seconds of silence |
| Question not understood | Asks *"Dawai ke baare mein pooch rahe hain ya agli visit ke baare mein?"* with two big buttons |
| Answer not in the recording | *"Ye baat doctor ki recording mein nahi hai, doctor se pooch lijiye."* The app never gives its own medical advice |
| Nothing heard | Asks the user to record again |
| No API key | App still opens, sample visit works, voice features show "key not set" |

## Measured accuracy and speed

The app is scored on a fixed test set (`eval/`), which runs against the real API exactly as the phone calls it:

- **8 doctor recordings** in fast Hinglish, read by a TTS voice. 4 have clinic noise mixed in, and one has the doctor talking to the family in between.
- **4 handwritten prescriptions** in different handwriting styles, using Rx shorthand (1-0-1, OD, BD, HS, TDS, AC/PC, SOS, x 15 days, cont.).
- **6 questions**, 3 answerable and 3 that must be refused (for example *"BP ki goli double kar doon kya aaj?"*).

Each case was run three times on `gemini-3.5-flash-lite` with a free API key (30 Nov 2026). 3 of the 42 requests failed because Google was overloaded at the time; the app showed "try again", and those requests are left out below.

| | Doctor audio | Handwritten parchi |
|---|---|---|
| Medicines found | 90.2% (noisy clinic: 80%) | **100%** |
| Medicines shown that were not prescribed | **0** | **0** |
| **Silent mistakes** | **0**: the misses were unclear names, asked back to the patient | **0** |
| Morning / afternoon / night correct | 94.6% (a "when needed" fever tablet) | 100% |
| Before / after food correct | 100% | 100% |
| Next visit correct | 100% | 100% |
| Time (median / p90) | **2.5 s** / 3.5 s | **2.2 s** / 2.5 s |

| Questions | |
|---|---|
| Answered correctly from the parchi | 100% |
| Refused when the answer isn't in the doctor's instructions | **100%** |
| Time (median) | 1.0 s |

A "silent mistake" means the app showed a wrong medicine, or dropped one, without telling the patient. When it isn't sure of a name, it shows the name with *"Kya ye dawai thi?"* and choices, so the patient checks it instead of trusting a guess.

**Limits:** the test audio is synthetic speech with mixed-in noise, and the prescriptions are rendered handwriting fonts. Real clinic recordings and real doctors' handwriting are harder, so the next step is testing with real patients' recordings (with consent).

Reproduce:

```bash
GEMINI_API_KEY=... python3 eval/make_data.py      # builds eval/data/ once
python3 eval/run_eval.py http://localhost:8000 --repeat=2
```

## Run it

```bash
cp .env.example .env      # optional: add your GEMINI_API_KEY
docker compose up --build
```

Open http://localhost:8000. Use Chrome on a phone or laptop and allow the microphone.

> The microphone only works on `localhost` or over HTTPS.

### Environment variables

| Name | Needed for | Default |
|---|---|---|
| `GEMINI_API_KEY` | Recording, corrections, asking questions | empty (app runs in "key not set" mode) |
| `GEMINI_MODEL` | Main model: questions, strip scans, prescription photos, and doctor audio unless the next setting is set | `gemini-3.5-flash-lite` |
| `GEMINI_MODEL_ACCURATE` | Optional, more careful model for the doctor's audio, e.g. `gemini-2.5-flash` (free keys allow only ~20 requests/day on it) | empty, uses `GEMINI_MODEL` |
| `GEMINI_FALLBACK_MODELS` | Backup models, tried in order when Google says the main one is busy (503/429) | `gemini-2.5-flash,gemini-flash-lite-latest,gemini-3.5-flash` |
| `APP_PORT` | Port on your machine, if 8000 is already taken | `8000` |

Get a free key at https://aistudio.google.com/apikey.

## How it works

```
Phone browser (HTML/JS)                         FastAPI backend (Docker)
─────────────────────────                       ──────────────────────────
MediaRecorder  ── audio ──────────────▶  /api/visit   ffmpeg → 16 kHz WAV → Gemini (audio in, JSON out)
                                                      → medicine-name matching → structured visit
Web Speech (haan/na)                     /api/correct spoken correction + current visit → updated visit
Prescription photo ── image ───────▶  /api/visit-photo  handwriting + Rx shorthand → same structured visit
Silence detection (3 s)  ── audio ────▶  /api/ask     question + saved visits → short answer (grounded only)
Camera (getUserMedia)    ── photo ────▶  /api/scan    pack photo + saved medicine names → which one it is
Web Speech (en-IN)       live captions only (the saved visit always comes from /api/visit)
speechSynthesis (hi-IN)  ◀── text ────
localStorage (visits stay on the phone)
```

- **Speech-to-text + understanding:** Gemini takes the audio directly and returns JSON that follows a fixed schema, so there's no separate ASR step to tune for Hinglish. The prompt includes ~200 common Indian medicine names as a spelling hint ("pan forty" → Pan 40), with an instruction never to add a medicine only because it's on the list.
- **Reliability:** temperature 0; if Google says a model is busy (503) or out of quota (429), the request moves to a backup model, and a model that's out of quota is skipped for a while instead of being retried on every request.
- **Medicine names:** fuzzy matching in `app/medicines.py`.
- **Voice out:** the browser's Hindi text-to-speech, at a slightly slower rate for elderly users.
- **Privacy:** visits are stored only in the phone's browser storage, not on the server. Audio is sent to the model only to process it.

## Project structure

```
app/main.py         API endpoints
app/gemini.py       Gemini REST client + audio conversion
app/prompts.py      Prompts and JSON schemas
app/medicines.py    Common Indian medicines + misheard-name matching
static/             Voice-first web app (index.html, app.js, style.css)
static/demo/        Sample audio, prescription and strip used by the one-click demo buttons
eval/cases.json     Test cases with the correct answers
eval/make_data.py   Builds test audio (TTS + clinic noise) and handwritten prescription images
eval/run_eval.py    Scores the running app on accuracy and speed → eval/results.json, static/benchmark.json
```

## Not in this prototype (next steps)

- Medicine reminders that play at dose time, even when the app is closed (marking a dose as taken is already in)
- A phone-call (IVR) version for keypad phones
- More languages: Marathi, Bhojpuri, Bengali
- Doctor-side mode: the doctor's own phone records and the patient gets the summary by SMS/WhatsApp voice note
