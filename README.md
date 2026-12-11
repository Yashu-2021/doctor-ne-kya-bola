# Doctor Ne Kya Bola

A Hindi, voice-first app that remembers what the doctor said, so elderly patients don't have to.

Built for the Scaler × Wispr Flow *Build for Bharat* hackathon, healthcare access track.

## Why

At a small-town clinic the doctor explains everything in about three minutes: which tablet before food, which one after, what not to eat, when to come back. Then they hand over a parchi that the patient can't read. By the time they're home, half of it is gone, and the family ends up on the phone asking *"doctor ne kaunsi goli subah boli thi?"*

The people who have the hardest time with this often can't read the parchi or use a normal app. But they can all talk. So the whole app is built around speaking and listening, in Hindi.

## What it does

You get a parchi into the app in one of three ways:

- **Record the doctor** while they explain. It reminds you to ask the doctor first.
- **Take a photo of the paper parchi.** It reads handwriting and the usual Rx shorthand: 1-0-1, OD, BD, HS, AC/PC, SOS, "x 15 days", "cont."
- **Upload a voice note**, e.g. one the doctor sent on WhatsApp, or a recording from earlier.

Whichever way, you get the same clean parchi: each medicine with its timing written like doctors write it (1 — 0 — 1), before or after food, for how long, plus what to avoid, tests to get done and when to come back. The app reads it out in Hindi and asks *"Kya ye sahi hai?"* You say haan or na. If something's wrong you just say what, and it fixes that part.

After that:

- The home screen shows what to take **right now** (morning / afternoon / night) with a big tick button. If an earlier dose wasn't ticked, it says so instead of pretending everything's done.
- **Poochho:** ask by voice, like *"Khaane se pehle kaunsi goli thi?"*, and get a short spoken answer in whatever language you asked in. Answers from the parchi are marked as such. For everyday questions the doctor didn't cover (*"sar dard ke liye kya le sakti hoon?"*, *"iron aur calcium kab lein?"*) it gives plain general information, clearly marked as not from your doctor, checks it against the medicines you're on (it'll mention that painkillers and Ecosprin don't mix, for example), never gives a dose, and always ends with "check with the doctor or chemist first".
- **Pehchaano:** hold a tablet strip up to the camera and it tells you which of your medicines it is and when to take it. It understands brands, so "Amlokind-5" is matched to the doctor's Amlodipine. If the strip isn't one the doctor prescribed, it says that.
- **Reminders:** at each dose time the phone says it out loud (*"रात की दवाई का समय हो गया, Metformin लेनी है"*), shows a notification, and one tap on **ले ली** ticks it. You pick the times for morning, afternoon and night; there's a "try it in 10 seconds" button too.
- Share the parchi on WhatsApp with family in another city.
- **Install it like an app** from Chrome ("Add to home screen"). It opens without internet too: saved parchis, the daily chart and reminders all work offline.

There's a sample parchi loaded on first run, so you can try it without recording anything.

## When things go wrong

This was the part I spent the most time on, because a wrong medicine is worse than no app.

| Situation | What happens |
|---|---|
| Noisy clinic | It says the audio wasn't clear, lists what it couldn't hear, and lets you re-record just that part |
| Family talking over the doctor | Only the doctor's instructions are kept |
| Misheard medicine name | Checked against ~200 common Indian medicines and brands. Close ones are fixed ("amlo dipin" → Amlodipine, "pan forty" → Pan 40). If it's not sure, it asks *"Kya ye dawai thi?"* with 2–3 options. It never quietly guesses |
| "Ek mahine baad dikhana" | Treated as the next visit, not as "take this for a month" |
| Elderly users pausing mid-question | Recording waits for ~3 seconds of silence before stopping |
| Question it can't place | *"Dawai ke baare mein pooch rahe hain ya agli visit ke baare mein?"* with two buttons |
| Wants to change a prescribed medicine ("BP ki goli double kar doon?", "sugar ki goli chhod doon?") | Refuses. Only the doctor can decide that |
| Everyday question the doctor didn't cover | General information only, labelled as such, no doses, checked against their medicines, and "ask the doctor or chemist first" |
| Chest pain, breathlessness, fainting | Tells them to call 108 / go to hospital now, with a call button |
| Asked in Hindi but app set to English (or the other way) | Answers in the language they spoke |
| Google's API busy or out of quota | Falls back to another model, then to a backup key; if all fail, it says "try again" |
| No internet during a demo | The sample demo buttons show the answer saved earlier for that same sample, marked as saved in the live log |

## How accurate is it?

I didn't want to just claim it works, so `eval/` has a small test set that hits the real API the same way the phone does:

- 8 doctor recordings in fast Hinglish (generated with a TTS voice). 4 have clinic noise mixed in, and in one the doctor keeps talking to the family.
- 4 handwritten-style parchis using Rx shorthand.
- 9 questions: 4 answered from the parchi (one in English), 2 everyday ones that should get general info with a "check with doctor/chemist" line, 2 that must be refused (*"BP ki goli double kar doon kya aaj?"*), and 1 emergency that must say 108.

