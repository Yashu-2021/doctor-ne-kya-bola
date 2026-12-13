"""Small Gemini REST client. Audio in, structured JSON out."""

import array
import asyncio
import base64
import json
import logging
import math
import os
import subprocess
import tempfile
import time

import httpx

API_BASE = os.getenv("GEMINI_API_BASE", "").strip() or "https://generativelanguage.googleapis.com/v1beta"
log = logging.getLogger("gemini")


class KeyNotSet(Exception):
    pass


class GeminiError(Exception):
    def __init__(self, msg: str, chain: list | None = None):
        super().__init__(msg)
        self.chain = chain or []


class GeminiTimeout(GeminiError):
    """No model answered inside the time budget."""


class GeminiBadResponse(GeminiError):
    """A model answered, but not with usable JSON."""


# Hard limit for all model work on one request: every model and key in the chain shares it.
# The browser adds ~2 s for upload and drawing, so a person always sees an end state within 15 s.
MODEL_BUDGET_S = float(os.getenv("MODEL_BUDGET_S", "12"))
# One try may use up to 8 s, so a slow model still leaves room for a backup inside the budget.
PER_TRY_S = 8.0


def api_keys() -> list[str]:
    """GEMINI_API_KEY plus optional backups in GEMINI_API_KEYS (comma-separated).
    A free key runs out of daily quota quickly when many people try the demo; the next key takes over."""
    keys = [os.getenv("GEMINI_API_KEY", "").strip()]
    keys += [k.strip() for k in os.getenv("GEMINI_API_KEYS", "").split(",")]
    return list(dict.fromkeys(k for k in keys if k))


def api_key() -> str:
    keys = api_keys()
    return keys[0] if keys else ""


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
# (key number, model) -> time until which we skip it, after Google said its quota is used up.
_cooldown: dict[tuple[int, str], float] = {}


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
            capture_output=True, timeout=10,
        )
        if proc.returncode != 0:
            raise GeminiError("audio_convert_failed: " + proc.stderr.decode(errors="ignore")[:300])
        with open(dst, "rb") as f:
            return f.read()


def speech_to_noise_db(wav: bytes) -> float | None:
    """How far the loud parts (speech) stand above the quiet parts (background), in dB.
    Measured in code, so it doesn't depend on the model saying the audio was clear.
    Clean recordings measure ~30-40 dB; a crowded clinic or a phone in a pocket ~8-12 dB."""
    try:
        pcm = array.array("h", wav[44:])  # 16-bit mono WAV from to_wav(); skip the header
    except ValueError:
        return None
    n = 800  # 50 ms at 16 kHz
    if len(pcm) < n * 20:
        return None
    levels = []
    for i in range(0, len(pcm) - n, n):
        frame = pcm[i:i + n]
        levels.append(10 * math.log10(sum(x * x for x in frame) / n + 1))
    levels.sort()
    pick = lambda q: levels[int(q * (len(levels) - 1))]  # noqa: E731
    return round(pick(0.95) - pick(0.15), 1)


