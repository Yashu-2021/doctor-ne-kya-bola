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

from . import gemini
from .medicines import MEDICINES, match_medicine
from .prompts import (ASK_PROMPT, ASK_SCHEMA, CORRECT_PROMPT, LANG_RULES,
                      PHOTO_VISIT_PROMPT, SCAN_PROMPT, SCAN_SCHEMA, VISIT_PROMPT, VISIT_SCHEMA)

STATIC = Path(__file__).resolve().parent.parent / "static"
MAX_AUDIO_BYTES = 15 * 1024 * 1024
MAX_IMAGE_BYTES = 8 * 1024 * 1024

# Spelling hint for the model: common Indian medicine names. Speech models often mishear an English
# drug name inside a Hindi sentence ("pan forty" -> "Tenpa"); knowing the real names fixes most of that.
VOCAB_HINT = (
    "\n\nCommon medicine names in Indian clinics. Use this list ONLY to fix the spelling of a name "
    "you clearly heard or read. Never list a medicine from here that the doctor did not clearly say or "
    "write; if unsure, set name_confidence to \"low\":\n"
    + ", ".join(MEDICINES)
)

app = FastAPI(title="Doctor Ne Kya Bola")


def err(code: str, message: str, status: int) -> JSONResponse:
    return JSONResponse({"error": code, "message": message}, status_code=status)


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


def with_spoken_strength(heard: str, transcript: str) -> str:
    """The model sometimes drops the strength ("Telma") that the transcript has ("Telma 40 subah...").
    Put it back when the number comes right after the same name in the transcript."""
    if not heard or re.search(r"\d", heard) or not transcript:
        return heard
    m = re.search(rf"(?<!\w){re.escape(heard)}\s+(\d+(?:\.\d+)?)(?!\w)", transcript, re.IGNORECASE)
    return f"{heard} {m.group(1)}" if m else heard


def postprocess_visit(raw: dict, keep: dict | None = None, from_audio: bool = False) -> dict:
    """Fix medicine names against the known list and add id/date.
    For audio, be stricter: a name that isn't in the transcript, or any name when the audio was noisy,
    is put to the patient as a question ("Kya ye dawai thi?") instead of being shown as certain."""
    meds = []
    if from_audio and raw.get("_noisy_signal"):
        raw["audio_quality"] = "noisy"  # measured in code: too much background to trust any name blindly
    noisy = from_audio and (raw.get("audio_quality") == "noisy" or bool(raw.get("unclear_parts")))
    for m in raw.get("medicines", []):
        heard = (m.get("heard_name") or "").strip()
        heard = with_spoken_strength(heard, raw.get("transcript", ""))
        sure = m.get("name_confidence") != "low"
        if from_audio and (noisy or not heard_in_transcript(heard, raw.get("transcript", ""))):
            sure = False
        match = match_medicine(heard, llm_confident=sure)
        meds.append({
            "name": match["name"],
            "heard_name": heard,
            "needs_check": match["needs_check"],
            "options": match["options"],
            "dose": "" if re.fullmatch(r"\s*(not[_ ]?said|none|null|n/?a|-+)\s*", m.get("dose") or "", re.I) else m.get("dose", ""),
            "timing": m.get("timing", []),
            "food": m.get("food", "not_said"),
            "duration_days": m.get("duration_days"),
            "lifelong": bool(m.get("lifelong")),
            "purpose_hi": m.get("purpose_hi", ""),
        })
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
        "next_visit_days": raw.get("next_visit_days"),
        "unclear_parts": raw.get("unclear_parts", []),
        "confirmed": False,
        "meta": raw.get("meta"),
    }


# Small models sometimes slip a letter from another script into Hindi ("पर्чи", "জরুরি").
# Keep Devanagari, Latin, digits and punctuation; drop anything else so the Hindi voice reads cleanly.
_ALLOWED = re.compile(r"[\u0900-\u097F\u0020-\u007E\u00A0-\u00FF\u2010-\u2027\u20B9\n]")


