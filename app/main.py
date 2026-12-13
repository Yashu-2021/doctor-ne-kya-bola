"""Doctor Ne Kya Bola: FastAPI backend.

Endpoints
  GET  /api/health   -> is the Gemini key set?
  POST /api/visit    -> doctor's audio (recorded live or an uploaded voice note) -> structured visit
  POST /api/visit-photo -> photo of a paper prescription -> structured visit
  POST /api/correct  -> patient's spoken correction / re-recorded part -> updated visit
  POST /api/ask      -> patient's spoken question + saved visits -> short answer
  POST /api/scan     -> photo of a medicine strip + saved medicine names -> which one it is

All visits are stored on the user's phone (browser localStorage), not on the server.
"""

import datetime as dt
import json
from difflib import SequenceMatcher
import re
import time
import uuid
from pathlib import Path

from fastapi import FastAPI, File, Form, UploadFile
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from . import dose, gemini
from .medicines import MEDICINES, match_medicine
from .prompts import (ASK_PROMPT, ASK_SCHEMA, CORRECT_PROMPT, LANG_RULES,
                      PHOTO_VISIT_PROMPT, SCAN_PROMPT, SCAN_SCHEMA, VISIT_PROMPT, VISIT_SCHEMA)

STATIC = Path(__file__).resolve().parent.parent / "static"
MAX_AUDIO_BYTES = 15 * 1024 * 1024
MAX_IMAGE_BYTES = 8 * 1024 * 1024


app = FastAPI(title="Doctor Ne Kya Bola")


def err(code: str, message: str, status: int, **extra) -> JSONResponse:
    return JSONResponse({"error": code, "message": message, **extra}, status_code=status)


async def read_audio(audio: UploadFile | None) -> bytes | None:
    if audio is None:
        return None
    raw = await audio.read()
    if len(raw) > MAX_AUDIO_BYTES:
        raise ValueError("audio_too_large")
    return raw or None


NOISY_BELOW_DB = 12  # see eval/: clean recordings ~30-40 dB, crowded clinic / phone mic ~8-12 dB


def mark_noise(raw: dict, audio: bytes | None) -> None:
    """Measure background noise in code and note it on the model's answer."""
    if not audio:
        return
    try:
        snr = gemini.speech_to_noise_db(gemini.to_wav(audio))
    except gemini.GeminiError:
        return
    raw["_noisy_signal"] = snr is not None and snr < NOISY_BELOW_DB
    if isinstance(raw.get("meta"), dict):
        raw["meta"]["speech_to_noise_db"] = snr


NO_SPEECH_BELOW_DB = 5  # silence or steady hiss: nothing to send to the model


def speech_level(audio: bytes | None) -> float | None:
    if not audio:
        return None
    try:
        return gemini.speech_to_noise_db(gemini.to_wav(audio))
    except gemini.GeminiError:
        return None


def no_speech(audio: bytes | None) -> tuple[bool, float | None]:
    """Measured in code before any model call. A model given silence can invent words."""
    snr = speech_level(audio)
    return (snr is None or snr < NO_SPEECH_BELOW_DB), snr


def _latin_words(text: str) -> list[str]:
    return re.findall(r"[a-z]+", (text or "").lower())


def heard_in_transcript(heard: str, transcript: str) -> bool:
    """Is this medicine name actually in what was heard? Guards against the model 'hearing' a name
    from the spelling list in background noise. Unknown (Devanagari-only transcript) counts as yes."""
    words = _latin_words(transcript)
    name = [w for w in _latin_words(heard) if len(w) >= 3 and w not in {"tab", "cap", "syp", "mg", "mcg"}]
    if not words or not name:
        return True
    target = "".join(name)
    joined = ["".join(words[i:i + n]) for n in (1, 2, 3) for i in range(len(words) - n + 1)]
    return any(SequenceMatcher(None, target, j).ratio() >= 0.8 for j in joined)