async def generate_json(prompt: str, schema: dict, audio: bytes | None = None, text: str | None = None,
                        image: bytes | None = None, image_mime: str = "image/jpeg",
                        accurate: bool = False) -> dict:
    keys = api_keys()
    if not keys:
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
    model = ""
    chain_log: list[dict] = []  # every attempt, shown in "Under the hood": model, key, result, ms
    deadline = time.monotonic() + MODEL_BUDGET_S
    out_of_time = False

    def note(model_: str, ki: int, result: str, t0: float) -> None:
        chain_log.append({"model": model_, "key": ki + 1, "result": result,
                          "ms": round((time.monotonic() - t0) * 1000)})

    async with httpx.AsyncClient() as client:
        chain = model_chain(accurate)
        # Every model on the first key, then every model on the next key, and so on.
        # Skip pairs whose quota ran out recently (but never skip all of them).
        pairs = [(i, k, m) for i, k in enumerate(keys) for m in chain]
        live = [p for p in pairs if _cooldown.get((p[0], p[2]), 0) < time.monotonic()] or pairs
        for ki, key, model in live:
            if _cooldown.get((ki, model), 0) > time.monotonic() and len(live) > 1:
                continue  # marked bad during this request (e.g. key rejected)
            url = f"{API_BASE}/models/{model}:generateContent"
            for attempt in range(TRIES_PER_MODEL):
                left = deadline - time.monotonic()
                if left < 1:
                    out_of_time = True
                    break
                t0 = time.monotonic()
                try:
                    r = await client.post(url, json=body, headers={"x-goog-api-key": key},
                                          timeout=httpx.Timeout(min(left, PER_TRY_S), connect=min(left, 5)))
                except httpx.TimeoutException:
                    log.warning("gemini timeout on %s, moving to next model", model)
                    note(model, ki, "timeout", t0)
                    r = None
                    break  # a hung model rarely recovers quickly; try the next one
                except httpx.TransportError as e:  # connection reset / DNS / TLS hiccup
                    log.warning("gemini network error on %s (%s), retrying", model, type(e).__name__)
                    note(model, ki, "network error", t0)
                    r = None
                    await asyncio.sleep(min(1, max(0, deadline - time.monotonic() - 1)))
                    continue
                note(model, ki, "ok" if r.status_code == 200 else f"http {r.status_code}", t0)
                if r.status_code not in RETRYABLE:
                    break
                if _quota_exhausted(r):
                    wait = QUOTA_COOLDOWN_S if "perday" in r.text.lower() else MINUTE_COOLDOWN_S
                    _cooldown[(ki, model)] = time.monotonic() + wait
                    chain_log[-1]["result"] = "quota used up"
                    log.warning("gemini %s on key %d: quota hit, skipping it for %d s", model, ki + 1, wait)
                    break  # retrying this model won't help right now
                log.warning("gemini %s busy (%d), try %d", model, r.status_code, attempt + 1)
                if attempt + 1 < TRIES_PER_MODEL:
                    await asyncio.sleep(min(1.5, max(0, deadline - time.monotonic() - 1)))
            if out_of_time or (r is not None and r.status_code == 200):
                break
            if r is not None and r.status_code in (400, 401, 403) and "api key" in r.text.lower():
                log.warning("key %d rejected, trying the next key", ki + 1)
                for m in chain:  # the key is wrong or disabled for every model
                    _cooldown[(ki, m)] = time.monotonic() + 3600
                continue
            if r is not None and r.status_code not in NEXT_MODEL:
                break  # a real error (bad request): backups won't help
            if r is not None:
                log.warning("gemini %s failed (%d), trying next model", model, r.status_code)
            if time.monotonic() > deadline - 1:
                out_of_time = True
                break
    ok = r is not None and r.status_code == 200
    if not ok and (out_of_time or time.monotonic() > deadline - 1 or (chain_log and chain_log[-1]["result"] == "timeout")):
        raise GeminiTimeout("model_timeout", chain_log)
    if r is None:
        raise GeminiError("gemini_unreachable", chain_log)
    if r.status_code != 200:
        raise GeminiError(f"gemini_http_{r.status_code}: {r.text[:300]}", chain_log)
    data = r.json()
    try:
        text_out = data["candidates"][0]["content"]["parts"][0]["text"]
    except (KeyError, IndexError):
        raise GeminiBadResponse(f"gemini_bad_response: {str(data)[:300]}", chain_log)
    try:
        out = json.loads(text_out)
    except json.JSONDecodeError:
        e = GeminiBadResponse("gemini_bad_json", chain_log)
        e.raw_text = text_out[:400]
        raise e
    if not isinstance(out, dict):
        raise GeminiBadResponse("gemini_not_an_object", chain_log)
    out["_model"] = model  # which model in the chain actually answered
    out["_chain"] = chain_log
    return out
