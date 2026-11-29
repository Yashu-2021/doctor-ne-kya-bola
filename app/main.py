"""Doctor Ne Kya Bola: FastAPI backend.

Endpoints
  GET  /api/health   -> is the Gemini key set?
  POST /api/visit    -> doctor's audio  -> structured visit (medicines, avoid, tests, next visit)
  POST /api/correct  -> patient's spoken correction / re-recorded part -> updated visit
  POST /api/ask      -> patient's spoken question + saved visits -> short answer

All visits are stored on the user's phone (browser localStorage), not on the server.
"""

import datetime as dt
import json
import uuid
from pathlib import Path

from fastapi import FastAPI, File, Form, UploadFile
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from . import gemini
from .medicines import match_medicine
from .prompts import (ASK_PROMPT, ASK_SCHEMA, CORRECT_PROMPT, LANG_RULES,
                      VISIT_PROMPT, VISIT_SCHEMA)

STATIC = Path(__file__).resolve().parent.parent / "static"
MAX_AUDIO_BYTES = 15 * 1024 * 1024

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


def postprocess_visit(raw: dict, keep: dict | None = None) -> dict:
    """Fix medicine names against the known list and add id/date."""
    meds = []
    for m in raw.get("medicines", []):
        heard = (m.get("heard_name") or "").strip()
        match = match_medicine(heard, llm_confident=m.get("name_confidence") != "low")
        meds.append({
            "name": match["name"],
            "heard_name": heard,
            "needs_check": match["needs_check"],
            "options": match["options"],
            "dose": m.get("dose", ""),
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
    }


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


async def call_model(prompt, schema, audio=None, text=None):
    try:
        return await gemini.generate_json(prompt, schema, audio=audio, text=text), None
    except gemini.KeyNotSet:
        return None, err("key_not_set", "GEMINI_API_KEY is not set. Add it to .env and restart.", 503)
    except gemini.GeminiError as e:
        return None, err("model_error", str(e), 502)


@app.get("/api/health")
def health():
    return {"ok": True, "key_set": bool(gemini.api_key()), "model": gemini.model_name()}


@app.post("/api/visit")
async def new_visit(audio: UploadFile = File(...)):
    try:
        raw_audio = await read_audio(audio)
    except ValueError:
        return err("audio_too_large", "Recording is too long.", 413)
    if not raw_audio:
        return err("empty_audio", "No audio received.", 400)

    raw, e = await call_model(VISIT_PROMPT, VISIT_SCHEMA, audio=raw_audio)
    if e:
        return e
    return postprocess_visit(raw)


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
    raw, e = await call_model(prompt, VISIT_SCHEMA, audio=raw_audio, text=text)
    if e:
        return e
    return postprocess_visit(raw, keep=current)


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
    if not saved:
        return {"question_heard": text or "", "status": "not_in_visit", "answer": "", "visit_date_used": ""}

    saved = sorted(saved, key=lambda v: v.get("date", ""), reverse=True)[:5]
    prompt = ASK_PROMPT.format(
        visits_json=json.dumps([visit_for_model(v) for v in saved], ensure_ascii=False),
        today=dt.date.today().isoformat(),
        lang_rule=LANG_RULES.get(lang, LANG_RULES["hi"]),
    )
    raw, e = await call_model(prompt, ASK_SCHEMA, audio=raw_audio, text=text)
    if e:
        return e
    return raw


app.mount("/static", StaticFiles(directory=STATIC), name="static")


@app.get("/")
def index():
    return FileResponse(STATIC / "index.html")