def clean_script(text: str) -> str:
    # The one word it reliably gets wrong: "पर्ची" written as "पर्чи" / "पर्চি".
    text = re.sub(r"(प[र]्?)(?:[^\u0900-\u097F\sA-Za-z0-9.,!?।]+)", "पर्ची", text)
    return re.sub(r"\s{2,}", " ", "".join(ch for ch in text if _ALLOWED.match(ch))).strip()


# Common Hindi words in Roman script: if a typed question has these, it's Hinglish, so answer in Hindi
# whatever the app's language switch says.
_HINGLISH = set("hai hain kya main mein mai ki ka ke ko se aur nahi nahin raha rahi rahe kar karu karun karoon "
                "sakti sakta sakte hoon hu hun doon du mera meri mujhe kaunsi kaun kab kitni goli dawai dawa "
                "subah raat dopahar khaane khane pehle baad dard thoda bahut".split())


def lang_rule_for(text: str | None, app_lang: str) -> str:
    """Typed questions: decide the reply language in code (models guess it inconsistently).
    Spoken questions: let the model hear it, with the app's language as the fallback."""
    if text:
        if re.search(r"[\u0900-\u097F]", text):
            return "The person wrote in Hindi. " + LANG_RULES["hi"]
        words = re.findall(r"[a-z]+", text.lower())
        if words and sum(w in _HINGLISH for w in words) >= max(2, len(words) // 5):
            return "The person wrote Hinglish (Hindi in English letters), so reply in Hindi. " + LANG_RULES["hi"]
        return "The person wrote in English, so reply in English. " + LANG_RULES["en"]
    return LANG_RULES.get(app_lang, LANG_RULES["hi"])


def visit_for_model(v: dict) -> dict:
    """Trim a saved visit to what the model needs."""
    return {
        "date": v.get("date"),
        "medicines": [{
            "heard_name": m.get("name"), "name_confidence": "high", "dose": m.get("dose", ""),
            "timing": m.get("timing", []), "food": m.get("food", "not_said"),
            "duration_days": m.get("duration_days"), "lifelong": m.get("lifelong", False),
            "purpose_hi": m.get("purpose_hi", ""),
        } for m in v.get("medicines", [])],
        "avoid_hi": v.get("avoid_hi", []),
        "tests_hi": v.get("tests_hi", []),
        "other_advice_hi": v.get("other_advice_hi", []),
        "next_visit_hi": v.get("next_visit_hi", ""),
        "next_visit_days": v.get("next_visit_days"),
    }


async def call_model(prompt, schema, audio=None, text=None, image=None, image_mime="image/jpeg", accurate=False):
    """Call the model and attach meta = {model, ms} so the demo can show what ran and how fast."""
    started = time.perf_counter()
    try:
        raw = await gemini.generate_json(prompt, schema, audio=audio, text=text,
                                         image=image, image_mime=image_mime, accurate=accurate)
        raw["meta"] = {"model": raw.pop("_model", gemini.model_name(accurate)),
                       "ms": round((time.perf_counter() - started) * 1000)}
        return raw, None
    except gemini.KeyNotSet:
        return None, err("key_not_set", "GEMINI_API_KEY is not set. Add it to .env and restart.", 503)
    except gemini.GeminiError as e:
        return None, err("model_error", str(e), 502)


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

    raw, e = await call_model(VISIT_PROMPT + VOCAB_HINT, VISIT_SCHEMA, audio=raw_audio, accurate=True)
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
    raw, e = await call_model(PHOTO_VISIT_PROMPT + VOCAB_HINT, VISIT_SCHEMA, image=raw_image, image_mime=mime)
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

    prompt = CORRECT_PROMPT.format(visit_json=json.dumps(visit_for_model(current), ensure_ascii=False)) + VOCAB_HINT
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

    saved = sorted(saved, key=lambda v: v.get("date", ""), reverse=True)[:5]
    prompt = ASK_PROMPT.format(
        visits_json=json.dumps([visit_for_model(v) for v in saved], ensure_ascii=False),
        today=dt.date.today().isoformat(),
        lang_rule=lang_rule_for(text, lang),
    )
    raw, e = await call_model(prompt, ASK_SCHEMA, audio=raw_audio, text=text)
    if e:
        return e
    raw["answer"] = clean_script(raw.get("answer", ""))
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


@app.get("/")
def index():
    return FileResponse(STATIC / "index.html")
