# Doctor Ne Kya Bola

A Hindi, voice-first web app that keeps what the doctor said, so an elderly patient doesn't have to remember it.

Live: https://doctor-ne-kya-bola.onrender.com (the app itself is at [/app](https://doctor-ne-kya-bola.onrender.com/app); on a phone, the site opens straight into it)

## The problem

At a small-town clinic the doctor explains everything in a couple of minutes: which tablet before food, which one after, what not to eat, when to come back. The patient leaves with a handwritten parchi they often can't read, and by the time they're home half of it is gone. The clinic keeps no record of what it said.

Most of these patients can't use a normal app, but they can all talk and listen. So the app is built around speaking and listening, in Hindi.

## What it does

Two ways in, and they are different things:

- **Photo of the prescription: what to take.** The prescription as the doctor wrote it. It reads handwriting and the usual Rx shorthand: 1-0-1, OD, BD, HS, AC/PC, SOS, "x 15 days", "cont."
- **Recording of the doctor: why and how.** What the doctor said, in their own words. Record it in the clinic (the app reminds you to ask the doctor first), or upload a voice note, such as one the doctor sent on WhatsApp.

Either way you get a parchi: each medicine with its timing written the way doctors write it (1 — 0 — 1), before or after food, for how long, plus what to avoid, tests to get done and when to come back. The app reads it out in Hindi and asks *"Kya ye sahi hai?"* You say haan or na. If something is wrong you say what, and it changes that part.

After that:

- **Today:** the home screen shows what to take right now (morning, afternoon, night) with a big tick button.
- **Ask (पूछें):** ask by voice or by typing, like *"Khaane se pehle kaunsi goli thi?"*, and get a short spoken answer in the language you asked in. For everyday questions the doctor didn't cover it gives general information, marked as not from your doctor, never gives a dose, and ends with "check with the doctor or chemist first".
- **Identify (पहचानें):** hold a tablet strip up to the camera and it says which of your medicines it is and when to take it.
- **Reminders:** at each dose time the phone says it out loud and shows a notification; one tap on **ले ली** ticks it.
- Share a parchi on WhatsApp. Install it from Chrome ("Add to home screen"); saved parchis and reminders work offline.

Parchis are stored on the phone, not on the server. Audio and photos are sent to the model only to be read.

## Languages

- The screens are in Hindi or English, switched with **हिं / EN** at the top. Every parchi is written in both, so switching changes the medicines' purpose, what to avoid, tests and next visit too, and the app reads it out in that language.
- Until someone picks a language, the app starts in Hindi (English only when the phone itself is set to English outside India) and follows the language they ask their questions in.
- Questions are answered in the language they are asked in: only English gets English; Hindi, Hinglish or a mix gets Hindi.
- Any other language gets one line saying that only Hindi and English are understood for now.

## How it handles names

A wrong medicine is worse than no app, so names get the most care.

- The model never sees our medicine list, and no prompt contains a brand name. Given a list, a model tends to swap a brand it heard for a listed brand with the same salt.
- The model writes each name as it hears or reads it. Our matcher then checks it against `app/data/medicines.json` (common Indian medicines and brands, with salt, strength and aliases):
  - on the list and heard clearly: shown as is;
  - heard clearly but not on the list: shown exactly as heard, with the note *"ये नाम हमारी सूची में नहीं मिला। केमिस्ट से एक बार नाम मिला लीजिए।"* (not in our list, check with your chemist). If the model is sure which salt the brand contains, that is shown too, marked as a guess ("शायद इसमें … है"); the name itself is never changed;
  - not heard clearly (noisy audio, the model unsure, or the name missing from its own transcript): the patient is asked *"Kya ye dawai thi?"* with the heard name and up to two close names from the list.
- The matcher never replaces one name with another.
- Editing a parchi by hand does not clear these questions. Only the patient's pick does.
- An answer to a question never names a medicine still waiting for the patient's pick. It says the name is not confirmed yet and asks them to pick it first.
- When a question is about a time of day ("raat ko kaunsi goli?"), every medicine named in the answer is checked against the saved parchi. If one is not taken at that time, the answer is rebuilt from the parchi.

## Other checks

| Situation | What happens |
|---|---|
| Noisy clinic | Background noise is measured in code. When it is too loud, every name is asked. When there is no speech at all, nothing is sent to the model |
| Family talking over the doctor | Only the doctor's instructions are kept |
| "Ek mahine baad dikhana" | Treated as the next visit, not as "take this for a month" |
| 1-0-1, OD, BD, TDS, HS, SOS in the words | A small parser reads each medicine's part of the text and corrects the model's timing. If it can't tell which words belong to which medicine, it changes nothing |
| Wants to change a prescribed medicine ("BP ki goli double kar doon?") | Refuses. Only the doctor can decide that |
| Chest pain, breathlessness, fainting | Tells them to call 108 or go to hospital now, with a call button |
| Google's API busy or out of quota | Tries backup models and keys within a short time limit, then shows one plain sentence and a retry button |

