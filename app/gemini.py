"""Small Gemini REST client. Audio in, structured JSON out."""

import base64
import json
import os
import subprocess
import tempfile

import httpx

API_BASE = "https://generativelanguage.googleapis.com/v1beta"


class KeyNotSet(Exception):
    pass


class GeminiError(Exception):
    pass


def api_key() -> str:
    return os.getenv("GEMINI_API_KEY", "").strip()


def model_name() -> str:
    return os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip() or "gemini-2.5-flash"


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


async def generate_json(prompt: str, schema: dict, audio: bytes | None = None, text: str | None = None) -> dict:
    key = api_key()
    if not key:
        raise KeyNotSet()

    parts = [{"text": prompt}]
    if text:
        parts.append({"text": "Spoken input (already transcribed): " + text})
    if audio:
        wav = to_wav(audio)
        parts.append({"inline_data": {"mime_type": "audio/wav", "data": base64.b64encode(wav).decode()}})

    body = {
        "contents": [{"role": "user", "parts": parts}],
        "generationConfig": {
            "temperature": 0.1,
            "responseMimeType": "application/json",
            "responseSchema": schema,
        },
    }
    url = f"{API_BASE}/models/{model_name()}:generateContent"
    async with httpx.AsyncClient(timeout=120) as client:
        r = await client.post(url, json=body, headers={"x-goog-api-key": key})
    if r.status_code != 200:
        raise GeminiError(f"gemini_http_{r.status_code}: {r.text[:300]}")
    data = r.json()
    try:
        out = data["candidates"][0]["content"]["parts"][0]["text"]
        return json.loads(out)
    except (KeyError, IndexError, json.JSONDecodeError) as e:
        raise GeminiError(f"gemini_bad_response: {e}: {str(data)[:300]}")
