# How Doctor Ne Kya Bola works, read from the code

This describes the code as of 13 Dec.

Files: `static/app.js` (the phone app), `app/main.py` (server), `app/gemini.py` (model calls), `app/prompts.py` (what the model is told), `app/medicines.py` + `app/data/medicines.json` (name list and matcher), `app/dose.py` (dose parser).

## 1. Doctor speaking into the phone

| Step | In | What happens | Out | File | If it fails |
|---|---|---|---|---|---|
| Record | Mic | The app says "ask the doctor first", then records until you press stop (cap 5 min). Live captions come from the browser, are only shown, and are not used for the parchi (off on Android). | Audio file | app.js `startDoctorRecording`, `record` | Mic refused: error and home. Mic never got loud, or under 1.5 s: "कुछ सुनाई नहीं दिया", nothing sent. |
| Send | Audio | Upload. The browser gives up after 14 s. | Request | app.js `api` | Plain sentence and a retry button. |
| Check audio | Audio | Over 15 MB refused. ffmpeg converts to 16 kHz (10 s cap). Code measures how far speech stands above background. Under 5 dB: no model call. | Clean audio, dB number | main.py `new_visit`, gemini.py `to_wav` | Unreadable file: "file could not be opened". Silence: "nothing heard". |
| Model | Audio + prompt | Gemini writes a transcript and a draft parchi in a fixed shape. No name list is sent, and no prompt names a brand. Temperature 0. | Transcript, medicines (name, how sure, dose, timing, food, days, lifelong, purpose), avoid, tests, advice, next visit, unclear parts | gemini.py `generate_json`, prompts.py `VISIT_PROMPT` | Tries other models and keys inside one 12 s budget (§ Rules). Then: "no answer in 12 s", "busy" or "could not read the answer", each with retry. |
| Check names | Draft | Noise mark, strength put back, name checks, list match (§ Rules). | Each name: used, unverified, or to ask | main.py `postprocess_visit`, medicines.py | — |
| Check doses | Draft + transcript | The dose parser reads each medicine's part of the transcript and compares timing and food. | Timing/food, maybe changed | dose.py `check` | — |
| Show | Visit | If nothing usable, a fail panel shows what was heard. Otherwise: saved on the phone (unconfirmed), drawn, read aloud. Unsure names are asked one by one by voice, then "क्या ये सही है?". Haan: confirmed. Na: spoken correction. | Parchi | app.js `createVisit`, `openVisit`, `askYesNo` | Voice answer not understood: asks to tap. |

**Uploaded voice note:** the same path from "Send" (15 MB checked in the browser first).

## 2. Photo of a prescription
Photo shrunk to 1600 px if large; over 8 MB refused → `/api/visit-photo` → model with `PHOTO_VISIT_PROMPT` (no name list) → same name and dose checks, but **no transcript check and no noise check** → same show and confirm. No names read: "इस फ़ोटो में किसी दवाई का नाम नहीं पढ़ा जा सका" with what was read.

## 3. Typed prescription
**There is none.** The only typing: edit mode on a parchi (overwrite a name or dose by hand), and typed questions. The server's correction step accepts text, but the app never sends any.

## 4. A question, spoken or typed
Spoken: recording stops after 3 s of quiet once speech starts, after 10 s if no speech, or at 40 s. If the mic never got loud, nothing is sent. Server: under 5 dB → "no speech", no model call. Typed: the reply language is decided in code. Bengali to Malayalam scripts or Urdu mean another language; Devanagari means Hindi, and 2+ common Hinglish words also mean Hindi; anything else is English. Spoken: the model decides from how it sounds: only English gets English, Hindi, Hinglish or a mix gets Hindi, and the app's language is used only when it can't tell. Another language gets one fixed line: only Hindi and English for now (status `unsupported_lang`). Until the person has picked a language with हिं / EN, the app switches its screens to the language of the answer. The model gets the **last 5 saved visits** and picks one: answered / general / not your decision / emergency / unclear. Any letters that are not Hindi or English are removed from the answer. If the question is about one time of day (सुबह/subah/morning, दोपहर/dopahar/afternoon, रात/raat/night), every saved medicine named in the answer must be taken at that time; if one is not, the answer is rebuilt from the saved parchis (`slot_asked`, `wrong_for_slot`, `slot_answer`). The app shows it and reads it out. On emergency the phone vibrates and a call button appears. On "unclear" it shows two buttons. Fail: plain sentence and a retry button. Files: app.js `askByVoice`, `sendQuestion`; main.py `ask`, `lang_rule_for`, `clean_script`; prompts.py `ASK_PROMPT`.

**Strip photo (पहचानें):** camera frame → `/api/scan` with the saved names → the model says matched / not in your parchi / unreadable. The server accepts "matched" only if the name is exactly one of the saved names. The timing shown comes from the saved parchi, never from the model.

