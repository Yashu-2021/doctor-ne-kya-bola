"""Build the test inputs once: TTS doctor audio (with clinic noise) and handwritten prescription photos.

Needs: GEMINI_API_KEY in the environment (for text-to-speech), ffmpeg and google-chrome on PATH.
Outputs go to eval/data/ and are reused by run_eval.py. Already-built files are skipped.

    GEMINI_API_KEY=... python3 eval/make_data.py
"""

import base64
import html
import json
import os
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATA = HERE / "data"
TTS_MODELS = ["gemini-2.5-flash-preview-tts", "gemini-3.1-flash-tts-preview", "gemini-3.8-flash-tts"]


def tts(text: str, key: str) -> bytes:
    """Return 24 kHz 16-bit mono PCM of the text, spoken like a busy Indian doctor."""
    body = json.dumps({
        "contents": [{"parts": [{"text": "Say this in natural, fairly fast Hinglish, like a busy doctor in a small-town Indian clinic: " + text}]}],
        "generationConfig": {"responseModalities": ["AUDIO"]},
    }).encode()
    last = ""
    for model in TTS_MODELS:
        for attempt in range(3):
            req = urllib.request.Request(
                f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                data=body, headers={"x-goog-api-key": key, "Content-Type": "application/json"})
            try:
                with urllib.request.urlopen(req, timeout=120) as r:
                    data = json.load(r)
                return base64.b64decode(data["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
            except Exception as e:  # noqa: BLE001 - try next attempt/model
                last = f"{model}: {e}"
                time.sleep(3 * (attempt + 1))
    raise RuntimeError("TTS failed: " + last)


def make_audio(case: dict, key: str) -> None:
    out = DATA / f"{case['id']}.ogg"
    if out.exists():
        return
    pcm = tts(case["say"], key)
    with tempfile.TemporaryDirectory() as d:
        raw = Path(d) / "v.pcm"
        raw.write_bytes(pcm)
        voice = ["-f", "s16le", "-ar", "24000", "-ac", "1", "-i", str(raw)]
        if case.get("noise"):
            # Clinic noise: pink noise (fan/crowd hiss) + a low murmur, mixed under the voice.
            n = case["noise"]
            graph = (f"anoisesrc=color=pink:amplitude={n}:sample_rate=24000[pink];"
                     f"anoisesrc=color=brown:amplitude={n * 1.4}:sample_rate=24000,lowpass=f=600[mur];"
                     "[0:a][pink][mur]amix=inputs=3:duration=first:normalize=0[out]")
            cmd = ["ffmpeg", "-loglevel", "error", "-y", *voice, "-filter_complex", graph, "-map", "[out]",
                   "-c:a", "libopus", "-b:a", "32k", str(out)]
        else:
            cmd = ["ffmpeg", "-loglevel", "error", "-y", *voice, "-c:a", "libopus", "-b:a", "32k", str(out)]
        subprocess.run(cmd, check=True)
    print("audio", out.name)


def make_photo(case: dict) -> None:
    out = DATA / f"{case['id']}.png"
    if out.exists():
        return
    font = case["font"]
    lines = "".join(f"<div>{html.escape(x)}</div>" for x in case["lines"])
    page = f"""<html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family={font.replace(' ', '+')}&display=block"></head>
<body style="margin:0;background:#7d6d5a;display:grid;place-items:center;height:100vh">
<div style="width:620px;min-height:640px;background:#fdfcf6;transform:rotate(-2.5deg);padding:24px 34px;
 box-shadow:0 22px 44px rgba(0,0,0,.45);font-family:'{font}',cursive;color:#16257a;font-size:36px;line-height:1.55">
<div style="font-family:Georgia,serif;color:#333;text-align:center;border-bottom:2px solid #333;padding-bottom:6px;font-size:22px;line-height:1.3">
<b style="font-size:26px">Dr. A. Verma, MBBS MD</b><br>Verma Clinic, Main Bazaar</div>
<div style="font-size:30px;margin:8px 0">Pt: Ramesh Kumar  58/M</div>{lines}</div></body></html>"""
    with tempfile.TemporaryDirectory() as d:
        f = Path(d) / "p.html"
        f.write_text(page, encoding="utf-8")
        subprocess.run(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox", f"--user-data-dir={d}/c",
                        "--window-size=820,920", "--hide-scrollbars", "--virtual-time-budget=6000",
                        f"--screenshot={out}", f.as_uri()], check=True, capture_output=True)
    print("photo", out.name)


def main() -> None:
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not key:
        sys.exit("Set GEMINI_API_KEY")
    DATA.mkdir(exist_ok=True)
    cases = json.loads((HERE / "cases.json").read_text(encoding="utf-8"))
    for c in cases["photo"]:
        make_photo(c)
    for c in cases["audio"]:
        try:
            make_audio(c, key)
        except RuntimeError as e:
            print("skip", c["id"], e)


if __name__ == "__main__":
    main()