# Strengths said as Hindi words ("Metformin paanch sau", "Telma चालीस"). 1-4 are left out on purpose:
# "ek goli" / "do baar" are counts, not strengths.
_NUM_WORDS = {
    "paanch": 5, "panch": 5, "पांच": 5, "पाँच": 5, "das": 10, "दस": 10, "pandrah": 15, "पंद्रह": 15,
    "bees": 20, "बीस": 20, "pachchees": 25, "pachees": 25, "पच्चीस": 25, "tees": 30, "तीस": 30,
    "chalees": 40, "chalis": 40, "चालीस": 40, "pachaas": 50, "pachas": 50, "पचास": 50, "saath": 60, "साठ": 60,
    "pachattar": 75, "पचहत्तर": 75, "assi": 80, "अस्सी": 80, "sau": 100, "सौ": 100,
}
_SMALL = {"ek": 1, "एक": 1, "do": 2, "दो": 2, "teen": 3, "तीन": 3, "chaar": 4, "char": 4, "चार": 4,
          "chhe": 6, "che": 6, "छह": 6, "छः": 6, "dedh": 1.5, "डेढ़": 1.5, "dhai": 2.5, "ढाई": 2.5}
# A number followed by one of these is a count or a dose pattern, not a strength.
_NOT_STRENGTH = re.compile(r"^\s*(?:[-–—/]|x\b|tsp|ml|spoon|चम्मच|goli|गोली|tab|tablet|times|baar|बार)", re.I)


def _spoken_number(words: list[str]) -> int | None:
    """'paanch sau' -> 500, 'chhe sau pachaas' -> 650, 'चालीस' -> 40, 'dedh sau' -> 150."""
    w = [x.lower() for x in words[:4]]
    if not w:
        return None
    if len(w) >= 2 and w[0] in _SMALL | _NUM_WORDS and w[1] in ("sau", "सौ"):
        base = (_SMALL | _NUM_WORDS)[w[0]] * 100
        rest = _NUM_WORDS.get(w[2], 0) if len(w) > 2 and _NUM_WORDS.get(w[2], 0) < 100 else 0
        return int(base + rest)
    if w[0] in _NUM_WORDS:
        return _NUM_WORDS[w[0]]
    return None


def with_spoken_strength(heard: str, transcript: str) -> str:
    """The model sometimes drops the strength ("Telma") that the transcript has ("Telma 40 subah...",
    "Amlodipine पांच"). Put it back when a strength comes right after the same name."""
    if not heard or re.search(r"\d", heard) or not transcript:
        return heard
    m = re.search(rf"(?<!\w){re.escape(heard)}(?!\w)\s*", transcript, re.IGNORECASE)
    if not m:
        return heard
    after = transcript[m.end():]
    d = re.match(r"(\d+(?:\.\d+)?)\s*(?:mg\b)?", after, re.IGNORECASE)
    if d:
        if float(d.group(1)) == 0 or _NOT_STRENGTH.match(after[len(d.group(1)):]):
            return heard
        return f"{heard} {d.group(1)}"
    words = re.findall(r"[\w\u0900-\u097F]+", after)[:4]
    n = _spoken_number(words)
    if n is None:
        return heard
    used = 2 if len(words) > 1 and words[1].lower() in ("sau", "सौ") else 1
    used += 1 if used == 2 and len(words) > 2 and _NUM_WORDS.get(words[2].lower(), 100) < 100 else 0
    if _NOT_STRENGTH.match(" ".join(words[used:used + 1])):
        return heard
    return f"{heard} {n}"


_FORM_PREFIX = re.compile(r"^(?:(?:" + "|".join(sorted(dose.FORM_WORDS, key=len, reverse=True)) + r")\b[.:\-]*\s*)+", re.I)


def without_form_word(name: str) -> str:
    """'Tab. Montek LC' -> 'Montek LC': the form is not part of the name a patient sees or hears."""
    rest = _FORM_PREFIX.sub("", name).strip()
    return rest or name