## Known limitations

- **The model can hear one real brand as another.** If it writes, say, Pantocid where the doctor said Pantop, and that brand is on the list, it is shown as certain. No check after the model can see the difference, because the model's own transcript has the same name.
- **Not yet used with real clinic recordings or real doctors' handwriting.** Real noise and handwriting will be harder than what it has seen so far.
- Noise is judged by one cut-off. A recording just on the clear side of it gets no extra questions, even if a name in it was hard to hear.
- Unverified names are marked on screen but not said aloud when the parchi is read out.
- When the dose parser can't place a line, or disagrees with the model, the model's timing is kept and the screen does not say it was not checked.
- Questions are answered from unconfirmed parchis too (names still waiting for a pick are hidden, as above). Beyond that and the time-of-day check, answers are not checked in code.
- Parchis saved before English was added have Hindi text only, and show it in English mode too.
- Whether a tablet strip is "the same medicine" as a prescribed one (same salt) is decided by the model alone.
- Reminders work while the app is open or in the background; when it is fully closed they need push notifications from a server.
- Not built yet: a phone-call (IVR) version for keypad phones, languages beyond Hindi and English, and a clinic-side mode where the clinic records and the patient gets the parchi on WhatsApp.

## Run it

```bash
cp .env.template .env      # put your GEMINI_API_KEY in here
docker compose up --build
```

Open http://localhost:8000 (the app is at http://localhost:8000/app) in Chrome and allow the mic (it only works on localhost or HTTPS). Free key: https://aistudio.google.com/apikey

| Variable | What it's for | Default |
|---|---|---|
| `GEMINI_API_KEY` | Everything that uses the model | empty: the app opens and shows saved parchis only |
| `GEMINI_API_KEYS` | Backup keys, comma-separated, used when the first key's daily quota runs out | empty |
| `GEMINI_MODEL` | Main model | `gemini-3.5-flash-lite` |
| `GEMINI_MODEL_ACCURATE` | Optional slower model just for the doctor's audio, such as `gemini-2.5-flash` | empty (uses `GEMINI_MODEL`) |
| `GEMINI_FALLBACK_MODELS` | Backups when the main model is busy | `gemini-2.5-flash,gemini-flash-lite-latest,gemini-3.5-flash` |
| `MEDICINES_FILE` | A different medicine list (same schema) | `app/data/medicines.json` |
| `APP_PORT` | If 8000 is already in use | `8000` |

## The medicine list

`app/data/medicines.json` holds one entry per medicine: `brand`, `salt`, `strength`, `aliases`. Leave `salt` empty when you are not sure of it. The file is checked against `app/data/medicines.schema.json` when the server starts, and the server refuses to start on a bad file or a name that clashes with another.

## How it works

```
Phone browser (HTML/JS)                       FastAPI backend (Docker)
───────────────────────                       ─────────────────────────
mic recording ──── audio ───────────▶  /api/visit        ffmpeg → WAV → noise check → Gemini → JSON
                                                         → name check → dose parser → parchi
parchi photo ───── image ───────────▶  /api/visit-photo  handwriting + Rx shorthand → parchi
spoken correction ─ audio ──────────▶  /api/correct      changes only what was said
question ───────── audio or text ───▶  /api/ask          answers only from saved parchis
strip photo ────── image ───────────▶  /api/scan         which saved medicine is this?
browser speech: haan/na, live captions, Hindi read-aloud
parchis saved in the phone's local storage, not on the server
```

- Gemini takes the audio directly and returns JSON in a fixed schema. Temperature is 0.
- A step-by-step map of every path, rule and threshold, read from the code, is in [docs/HOW-IT-WORKS.md](docs/HOW-IT-WORKS.md).
- Design rules (palette, type, layout) are in [DESIGN.md](DESIGN.md).

```
app/main.py              API endpoints, name and noise checks, question rules
app/gemini.py            Gemini client, retries and fallbacks, audio conversion
app/prompts.py           prompts and JSON schemas
app/medicines.py         loads the medicine list, matches names
app/dose.py              dose parser (1-0-1, OD/BD, subah/raat, before/after food)
app/data/                the medicine list and its schema
static/index.html        the home page (/) and the app (/app)
static/how.html          /how, how it works, with screens from the app
static/privacy.html      /privacy, privacy and safety
static/app.js, style.css, sw.js   the app, its styles, offline and reminders
static/media/            the home page clip, and the app screens used on /how
eval/                    scripts that check names, parchis and answers against known inputs
```
