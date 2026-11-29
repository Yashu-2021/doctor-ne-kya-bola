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

A sample visit is loaded on first run, so the app can be tried without recording.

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
| `GEMINI_MODEL` | Which Gemini model to use | `gemini-2.5-flash` |

Get a free key at https://aistudio.google.com/apikey.

## How it works

```
Phone browser (HTML/JS)                         FastAPI backend (Docker)
─────────────────────────                       ──────────────────────────
MediaRecorder  ── audio ──────────────▶  /api/visit   ffmpeg → 16 kHz WAV → Gemini (audio in, JSON out)
                                                      → medicine-name matching → structured visit
Web Speech (haan/na)                     /api/correct spoken correction + current visit → updated visit
Silence detection (3 s)  ── audio ────▶  /api/ask     question + saved visits → short answer (grounded only)
speechSynthesis (hi-IN)  ◀── text ────
localStorage (visits stay on the phone)
```

- **Speech-to-text + understanding:** Gemini takes the audio directly and returns JSON that follows a fixed schema, so there's no separate ASR step to tune for Hinglish.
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
```

## Not in this prototype (next steps)

- Medicine reminders that play at dose time ("le li" to mark done)
- A phone-call (IVR) version for keypad phones
- More languages: Marathi, Bhojpuri, Bengali
- Doctor-side mode: the doctor's own phone records and the patient gets the summary by SMS/WhatsApp voice note