def postprocess_visit(raw: dict, keep: dict | None = None, from_audio: bool = False) -> dict:
    """Fix medicine names against the known list and add id/date.
    For audio, be stricter: a name that isn't in the transcript, or any name when the audio was noisy,
    is put to the patient as a question ("Kya ye dawai thi?") instead of being shown as certain."""
    meds = []
    if from_audio and raw.get("_noisy_signal"):
        raw["audio_quality"] = "noisy"  # measured in code: too much background to trust any name blindly
    noisy = from_audio and (raw.get("audio_quality") == "noisy" or bool(raw.get("unclear_parts")))
    for m in raw.get("medicines", []):
        heard = without_form_word((m.get("heard_name") or "").strip())
        heard = with_spoken_strength(heard, raw.get("transcript", ""))
        model_sure = m.get("name_confidence") != "low"
        in_tr = heard_in_transcript(heard, raw.get("transcript", "")) if from_audio else True
        sure = model_sure and not (from_audio and (noisy or not in_tr))
        match = match_medicine(heard, llm_confident=sure)
        why = ""
        if match["needs_check"]:  # not heard clearly
            why = ("noisy audio" if from_audio and noisy else "name not in the transcript" if not in_tr
                   else "model unsure")
        elif match["unverified"]:  # heard clearly, not in the list: shown as heard
            why = "not in the list"
        meds.append({
            "name": match["name"],
            "heard_name": heard,
            "needs_check": match["needs_check"],
            "unverified": match["unverified"],
            "options": match["options"],
            "match": {"how": match["how"], "score": match["score"], "in_transcript": in_tr, "why": why,
                      "salt": (match["entry"] or {}).get("salt", "")},
            "dose": "" if re.fullmatch(r"\s*(not[_ ]?said|none|null|n/?a|-+)\s*", m.get("dose") or "", re.I) else m.get("dose", ""),
            "timing": m.get("timing", []),
            "food": m.get("food", "not_said"),
            "duration_days": m.get("duration_days"),
            "lifelong": bool(m.get("lifelong")),
            "purpose_hi": m.get("purpose_hi", ""),
            "purpose_en": m.get("purpose_en", ""),
            # The model's own guess at the salt, shown only for names not on our list, marked as a guess.
            "salt_guess": (m.get("salt_guess") or "").strip()[:60],
        })
    dose.check(meds, raw.get("transcript", ""))
    keep = keep or {}
    return {
        "id": keep.get("id") or uuid.uuid4().hex[:10],
        "date": keep.get("date") or dt.date.today().isoformat(),
        "transcript": raw.get("transcript", ""),
        "audio_quality": raw.get("audio_quality", "clear"),
        "medicines": meds,
        "avoid_hi": raw.get("avoid_hi", []),
        "tests_hi": raw.get("tests_hi", []),
        "other_advice_hi": raw.get("other_advice_hi", []),
        "next_visit_hi": raw.get("next_visit_hi", ""),
        "avoid_en": raw.get("avoid_en", []),
        "tests_en": raw.get("tests_en", []),
        "other_advice_en": raw.get("other_advice_en", []),
        "next_visit_en": raw.get("next_visit_en", ""),
        "next_visit_days": raw.get("next_visit_days"),
        "unclear_parts": raw.get("unclear_parts", []),
        "confirmed": False,
        "meta": raw.get("meta"),
    }


# Small models sometimes slip a letter from another script into Hindi ("पर्чи", "জরুরি").
# Keep Devanagari, Latin, digits and punctuation; drop anything else so the Hindi voice reads cleanly.
_ALLOWED = re.compile(r"[\u0900-\u097F\u0020-\u007E\u00A0-\u00FF\u2010-\u2027\u20B9\n]")


_DEVA_DIGITS = str.maketrans("०१२३४५६७८९", "0123456789")
_HI_MONTHS = dict(zip("जनवरी फ़रवरी फरवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर सितम्बर अक्टूबर अक्तूबर नवंबर नवम्बर दिसंबर दिसम्बर".split(),
                      "January February February March April May June July August September September October October November November December December".split()))


def english_months(text: str) -> str:
    """An English answer sometimes writes the date the Hindi way ("13 दिसंबर")."""
    return re.sub("|".join(_HI_MONTHS), lambda m: _HI_MONTHS[m.group(0)], text)


