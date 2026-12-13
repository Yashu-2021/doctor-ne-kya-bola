"""Dose parser: reads the timing and food rule for each medicine from the words themselves.

The model gives a first answer. This reads the same transcript (what the doctor said, or what was read
off the paper) in plain code and checks it:
  "1-0-1", "1 - 0 - 1", "½-0-½"     -> morning, night  (positions are morning, afternoon, night)
  OD / BD / TDS / QID / HS / SOS   -> the usual Indian prescription shorthand
  subah / dopahar / shaam / raat   -> Hindi and Hinglish words, in Roman or Devanagari
  khane se pehle / khaali pet / AC -> before food;  khane ke baad / PC -> after food
An explicit pattern like 1-0-1 is what the doctor wrote, so it wins over the model's guess.
"""

import re

SLOTS = ["morning", "afternoon", "night"]
_PATTERN = re.compile(r"(?<![\d/])([012]|½|1/2)\s*[-–—]\s*([012]|½|1/2)\s*[-–—]\s*([012]|½|1/2)(?![\d/])")
_SHORT = {
    "od": ["morning"], "bd": ["morning", "night"], "bid": ["morning", "night"],
    "tds": ["morning", "afternoon", "night"], "tid": ["morning", "afternoon", "night"],
    "qid": ["morning", "afternoon", "night"], "hs": ["night"], "sos": ["when_needed"],
}
_WORDS = [
    (r"\b(subah|subeh|savere|morning)\b|सुबह|सवेरे", "morning"),
    (r"\b(dopahar|dopehar|dupahar|lunch|afternoon)\b|दोपहर", "afternoon"),
    (r"\b(shaam|sham|raat|rat|night|sote\s+waqt|sone\s+se\s+pehle)\b|शाम|रात|सोते", "night"),
    (r"\b(zarurat|zaroorat|jarurat|jab\s+dard|jab\s+bukhar|(?:bukhar|bukhaar|dard|zarurat)\s+ho\s+toh?)\b"
     r"|ज़रूरत|जरूरत|(?:बुखार|दर्द)\s+हो\s+तो", "when_needed"),
]
_BEFORE = r"\b(khane\s+se\s+pehle|khaane\s+se\s+pehle|khali\s+pet|khaali\s+pet|empty\s+stomach|before\s+food|ac)\b|खाने\s*से\s*पहले|खाली\s*पेट"
_AFTER = r"\b(khane\s+ke\s+baad|khaane\s+ke\s+baad|after\s+food|pc)\b|खाने\s*के\s*बाद"


def parse(text: str) -> dict:
    """{'timing': [...], 'food': 'before_food'|'after_food'|'', 'from': 'the words it used'}"""
    t = (text or "").lower()
    found, src = [], []
    m = _PATTERN.search(t)
    if m:
        found = [SLOTS[i] for i, v in enumerate(m.groups()) if v not in ("0",)]
        src.append(m.group(0).replace(" ", ""))
    else:
        for w in re.findall(r"[a-z]+", t):
            if w in _SHORT:
                found = list(_SHORT[w]); src.append(w.upper()); break
        if not found:
            for rx, slot in _WORDS:
                hit = re.search(rx, t)
                if hit and slot not in found:
                    found.append(slot); src.append(hit.group(0).strip())
    food = ""
    hit = re.search(_BEFORE, t)
    if hit:
        food = "before_food"; src.append(hit.group(0).strip())
    else:
        hit = re.search(_AFTER, t)
        if hit:
            food = "after_food"; src.append(hit.group(0).strip())
    order = SLOTS + ["when_needed"]
    return {"timing": sorted(found, key=order.index), "food": food, "from": " · ".join(src),
            "explicit": bool(m) or any(s in _SHORT for s in (x.lower() for x in src))}


def _key(name: str) -> str:
    """First 5 letters of the first word: enough to find 'Rosuvas Statins 10' in the transcript."""
    w = re.findall(r"[a-z]+", (name or "").lower())
    return w[0][:5] if w else ""


def segments(names: list[str], transcript: str) -> list[str]:
    """The stretch of transcript that belongs to each medicine: from the start of the phrase its name is
    in ("bukhar ho to Crocin ...") to where the next medicine's phrase starts."""
    low = (transcript or "").lower()
    pos = []
    for n in names:
        k = _key(n)
        pos.append(low.find(k) if len(k) >= 3 else -1)
    found = sorted(p for p in pos if p >= 0)
    starts = {}
    for i, p in enumerate(found):
        prev = found[i - 1] + 1 if i else 0
        cut = max((low.rfind(ch, prev, p) for ch in ".,;!?।\n"), default=-1)
        # no break between two names: the phrase starts at the name itself, never inside the last one
        starts[p] = cut + 1 if cut >= prev else (p if i else 0)
    out = []
    for p in pos:
        if p < 0:
            out.append("")
            continue
        later = [starts[x] for x in found if x > p]
        out.append(transcript[starts[p]:min(later) if later else len(transcript)])
    return out


def check(meds: list[dict], transcript: str) -> None:
    """Add m['dose_check'] to each medicine and fix timing/food where the words are explicit."""
    segs = segments([m.get("heard_name") or m.get("name", "") for m in meds], transcript)
    for m, seg in zip(meds, segs):
        p = parse(seg)
        model_t = sorted(m.get("timing") or [], key=(SLOTS + ["when_needed"]).index)
        result = "nothing to check"
        if p["timing"]:
            if p["timing"] == model_t:
                result = "agrees"
            elif not model_t:
                m["timing"] = p["timing"]; result = "filled in"
            elif p["explicit"]:
                m["timing"] = p["timing"]; result = "corrected"
            else:
                result = "differs, model kept"
        if p["food"] and m.get("food") in (None, "", "not_said"):
            m["food"] = p["food"]
            result = result + ", food filled in" if result != "nothing to check" else "food filled in"
        elif p["food"] and m.get("food") == p["food"] and result == "nothing to check":
            result = "agrees"
        m["dose_check"] = {"from": p["from"], "timing": m.get("timing", []), "food": m.get("food", ""),
                           "result": result}
