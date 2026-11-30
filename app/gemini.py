"""Small Gemini REST client. Audio in, structured JSON out."""

import asyncio
import base64
import json
import logging
import os
import subprocess
import tempfile
import time

import httpx

API_BASE = "https://generativelanguage.googleapis.com/v1beta"
log = logging.getLogger("gemini")


class KeyNotSet(Exception):
    pass


class GeminiError(Exception):
    pass


def api_key() -> str:
    return os.getenv("GEMINI_API_KEY", "").strip()


def model_name(accurate: bool = False) -> str:
    """Two tiers, picked from eval/run_eval.py results:
    accurate -> understanding the doctor (audio). Fewer misheard medicines; a few seconds slower,
                and it runs once per visit.
    fast     -> questions, strip scans, prescription photos. About a second; used every day."""
    if accurate:
        # Free keys get only ~20 requests/day on gemini-2.5-flash, so by default the fast model does
        # this too. With a paid key set GEMINI_MODEL_ACCURATE=gemini-2.5-flash (see README benchmark).
        return os.getenv("GEMINI_MODEL_ACCURATE", "").strip() or model_name()
    return os.getenv("GEMINI_MODEL", "").strip() or "gemini-3.5-flash-lite"


DEFAULT_FALLBACKS = "gemini-2.5-flash,gemini-flash-lite-latest,gemini-3.5-flash"

# Errors that mean "busy / try again", not "your request is wrong".
RETRYABLE = {429, 500, 502, 503, 504}
# Errors where this model can't help but another model might (e.g. model retired).
NEXT_MODEL = RETRYABLE | {404}
TRIES_PER_MODEL = 2
QUOTA_COOLDOWN_S = 15 * 60       # daily quota used up
MINUTE_COOLDOWN_S = 60           # per-minute limit hit: it frees up within a minute
# model -> time until which we skip it, after Google said its daily/minute quota is used up.
_cooldown: dict[str, float] = {}


def _quota_exhausted(r: httpx.Response) -> bool:
    return r.status_code == 429 and "quota" in r.text.lower()


def model_chain(accurate: bool = False) -> list[str]:
    """Main model first, then backups used when Google says the model is busy."""
    extra = os.getenv("GEMINI_FALLBACK_MODELS", "").strip() or DEFAULT_FALLBACKS
    chain = [model_name(accurate)] + [m.strip() for m in extra.split(",") if m.strip()]
    return list(dict.fromkeys(chain))  # drop duplicates, keep order


def to_wav(raw: bytes) -> bytes:
    """Convert browser audio (webm/ogg/mp4) to 16 kHz mono WAV, which Gemini accepts."""
    with tempfile.TemporaryDirectory() as d:
        src, dst = os.path.join(d, "in"), os.path.join(d, "out.wav")
        with open(src, "wb") as f:
            f.write(raw)
        proc = subprocess.run(
            ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", src,
             "-ac", "1", "-ar", "16000", dst],
            capture_output=True, timeout=120,
        )
        if proc.returncode != 0:
            raise GeminiError("audio_convert_failed: " + proc.stderr.decode(errors="ignore")[:300])
        with open(dst, "rb") as f:
            return f.read()


async def generate_json(prompt: str, schema: dict, audio: bytes | None = None, text: str | None = None,
                        image: bytes | None = None, image_mime: str = "image/jpeg",
                        accurate: bool = False) -> dict:
    key = api_key()
    if not key:
        raise KeyNotSet()

    parts = [{"text": prompt}]
    if text:
        parts.append({"text": "Spoken input (already transcribed): " + text})
    if audio:
        wav = to_wav(audio)
        parts.append({"inline_data": {"mime_type": "audio/wav", "data": base64.b64encode(wav).decode()}})
    if image:
        parts.append({"inline_data": {"mime_type": image_mime, "data": base64.b64encode(image).decode()}})

    body = {
        "contents": [{"role": "user", "parts": parts}],
        "generationConfig": {
            "temperature": 0,
            "responseMimeType": "application/json",
            "responseSchema": schema,
        },
    }
    r = None
    async with httpx.AsyncClient(timeout=30) as client:
        chain = model_chain(accurate)
        # Skip models whose quota ran out recently (but never skip all of them).
        live = [m for m in chain if _cooldown.get(m, 0) < time.monotonic()] or chain
        for model in live:
            url = f"{API_BASE}/models/{model}:generateContent"
            for attempt in range(TRIES_PER_MODEL):
                try:
                    r = await client.post(url, json=body, headers={"x-goog-api-key": key})
                except httpx.TimeoutException:
                    log.warning("gemini timeout on %s, moving to next model", model)
                    r = None
                    break  # a hung model rarely recovers quickly; try the next one
                except httpx.TransportError as e:  # connection reset / DNS / TLS hiccup
                    log.warning("gemini network error on %s (%s), retrying", model, type(e).__name__)
                    r = None
                    await asyncio.sleep(1)
                    continue
                if r.status_code not in RETRYABLE:
                    break
                if _quota_exhausted(r):
                    wait = QUOTA_COOLDOWN_S if "perday" in r.text.lower() else MINUTE_COOLDOWN_S
                    _cooldown[model] = time.monotonic() + wait
                    log.warning("gemini %s quota hit, skipping it for %d s", model, wait)
                    break  # retrying this model won't help right now
                log.warning("gemini %s busy (%d), try %d", model, r.status_code, attempt + 1)
                if attempt + 1 < TRIES_PER_MODEL:
                    await asyncio.sleep(1.5)
            if r is not None and r.status_code == 200:
                break
            if r is not None and r.status_code not in NEXT_MODEL:
                break  # a real error (bad key, bad request): backups won't help
            if r is not None:
                log.warning("gemini %s failed (%d), trying next model", model, r.status_code)
    if r is None:
        raise GeminiError("gemini_unreachable")
    if r.status_code != 200:
        raise GeminiError(f"gemini_http_{r.status_code}: {r.text[:300]}")
    data = r.json()
    try:
        out = json.loads(data["candidates"][0]["content"]["parts"][0]["text"])
        if isinstance(out, dict):
            out["_model"] = model  # which model in the chain actually answered
        return out
    except (KeyError, IndexError, json.JSONDecodeError) as e:
        raise GeminiError(f"gemini_bad_response: {e}: {str(data)[:300]}")
