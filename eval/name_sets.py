"""Medicine-name sets: does the app keep each name as said, ask, or mark it unverified?

Set A: names that are in app/data/medicines.json. Each one is right, wrong, asked or unverified.
Set B: names that are not in the list. For this set the server must run with the list in
eval/name_sets/list-without-set-b.json (MEDICINES_FILE), because most of these brands are in the real
list. Each one is unverified, asked, or silently changed (shown as a different name, not marked).

Each clip is spoken Hinglish (one medicine with its timing), sent to /api/visit like the phone does.
"in_transcript" says whether the shown name is also in the model's own transcript: when it is, the
model wrote the wrong name itself, and no check after it can see the difference.

    python eval/name_sets.py A http://localhost:8001
    python eval/name_sets.py B http://localhost:8003      # server started with the Set B list
Writes eval/name_sets/results-A.jsonl or results-B.jsonl, and prints the counts.
"""
import collections
import json
import re
import subprocess
import sys
import time
from difflib import SequenceMatcher
from pathlib import Path

HERE = Path(__file__).resolve().parent / "name_sets"
SETS = {
    "A": [("Crocin 650", "in-list-crocin.mp3"), ("Tazloc 40", "in-list-tazloc.mp3"),
          ("Pantop 40", "in-list-pantop.mp3"), ("Rosuvastatin 10", "in-list-rosuva.mp3")],
    "B": [("Zerodol SP", "not-in-list-zerodolsp.mp3"), ("Rantac 150", "not-in-list-rantac.mp3"),
          ("Augmentin 625", "not-in-list-augmentin.mp3"), ("Shelcal 500", "not-in-list-shelcal.mp3"),
          ("Montek LC", "not-in-list-montek.mp3"), ("Cetzine", "not-in-list-cetzine.mp3")],
}
RUNS = 5
norm = lambda x: re.sub(r"[^a-z0-9]", "", (x or "").lower())  # noqa: E731


def outcome(which: str, target: str, med: dict | None) -> str:
    if med is None:
        return "no medicine returned"
    if med["needs_check"]:
        return "asked"
    if med.get("unverified"):
        return "unverified"
    if norm(med["name"]) == norm(target):
        return "correct"
    return "silently changed" if which == "B" else "wrong"


def main() -> None:
    which, base = sys.argv[1], sys.argv[2].rstrip("/")
    rows = []
    with open(HERE / f"results-{which}.jsonl", "w") as log:
        for target, clip in SETS[which]:
            for run in range(1, RUNS + 1):
                time.sleep(6)  # stay under the free key's per-minute limit
                out = subprocess.run(["curl", "-s", "-m", "30", "-X", "POST", f"{base}/api/visit",
                                      "-F", f"audio=@{HERE / clip}"], capture_output=True, text=True).stdout
                try:
                    d = json.loads(out)
                except json.JSONDecodeError:
                    d = {"error": "not json"}
                if "error" in d:
                    row = {"target": target, "run": run, "outcome": "error", "detail": d["error"]}
                else:
                    meds = d["medicines"]
                    med = max(meds, key=lambda m: SequenceMatcher(None, norm(m["heard_name"]), norm(target)).ratio(),
                              default=None)
                    row = {"target": target, "run": run, "outcome": outcome(which, target, med),
                           "shown": med and med["name"], "heard": med and med["heard_name"],
                           "in_transcript": bool(med) and norm(med["name"].split()[0]) in norm(d["transcript"]),
                           "why": med and med["match"]["why"], "options": med and med["options"],
                           "transcript": d["transcript"], "ms": d["meta"]["ms"]}
                print(json.dumps(row, ensure_ascii=False), flush=True)
                log.write(json.dumps(row, ensure_ascii=False) + "\n")
                rows.append(row)
    print("\ncounts:")
    for target, _ in SETS[which]:
        c = collections.Counter(r["outcome"] for r in rows if r["target"] == target)
        print(f"  {target:16} " + ", ".join(f"{k} {v}" for k, v in sorted(c.items())))
    print("  total            " + ", ".join(f"{k} {v}" for k, v in sorted(collections.Counter(r["outcome"] for r in rows).items())))


if __name__ == "__main__":
    main()
