"""Harder test: bad-phone-photo prescriptions (eval/hard/*.jpg) and crowded-clinic phone recordings
(eval/hard/*_phone.ogg, made from eval/data). Scored the same way as eval/run_eval.py.

    python3 eval/run_hard.py http://localhost:8000
"""

import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.argv = [sys.argv[0], *(sys.argv[1:] or ["http://localhost:8000"])]
sys.path.insert(0, str(HERE))
import run_eval as ev  # noqa: E402  (reuses post() and score_visit())


def main() -> None:
    hard = json.loads((HERE / "hard" / "cases.json").read_text(encoding="utf-8"))
    base = json.loads((HERE / "cases.json").read_text(encoding="utf-8"))
    rows = []
    for c in hard["photo"]:
        f = HERE / "hard" / f"{c['id']}.jpg"
        v, ms = ev.post("/api/visit-photo", {}, {"image": (f.name, f.read_bytes(), "image/jpeg")})
        rows.append({"id": c["id"], "kind": "photo", "ms": ms, "error": v.get("error"), **ev.score_visit(c, v),
                     "got_names": [(m.get("name"), m.get("timing"), m.get("food"), m.get("needs_check")) for m in v.get("medicines", [])]})
    for c in base["audio"]:
        f = HERE / "hard" / f"{c['id']}_phone.ogg"
        v, ms = ev.post("/api/visit", {}, {"audio": (f.name, f.read_bytes(), "audio/ogg")})
        rows.append({"id": c["id"] + "_phone", "kind": "audio", "ms": ms, "error": v.get("error"), **ev.score_visit(c, v),
                     "got_names": [(m.get("name"), m.get("timing"), m.get("food"), m.get("needs_check")) for m in v.get("medicines", [])]})
    for r in rows:
        print(f"{r['id']:26} {r['ms']:6} ms  found {r['meds_found']}/{r['meds_expected']}  asked {r['flagged']}  "
              f"extra {r['extra_meds']}  timing ok {r['timing_ok']}/{r['meds_found']}  err {r['error']}")
    (HERE / "hard" / "results.json").write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