## Rules and checks the UI does not show
- **Both languages:** the model writes purpose, what to avoid, tests, other advice and next visit in Hindi and in English (`*_hi`, `*_en`). The screen, the read-aloud and the WhatsApp text use the one that matches हिं / EN; parchis saved before this have Hindi only, which is used for both.
**Names**
- The model marks each name "high" or "low" confidence.
- **The name must be in the transcript.** The name's English-letter words are compared with every 1–3 word stretch of the transcript. 80% similar counts as found. **If the transcript has no English-letter words, the check passes.** (main.py `heard_in_transcript`)
- **Noisy means every name is asked.** Noisy is any one of: under 12 dB, the model said "noisy", or the model listed unclear parts.
- **List match** against 209 names:
  - A name counts as known only if it matches a list name or alias exactly. Case, spaces, hyphens, "tab/cap/syp", "mg" and number words ("forty" → 40) are ignored.
  - Heard clearly and known: used.
  - Heard clearly but not known: shown as heard, with an "unverified" note.
  - Not heard clearly: asked, offering the heard name plus up to 2 list names that are at least 55% similar.
- **Strength put back:** if the model's name has no number, the number right after that name in the transcript is added. This covers digits and Hindi number words of 5 and up. It is skipped when followed by goli, baar, tsp or "-".
- **Form words dropped from names:** "Tab", "Cap", "Syp", "Inj", "Gel", "Oint", "Drops" at the start of a name are removed before it is shown or checked.
- **Dose parser:**
  - It cuts the transcript per medicine, using the first 5 letters of the name (form words skipped).
  - If two names start the same, or a name is missing from the text or appears twice, it changes nothing on that parchi and marks every timing "not checked" in the data (not shown on screen).
  - An explicit 1-0-1 / OD / BD / TDS / QID / HS / SOS **overrides the model's timing**.
  - Words like subah or raat only fill timing when the model left it empty. Otherwise the model is kept.
  - Food words fill an empty food field.

**Safety, all in the question prompt** (not checked in code):
- Never change, double, skip or stop a medicine.
- Emergency symptoms → 108.
- General answers name only over-the-counter medicines, give no dose, warn about clashes with saved medicines, and never suggest prescription medicines.

**Limits:**
- Size: audio 15 MB, photo 8 MB, photo 1600 px.
- Loudness: no speech below 5 dB, noisy below 12 dB, mic "loud" at 0.03.
- Recording: minimum 1.5 s; 5 min for the doctor, 40 s for a question, 60 s for a spoken fix; stops after 3 s of quiet or 10 s with no speech.
- Waiting: model budget 12 s, one try 8 s, connect 5 s, browser 14 s.
- Other: questions see 5 visits, speech rate 0.9, reminders checked every 20 s.

**Retries:**
- Order: all 4 models on key 1, then on key 2, and so on.
- Busy (429/5xx): each model gets 2 tries, 1.5 s apart.
- A network error is retried after 1 s. A timeout moves straight to the next model.
- Quota: daily quota used up → that model and key skipped for 15 min; per-minute limit → 60 s.
- A rejected key is skipped for 1 hour. A 404 moves to the next model. Any other error stops.

## Hardcoded
- **Models and limits:** model names and backup order (env can override), the 12 s budget, and every limit above.
- **Word lists in code:** number words, dose shorthand and Hindi dose words, the Hinglish word list.
- **Prompts:** fixed text, with no brand names.
- **Data files:**
  - The name list (data file, salt filled for 193 of 209).
  - The hero parchi on the home page, copied from a run of the same clip.
  - The app screens on `/how` (`static/media/screens/`), captured from the app.
- **Defaults on the phone:**
  - Reminder times are 08:00, 14:00 and 21:00.

## Fallbacks that hide a failure
- **Backups used silently:** a backup model or a second key answers; nothing on screen says so.
- **Noise check skipped:** if noise measuring fails, it is skipped, so names are not forced to "ask".
- **Transcript check passes** when the transcript has no English letters.
- **Read-aloud:**
  - With no Hindi voice, the default voice is used.
  - Speech is cut off after max(4 s, 0.12 s per letter).
  - With no speech engine, nothing is said.
- **Photo shrink fails:** the original photo is sent.
- **Strip match:** a match that is not one of the saved names is quietly turned into "not in your parchi" or "unreadable".
- **Phone storage blocked:** nothing is saved, and no error is shown.
- **App files:** the stored copy of app files can be one version old for one load.

## Where a wrong answer would not be visible
- **Another real brand:** the model hears one brand as a different one that is in the list. It is shown as certain, and the transcript has the same wrong name.
- **Timing:**
  - When the parser can't place a line, or differs and keeps the model, nothing on screen says so. The model's timing is then not checked by code.
- **Questions:**
  - Unconfirmed parchis are used too, but a medicine whose name is still waiting for the patient's pick is sent without its name or strength. The answer then says "एक दवाई (जिसका नाम अभी पक्का नहीं है)" and asks them to pick the name first. A last check in code replaces any answer that still names such a medicine.
  - Only the last 5 visits are used.
  - Nothing in code checks the general-advice answers, or answers about food, days or anything other than the time of day.
- **Photos:** no transcript check.
- **Spoken correction:** it returns a whole new parchi, so the model can change parts nobody asked about.
- **Strip scan:** "same medicine" (same salt) is decided by the model alone.
- **Unverified names** are marked on screen, but the read-aloud parchi does not say so.
- **Reminders** work only while the app is open or in the background.
