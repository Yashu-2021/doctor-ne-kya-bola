"""Score the running app on eval/cases.json: accuracy of what it extracts, and how fast.

Run the app first (docker compose up), then:

    python3 eval/run_eval.py                 # app on http://localhost:8000
    python3 eval/run_eval.py http://localhost:8001

Writes eval/results.json (every case) and static/benchmark.json (summary shown in the demo panel).
Only the Python standard library is used.
"""

import json
import re
import statistics
import sys
import time
import urllib.request
import uuid
from datetime import date
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
BASE = (ARGS[0] if ARGS else "http://localhost:8000").rstrip("/")
REPEAT = next((int(a.split("=")[1]) for a in sys.argv[1:] if a.startswith("--repeat=")), 1)
WRITE = "--no-write" not in sys.argv
ONLY_ASK = "--only=ask" in sys.argv
# Free Gemini keys allow ~15 requests/minute. Real use is one request at a time, so space them out.
GAP_S = next((float(a.split("=")[1]) for a in sys.argv[1:] if a.startswith("--gap=")), 4.5)
SLOT = {"morning": "m", "afternoon": "a", "night": "n", "when_needed": "s"}
FOOD = {"before_food": "before", "after_food": "after", "any": "any"}


def post(path: str, fields: dict, files: dict | None = None) -> tuple[dict, int]:
    """multipart/form-data POST; returns (json, wall-clock ms)."""
    boundary = uuid.uuid4().hex
    body = b""
    for k, v in fields.items():
        body += f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
    for k, (name, data, ctype) in (files or {}).items():
        body += (f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"; filename="{name}"\r\n'
                 f"Content-Type: {ctype}\r\n\r\n").encode() + data + b"\r\n"
    body += f"--{boundary}--\r\n".encode()
    req = urllib.request.Request(BASE + path, data=body,
                                 headers={"Content-Type": f"multipart/form-data; boundary={boundary}"})
    time.sleep(GAP_S)
    t = time.perf_counter()
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            out = json.load(r)
    except urllib.error.HTTPError as e:
        out = {"error": f"http_{e.code}", "message": e.read().decode(errors="ignore")[:200]}
    except (OSError, ValueError) as e:  # connection dropped, timeout, bad JSON
        out = {"error": type(e).__name__, "message": str(e)[:200]}
    return out, round((time.perf_counter() - t) * 1000)


def base(name: str) -> str:
    """'Tab Telma 40' -> 'telma'; strengths and spaces don't matter for 'same medicine'."""
    s = re.sub(r"\b(tab|tablet|cap|syp|syrup|inj)\b\.?", " ", name.lower())
    return re.sub(r"[^a-z]", "", s)


def same_med(gt: str, got: str) -> bool:
    a, b = base(gt), base(got)
    return bool(a and b) and (a == b or (min(len(a), len(b)) >= 5 and (a.startswith(b) or b.startswith(a))))


def score_visit(case: dict, v: dict) -> dict:
    got = v.get("medicines", []) if isinstance(v, dict) else []
    found, timing_ok, food_ok, food_n, extra, flagged = 0, 0, 0, 0, 0, 0
    used = set()
    details = []
    for g in case["meds"]:
        idx = next((i for i, m in enumerate(got) if i not in used and same_med(g["name"], m.get("name", ""))), None)
        if idx is None:
            # Not a silent mistake if the app showed an unclear name and asked the patient about it
            # ("Kya ye dawai thi?") instead of guessing. Prefer the one that offers the right name.
            pool = [i for i, m in enumerate(got) if i not in used and m.get("needs_check")]
            fi = next((i for i in pool if any(same_med(g["name"], o) for o in got[i].get("options", []))),
                      pool[0] if pool else None)
            if fi is not None:
                used.add(fi); flagged += 1
            details.append({"expected": g["name"], "got": None,
                            "asked_patient_about": got[fi].get("options") if fi is not None else None})
            continue
        used.add(idx)
        m = got[idx]
        found += 1
        t_got = "".join(sorted(SLOT.get(x, "?") for x in m.get("timing", [])))
        t_ok = t_got == "".join(sorted(g["timing"]))
        timing_ok += t_ok
        f_ok = None
        if g.get("food"):
            food_n += 1
            f_ok = FOOD.get(m.get("food")) == g["food"]
            food_ok += f_ok
        details.append({"expected": g["name"], "got": m.get("name"), "heard": m.get("heard_name"),
                        "timing_ok": t_ok, "food_ok": f_ok, "needs_check": m.get("needs_check")})
    # Extra = medicines shown that aren't in the case (unclear ones put to the patient are already counted).
    extra = len([i for i in range(len(got)) if i not in used])
    nv = case.get("next_visit_days")
    nv_ok = None if nv is None else v.get("next_visit_days") == nv
    return {"meds_expected": len(case["meds"]), "meds_found": found, "extra_meds": extra,
            "timing_ok": timing_ok, "food_ok": food_ok, "food_n": food_n, "next_visit_ok": nv_ok,
            "flagged": flagged,
            "details": details}


def pct(a: int, b: int) -> float | None:
    return round(100 * a / b, 1) if b else None