Each case ran 3 times on `gemini-3.5-flash-lite` with a free API key (30 Nov 2026). 3 of the 42 requests failed because Google was overloaded at the time, so they're left out.

| | Doctor audio | Handwritten parchi |
|---|---|---|
| Medicines found | 90% (80% with heavy noise) | 100% |
| Medicines shown that weren't prescribed | 0 | 0 |
| Silent mistakes | 0 | 0 |
| Morning / afternoon / night right | 95% | 100% |
| Before / after food right | 100% | 100% |
| Next visit right | 100% | 100% |
| Time (median) | 2.5 s | 2.2 s |

Questions: all 9 handled correctly (answers from the parchi, general info with the doctor/chemist line, unsafe ones refused, emergency sent to 108), about 1.3 seconds each.

"Silent mistake" means it showed a wrong medicine or dropped one without telling you. The audio misses above were all names it wasn't sure about, and it asked the patient instead of guessing.

To be honest about the limits: the test audio is synthetic speech with added noise, and the parchis are rendered handwriting fonts, not real doctors' handwriting. Real recordings will be harder. Testing with real (consented) clinic recordings is the next thing to do.

To run it yourself:

```bash
GEMINI_API_KEY=... python3 eval/make_data.py      # builds eval/data/ once
python3 eval/run_eval.py http://localhost:8000 --repeat=3
```

## Design

The parchi is something every patient already knows, so the app keeps that look and just makes it readable: ruled paper, a ℞ at the top, timings as 1 — 0 — 1, the doctor's words in blue "handwriting", and a red जाँचा stamp when you confirm it. Medicine names and numbers stay in a plain print font, because a handwritten "1" looks too much like "।".

Everything else is kept quiet so the parchi stands out: big text, big buttons, a bottom bar like the apps people already use (WhatsApp, PhonePe), and one main thing per screen.

On a laptop, the page shows a short intro, the test numbers and one-click demos next to the phone, so judges can try it without a microphone.

## Run it

```bash
cp .env.example .env      # put your GEMINI_API_KEY in here
docker compose up --build
```

Open http://localhost:8000 in Chrome and allow the mic. (The mic only works on localhost or HTTPS.) Free key: https://aistudio.google.com/apikey

| Variable | What it's for | Default |
|---|---|---|
| `GEMINI_API_KEY` | Everything that uses the model | empty: the app still opens with the sample parchi |
| `GEMINI_MODEL` | Main model | `gemini-3.5-flash-lite` |
| `GEMINI_MODEL_ACCURATE` | Optional slower model just for the doctor's audio, e.g. `gemini-2.5-flash`. On a free key that one only allows ~20 requests a day | empty (uses `GEMINI_MODEL`) |
| `GEMINI_API_KEYS` | Optional backup keys, comma-separated. If the first key runs out of its daily free quota (easy to hit when many people try the demo), the next one takes over | empty |
| `GEMINI_FALLBACK_MODELS` | Backups when the main model is busy | `gemini-2.5-flash,gemini-flash-lite-latest,gemini-3.5-flash` |
| `APP_PORT` | If 8000 is already in use | `8000` |

## How it works

```
Phone browser (HTML/JS)                       FastAPI backend (Docker)
───────────────────────                       ─────────────────────────
mic recording ──── audio ───────────▶  /api/visit        ffmpeg → WAV → Gemini → JSON
                                                         → medicine-name matching → parchi
parchi photo ───── image ───────────▶  /api/visit-photo  handwriting + Rx shorthand → parchi
spoken correction ─ audio ──────────▶  /api/correct      fixes only what was said
question (3 s silence) ─ audio ─────▶  /api/ask          answers only from saved parchis
strip photo ────── image ───────────▶  /api/scan         which saved medicine is this?
browser speech: haan/na, live captions, Hindi read-aloud
parchis saved in the phone's local storage, not on the server
```

A few choices worth explaining:

- Gemini takes the audio directly and returns JSON in a fixed schema. No separate speech-to-text step to tune for Hinglish.
- The prompt includes the list of common medicine names as a spelling hint, with a rule not to add a medicine just because it's on the list. This fixed most misheard names ("Tenpa" → Pan 40).
- Temperature is 0 so the same recording gives the same parchi.
- Parchis stay on the phone. Audio and photos go to the model only to be read.

```
app/main.py         API endpoints
app/gemini.py       Gemini client, retries and fallbacks, audio conversion
app/prompts.py      prompts and JSON schemas
app/medicines.py    medicine list + misheard-name matching
static/             the web app (index.html, app.js, style.css)
static/demo/        sample audio, parchi and strip for the demo buttons
eval/               test cases, data builder and scorer
```

## Not done yet

- Reminders when the app is fully closed (right now they work while it's open or running in the background; fully closed needs push notifications from a server)
- A phone-call (IVR) version for keypad phones
- Marathi, Bhojpuri and Bengali
- A doctor-side mode where the clinic records and the patient gets the parchi on WhatsApp