def clean_script(text: str) -> str:
    # The one word it reliably gets wrong: "पर्ची" written as "पर्чи" / "पर्চি".
    text = re.sub(r"(प[र]्?)(?:[^\u0900-\u097F\sA-Za-z0-9.,!?।]+)", "पर्ची", text)
    text = text.translate(_DEVA_DIGITS)  # "१०८" -> "108": the screen and the call button use 108
    return re.sub(r"\s{2,}", " ", "".join(ch for ch in text if _ALLOWED.match(ch))).strip()


# Common Hindi words in Roman script: if a typed question has these, it's Hinglish, so answer in Hindi
# whatever the app's language switch says.
_HINGLISH = set("hai hain kya main mein mai ki ka ke ko se aur nahi nahin raha rahi rahe kar karu karun karoon "
                "sakti sakta sakte hoon hu hun doon du mera meri mujhe kaunsi kaun kab kitni goli dawai dawa "
                "subah raat dopahar khaane khane pehle baad dard thoda bahut".split())


def lang_rule_for(text: str | None, app_lang: str) -> str:
    """Typed questions: decide the reply language in code (models guess it inconsistently).
    Spoken questions: the model hears it. English only gets English; Hindi, Hinglish or a mix
    gets Hindi. The app's language switch is used only when it really can't tell."""
    if text:
        if re.search(r"[\u0980-\u0DFF\u0600-\u06FF]", text):  # Bengali to Malayalam scripts, Urdu
            return "The person wrote in a language other than Hindi or English, so set lang to \"other\"."
        if re.search(r"[\u0900-\u097F]", text):
            return "The person wrote in Hindi. " + LANG_RULES["hi"]
        words = re.findall(r"[a-z]+", text.lower())
        if words and sum(w in _HINGLISH for w in words) >= max(2, len(words) // 5):
            return "The person wrote Hinglish (Hindi in English letters), so reply in Hindi. " + LANG_RULES["hi"]
        return "The person wrote in English, so reply in English. " + LANG_RULES["en"]
    fallback = "English" if app_lang == "en" else "Hindi"
    return ("Decide from how the person speaks. Only English -> reply in English: " + LANG_RULES["en"]
            + " Hindi, Hinglish or a mix of Hindi and English -> reply in Hindi: " + LANG_RULES["hi"]
            + f" If you really cannot tell, reply in {fallback}.")


def visit_for_model(v: dict) -> dict:
    """Trim a saved visit to what the model needs."""
    return {
        "date": v.get("date"),
        "medicines": [{
            "heard_name": m.get("name"), "name_confidence": "high", "dose": m.get("dose", ""),
            "timing": m.get("timing", []), "food": m.get("food", "not_said"),
            "duration_days": m.get("duration_days"), "lifelong": m.get("lifelong", False),
            "purpose_hi": m.get("purpose_hi", ""), "purpose_en": m.get("purpose_en", ""),
        } for m in v.get("medicines", [])],
        "avoid_hi": v.get("avoid_hi", []),
        "tests_hi": v.get("tests_hi", []),
        "other_advice_hi": v.get("other_advice_hi", []),
        "next_visit_hi": v.get("next_visit_hi", ""),
        "avoid_en": v.get("avoid_en", []),
        "tests_en": v.get("tests_en", []),
        "other_advice_en": v.get("other_advice_en", []),
        "next_visit_en": v.get("next_visit_en", ""),
        "next_visit_days": v.get("next_visit_days"),
    }


UNCONFIRMED_TOKEN = "UNCONFIRMED_"


def visits_for_question(visits: list[dict]) -> list[dict]:
    """Like visit_for_model, but a medicine still waiting for the patient's pick is sent as
    UNCONFIRMED_1, UNCONFIRMED_2 ... with no name and no strength, so the model can't name it or hint
    at it. Its timing stays, so "which tablet at night?" still finds it."""
    out, k = [], 0
    for v in visits:
        trimmed = visit_for_model(v)
        for m, src in zip(trimmed["medicines"], v.get("medicines", [])):
            m["name_confirmed"] = not src.get("needs_check")
            if src.get("needs_check"):
                k += 1
                m.update(heard_name=f"{UNCONFIRMED_TOKEN}{k}", dose="")
        out.append(trimmed)
    return out


# "Which tablet at night?" is answered by the model, but which medicine belongs to which time of day
# is in the saved parchi, so it is checked here. If the answer names a medicine that is not taken at
# the time asked about, or leaves one out, the answer is rebuilt from the parchi instead.
_SLOT_WORDS = {
    "morning": r"subah|subha|सुबह|morning|nashte|nashta|नाश्ते",
    "afternoon": r"dopahar|dopehar|dophar|दोपहर|afternoon|lunch",
    "night": r"raat|rat ko|रात|night|sote|सोते|bedtime",
}
SLOT_NAME = {"hi": {"morning": "सुबह", "afternoon": "दोपहर को", "night": "रात को"},
             "en": {"morning": "In the morning", "afternoon": "In the afternoon", "night": "At night"}}


def slot_asked(question: str) -> str | None:
    q = (question or "").lower()
    hits = [s for s, pat in _SLOT_WORDS.items() if re.search(rf"(?<![a-z])(?:{pat})", q)]
    return hits[0] if len(hits) == 1 else None


def slot_meds(visits: list[dict], slot: str) -> tuple[list[dict], dict[str, set]]:
    """Medicines taken at this time of day (newest parchi first, names waiting for a pick left out),
    and every saved medicine's times of day."""
    times: dict[str, set] = {}
    at_slot: list[dict] = []
    for v in visits:
        for m in v.get("medicines", []):
            name = (m.get("name") or "").strip()
            if not name:
                continue
            times.setdefault(name.lower(), set()).update(m.get("timing", []))
            if slot in m.get("timing", []) and not m.get("needs_check") and all(x["name"] != name for x in at_slot):
                at_slot.append({"name": name, "food": m.get("food", "")})
    return at_slot, times


def _named(answer: str, name: str) -> bool:
    return bool(re.search(rf"(?<![a-z0-9]){re.escape(name.lower())}(?![a-z0-9])", answer.lower()))


def wrong_for_slot(answer: str, slot: str, times: dict[str, set], at_slot: list[str]) -> bool:
    """Names a medicine that isn't taken then, or leaves out one that is."""
    return (any(_named(answer, n) and slot not in t for n, t in times.items())
            or any(not _named(answer, n) for n in at_slot))


_FOOD_WORDS = {"hi": {"before_food": "खाने से पहले", "after_food": "खाने के बाद"},
               "en": {"before_food": "before food", "after_food": "after food"}}


def slot_answer(slot: str, meds: list[dict], lang: str) -> str:
    def one(m):
        food = _FOOD_WORDS[lang].get(m.get("food", ""))
        return f"{m['name']} ({food})" if food else m["name"]
    names = [one(m) for m in meds]
    if lang == "en":
        if not names:
            return f"Your prescription has no medicine for the {slot}."
        listed = names[0] if len(names) == 1 else ", ".join(names[:-1]) + " and " + names[-1]
        return f"{SLOT_NAME['en'][slot]}, take {listed}."
    when = SLOT_NAME["hi"][slot]
    if not names:
        return f"पर्ची में {when.removesuffix(' को')} की कोई दवाई नहीं है।"
    listed = names[0] if len(names) == 1 else ", ".join(names[:-1]) + " और " + names[-1]
    return f"{when} {listed} लेनी {'है' if len(names) == 1 else 'हैं'}।"


UNSUPPORTED_LANG = "अभी हम सिर्फ़ हिंदी और अंग्रेज़ी समझते हैं। Right now we understand only Hindi and English."
UNCONFIRMED_ANSWER = {
    "hi": "इस दवाई का नाम अभी पक्का नहीं है। पहले पर्ची खोलकर सही नाम चुनिए, फिर पूछिए। शक हो तो डॉक्टर से पूछिए।",
    "en": "The name of this medicine is not confirmed yet. Please open the prescription and pick the right name first, then ask again. If unsure, ask the doctor.",
}
UNCONFIRMED_ASK = {"hi": "पहले पर्ची खोलकर सही नाम चुनिए, शक हो तो डॉक्टर से पूछिए।",
                   "en": "Please open the prescription and pick the right name first; if unsure, ask the doctor."}
# One token, or several in a row ("UNCONFIRMED_1, UNCONFIRMED_2 और UNCONFIRMED_3").
_UNCONFIRMED_RUN = re.compile(UNCONFIRMED_TOKEN + r"\d+(?:\s*(?:,|और|and|&)\s*" + UNCONFIRMED_TOKEN + r"\d+)*")


def unconfirmed_phrase(n: int, lang: str) -> str:
    if lang == "en":
        return "a medicine whose name is not confirmed yet" if n == 1 else f"{n} medicines whose names are not confirmed yet"
    return "एक दवाई (जिसका नाम अभी पक्का नहीं है)" if n == 1 else f"{n} दवाइयाँ (जिनके नाम अभी पक्के नहीं हैं)"


def _brand_word(name: str) -> str:
    """'Metformin 500' -> 'metformin': the name without its strength."""
    return re.sub(r"\s+\d.*$", "", name or "").strip().lower()


def names_unconfirmed(visits: list[dict]) -> set[str]:
    """The brand words a waiting medicine could be (as heard, and the choices offered), minus any
    brand the patient has confirmed somewhere else."""
    waiting, sure = set(), set()
    for v in visits:
        for m in v.get("medicines", []):
            if m.get("needs_check"):
                waiting.update(_brand_word(n) for n in [m.get("name"), m.get("heard_name"), *(m.get("options") or [])] if n)
            elif m.get("name"):
                sure.add(_brand_word(m["name"]))
    return {w for w in waiting if len(w) >= 3 and w not in sure}


def names_an_unconfirmed(answer: str, unconfirmed: set[str]) -> bool:
    """Does the answer name a medicine that is still waiting for confirmation?"""
    text = (answer or "").lower()
    return any(re.search(r"(?<![a-z])" + re.escape(w) + r"(?![a-z])", text) for w in unconfirmed)


async def call_model(prompt, schema, audio=None, text=None, image=None, image_mime="image/jpeg", accurate=False):
    """Call the model and attach meta = {model, ms, chain} so a request can be traced: what ran, how fast,
    and which backups were tried. Failures come back as one plain sentence plus a code the app acts on."""
    started = time.perf_counter()
    try:
        raw = await gemini.generate_json(prompt, schema, audio=audio, text=text,
                                         image=image, image_mime=image_mime, accurate=accurate)
        raw["meta"] = {"model": raw.pop("_model", gemini.model_name(accurate)),
                       "ms": round((time.perf_counter() - started) * 1000),
                       "chain": raw.pop("_chain", []), "budget_s": gemini.MODEL_BUDGET_S,
                       "names_known": len(MEDICINES)}
        return raw, None
    except gemini.KeyNotSet:
        return None, err("key_not_set", "GEMINI_API_KEY is not set. Add it to .env and restart.", 503)
    except gemini.GeminiTimeout as e:
        return None, err("timeout", f"No answer within {gemini.MODEL_BUDGET_S:.0f} seconds.", 504, chain=e.chain)
    except gemini.GeminiBadResponse as e:
        return None, err("bad_response", "The answer could not be read.", 502, chain=e.chain,
                         raw_text=getattr(e, "raw_text", ""))
    except gemini.GeminiError as e:
        if str(e).startswith("audio_convert_failed"):
            return None, err("audio_unreadable", "This audio file could not be opened.", 422)
        return None, err("model_busy", "The reading service is busy.", 502, chain=e.chain)


@app.get("/api/health")
def health():
    return {"ok": True, "key_set": bool(gemini.api_key()),
            "model": gemini.model_name(), "model_accurate": gemini.model_name(accurate=True)}


@app.post("/api/visit")
async def new_visit(audio: UploadFile = File(...)):
    try:
        raw_audio = await read_audio(audio)
    except ValueError:
        return err("audio_too_large", "Recording is too long.", 413)
    if not raw_audio:
        return err("empty_audio", "No audio received.", 400)

    silent, snr = no_speech(raw_audio)
    if silent and snr is not None:
        return postprocess_visit({"transcript": "", "audio_quality": "empty", "medicines": [],
                                  "meta": {"model": "not called: no speech in the audio", "ms": 0, "chain": [],
                                           "speech_to_noise_db": snr, "names_known": len(MEDICINES)}},
                                 from_audio=True)
    # The model never gets the brand list, on any path: given one, it swaps a brand it heard for a listed
    # brand with the same salt. It writes what it hears; our matcher checks that against the list.
    raw, e = await call_model(VISIT_PROMPT, VISIT_SCHEMA, audio=raw_audio, accurate=True)
    if e:
        return e
    mark_noise(raw, raw_audio)
    return postprocess_visit(raw, from_audio=True)


@app.post("/api/visit-photo")
async def visit_from_photo(image: UploadFile = File(...)):
    """Read a photo of a paper prescription (often handwritten) into the same visit structure."""
    raw_image = await image.read()
    if not raw_image:
        return err("empty_image", "No photo received.", 400)
    if len(raw_image) > MAX_IMAGE_BYTES:
        return err("image_too_large", "Photo is too large.", 413)
    mime = image.content_type if (image.content_type or "").startswith("image/") else "image/jpeg"
    raw, e = await call_model(PHOTO_VISIT_PROMPT, VISIT_SCHEMA, image=raw_image, image_mime=mime)
    if e:
        return e
    visit = postprocess_visit(raw)
    visit["source"] = "photo"
    return visit


@app.post("/api/correct")
async def correct_visit(visit: str = Form(...), audio: UploadFile | None = File(None),
                        text: str | None = Form(None)):
    try:
        current = json.loads(visit)
        raw_audio = await read_audio(audio)
    except (ValueError, json.JSONDecodeError):
        return err("bad_input", "Bad visit or audio.", 400)
    if not raw_audio and not text:
        return err("empty_audio", "No audio received.", 400)

    prompt = CORRECT_PROMPT.format(visit_json=json.dumps(visit_for_model(current), ensure_ascii=False))
    raw, e = await call_model(prompt, VISIT_SCHEMA, audio=raw_audio, text=text, accurate=bool(raw_audio))
    if e:
        return e
    mark_noise(raw, raw_audio)
    return postprocess_visit(raw, keep=current, from_audio=bool(raw_audio))


@app.post("/api/ask")
async def ask(visits: str = Form(...), lang: str = Form("hi"),
              audio: UploadFile | None = File(None), text: str | None = Form(None)):
    try:
        saved = json.loads(visits)
        raw_audio = await read_audio(audio)
    except (ValueError, json.JSONDecodeError):
        return err("bad_input", "Bad visits or audio.", 400)
    if not raw_audio and not text:
        return err("empty_audio", "No audio received.", 400)

    if raw_audio and not text:
        silent, snr = no_speech(raw_audio)
        if silent and snr is not None:
            return {"status": "unclear", "question_heard": "", "answer": "", "lang": lang, "no_speech": True,
                    "meta": {"model": "not called: no speech in the audio", "ms": 0, "chain": [],
                             "speech_to_noise_db": snr}}
    saved = sorted(saved, key=lambda v: v.get("date", ""), reverse=True)[:5]
    prompt = ASK_PROMPT.format(
        visits_json=json.dumps(visits_for_question(saved), ensure_ascii=False),
        today=dt.date.today().isoformat(),
        lang_rule=lang_rule_for(text, lang),
    )
    raw, e = await call_model(prompt, ASK_SCHEMA, audio=raw_audio, text=text)
    if e:
        return e
    if raw.get("lang") == "other":
        return {**raw, "status": "unsupported_lang", "answer": UNSUPPORTED_LANG}
    ans_lang = raw.get("lang") if raw.get("lang") in UNCONFIRMED_ANSWER else ("en" if lang == "en" else "hi")
    answer = raw.get("answer", "")
    # A medicine still waiting for the patient's pick: say so, and ask them to pick its name first.
    if UNCONFIRMED_TOKEN in answer:
        answer = re.sub(_UNCONFIRMED_RUN, lambda m: unconfirmed_phrase(len(re.findall(UNCONFIRMED_TOKEN, m.group(0))), ans_lang),
                        answer).rstrip()
        answer += " " + UNCONFIRMED_ASK[ans_lang]
        raw["unconfirmed_name"] = True
    raw["answer"] = clean_script(answer)
    # Last check in code: an answer may never name a medicine still waiting for the patient's pick.
    if names_an_unconfirmed(raw["answer"], names_unconfirmed(saved)):
        raw.update(status="answered", answer=UNCONFIRMED_ANSWER[ans_lang], unconfirmed_name=True)
    # A medicine named for the wrong time of day: answer from the parchi instead.
    slot = slot_asked(text or raw.get("question_heard", ""))
    if slot and raw.get("status") == "answered" and not raw.get("unconfirmed_name"):
        meds, times = slot_meds(saved, slot)
        if wrong_for_slot(raw["answer"], slot, times, [m["name"] for m in meds]):
            raw.update(answer=slot_answer(slot, meds, ans_lang), fixed_by_parchi=True)
    if ans_lang == "en":
        raw["answer"] = english_months(raw["answer"])
    return raw


@app.get("/api/medicines")
def medicines():
    """Known medicine names, used by the browser to highlight names in live captions."""
    return {"names": MEDICINES}


@app.post("/api/scan")
async def scan(names: str = Form(...), image: UploadFile = File(...)):
    """Which saved medicine is this pack? The browser builds the spoken answer from the saved visit,
    so the timing always comes from the doctor's instructions, never from the model."""
    try:
        saved_names = [str(n) for n in json.loads(names) if str(n).strip()]
    except (json.JSONDecodeError, TypeError):
        return err("bad_input", "Bad medicine list.", 400)
    raw_image = await image.read()
    if not raw_image:
        return err("empty_image", "No photo received.", 400)
    if len(raw_image) > MAX_IMAGE_BYTES:
        return err("image_too_large", "Photo is too large.", 413)
    mime = image.content_type if (image.content_type or "").startswith("image/") else "image/jpeg"

    prompt = SCAN_PROMPT.format(names_json=json.dumps(saved_names, ensure_ascii=False))
    raw, e = await call_model(prompt, SCAN_SCHEMA, image=raw_image, image_mime=mime)
    if e:
        return e
    # Only accept a match that really is one of the saved names (case-insensitive).
    by_lower = {n.lower(): n for n in saved_names}
    matched = by_lower.get((raw.get("matched_name") or "").strip().lower(), "")
    status = raw.get("status", "unreadable")
    if status == "matched" and not matched:
        status = "not_in_visit" if raw.get("read_name") else "unreadable"
    return {"status": status, "matched_name": matched if status == "matched" else "", "meta": raw.get("meta"),
            "read_name": raw.get("read_name", ""), "read_strength": raw.get("read_strength", "")}


# Served from the site root so the service worker can control the whole app (install on phone, offline).
@app.get("/sw.js")
def service_worker():
    return FileResponse(STATIC / "sw.js", media_type="application/javascript", headers={"Cache-Control": "no-cache"})


@app.get("/manifest.webmanifest")
def manifest():
    return FileResponse(STATIC / "manifest.webmanifest", media_type="application/manifest+json")


app.mount("/static", StaticFiles(directory=STATIC), name="static")


# The website (/, /how, /privacy) and the app (/app). index.html holds both the home page and the
# app; it shows the app on /app, on a phone, and when installed.
@app.get("/")
@app.get("/app")
def index():
    return FileResponse(STATIC / "index.html")


@app.get("/how")
def how_page():
    return FileResponse(STATIC / "how.html")


@app.get("/privacy")
def privacy_page():
    return FileResponse(STATIC / "privacy.html")