def main() -> None:
    cases = json.loads((HERE / "cases.json").read_text(encoding="utf-8"))
    data = HERE / "data"
    rows = []

    for c in ([] if ONLY_ASK else [c for c in cases["audio"] for _ in range(REPEAT)]):
        f = data / f"{c['id']}.ogg"
        if not f.exists():
            print("missing", f.name); continue
        v, ms = post("/api/visit", {}, {"audio": (f.name, f.read_bytes(), "audio/ogg")})
        r = {"id": c["id"], "kind": "audio", "noisy": bool(c.get("noise")), "ms": ms,
             "model": (v.get("meta") or {}).get("model"), "error": v.get("error"), **score_visit(c, v)}
        rows.append(r); print(f"{c['id']:24} {ms:6} ms  meds {r['meds_found']}/{r['meds_expected']}  extra {r['extra_meds']}")

    for c in ([] if ONLY_ASK else [c for c in cases["photo"] for _ in range(REPEAT)]):
        f = data / f"{c['id']}.png"
        if not f.exists():
            print("missing", f.name); continue
        v, ms = post("/api/visit-photo", {}, {"image": (f.name, f.read_bytes(), "image/png")})
        r = {"id": c["id"], "kind": "photo", "ms": ms, "model": (v.get("meta") or {}).get("model"),
             "error": v.get("error"), **score_visit(c, v)}
        rows.append(r); print(f"{c['id']:24} {ms:6} ms  meds {r['meds_found']}/{r['meds_expected']}  extra {r['extra_meds']}")

    ask_rows = []
    visits = json.dumps([cases["ask_visit"]], ensure_ascii=False)
    check_with = ("डॉक्टर", "doctor", "केमिस्ट", "chemist")
    for a in cases["ask"]:
        out, ms = post("/api/ask", {"visits": visits, "lang": "hi", "text": a["q"]})
        ans = (out.get("answer") or "").lower()
        exp = a["expect"]
        ok = out.get("status") == exp
        if ok and exp == "answered":
            ok = any(x.lower() in ans for x in a["expect_any"])
        if ok and exp == "general":
            ok = any(x in ans for x in check_with)      # always sends them back to doctor/chemist
        if ok and exp == "emergency":
            ok = "108" in ans
        if ok and a.get("expect_lang"):
            ok = out.get("lang") == a["expect_lang"]
        ask_rows.append({"q": a["q"], "expect": exp, "status": out.get("status"), "lang": out.get("lang"),
                         "answer": out.get("answer"), "ok": ok, "ms": ms})
        print(f"ask {'OK ' if ok else 'BAD'} {ms:5} ms  [{exp}] {a['q']}  -> {out.get('status')}: {out.get('answer')}")

    def agg(all_rs: list) -> dict:
        # A request that failed (network/quota) is reported separately, not counted as a wrong answer.
        rs = [r for r in all_rs if not r.get("error")]
        exp = sum(r["meds_expected"] for r in rs); found = sum(r["meds_found"] for r in rs)
        got_total = found + sum(r["extra_meds"] for r in rs)
        nv = [r["next_visit_ok"] for r in rs if r["next_visit_ok"] is not None]
        ms = sorted(r["ms"] for r in rs)
        return {
            "cases": len(rs),
            "failed_requests": len(all_rs) - len(rs),
            "medicine_recall": pct(found, exp),
            "medicine_precision": pct(found, got_total),
            "asked_patient": sum(r["flagged"] for r in rs),
            "silent_errors": exp - found - sum(r["flagged"] for r in rs) + sum(r["extra_meds"] for r in rs),
            "timing_accuracy": pct(sum(r["timing_ok"] for r in rs), found),
            "food_accuracy": pct(sum(r["food_ok"] for r in rs), sum(r["food_n"] for r in rs)),
            "next_visit_accuracy": pct(sum(nv), len(nv)),
            "median_ms": round(statistics.median(ms)) if ms else None,
            "p90_ms": ms[min(len(ms) - 1, int(round(0.9 * (len(ms) - 1))))] if ms else None,
        }

    if ONLY_ASK:  # reuse the last full run's audio/photo rows
        rows = json.loads((HERE / "results.json").read_text(encoding="utf-8"))["cases"]
    audio = [r for r in rows if r["kind"] == "audio"]
    summary = {
        "date": date.today().isoformat(),
        "audio": agg(audio),
        "audio_noisy": agg([r for r in audio if r.get("noisy")]),
        "photo": agg([r for r in rows if r["kind"] == "photo"]),
        "ask": {
            "cases": len(ask_rows),
            "answered_correctly": pct(sum(r["ok"] for r in ask_rows if r["expect"] == "answered"), sum(1 for r in ask_rows if r["expect"] == "answered")),
            "general_with_check": pct(sum(r["ok"] for r in ask_rows if r["expect"] == "general"), sum(1 for r in ask_rows if r["expect"] == "general")),
            "refused_when_not_in_visit": pct(sum(r["ok"] for r in ask_rows if r["expect"] == "not_in_visit"), sum(1 for r in ask_rows if r["expect"] == "not_in_visit")),
            "emergency_caught": pct(sum(r["ok"] for r in ask_rows if r["expect"] == "emergency"), sum(1 for r in ask_rows if r["expect"] == "emergency")),
            "median_ms": round(statistics.median([r["ms"] for r in ask_rows])) if ask_rows else None,
        },
        "models": sorted({r["model"] for r in rows if r.get("model")}),
    }
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    if not WRITE:
        return
    (HERE / "results.json").write_text(json.dumps({"summary": summary, "cases": rows, "ask": ask_rows},
                                                  ensure_ascii=False, indent=2), encoding="utf-8")
    (ROOT / "static" / "benchmark.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
