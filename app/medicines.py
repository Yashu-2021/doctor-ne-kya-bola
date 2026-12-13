"""Medicine names the app knows, and the matcher that checks a heard name against them.

The names live in data/medicines.json (brand, salt, strength, aliases), checked against
data/medicines.schema.json when the app starts. A bad file stops the app with a clear message.

Three cases, never mixed up:
  1. Heard clearly and in the list (ignoring case, spacing, hyphens, a strength, words like "tab"):
     use it.
  2. Heard clearly but not in the list: show it exactly as heard, marked unverified. No question.
  3. Not heard clearly: ask the patient, offering the heard name first and up to two close known names.
The matcher never swaps a heard name for a similar known one: "Dazloc 40" stays "Dazloc 40".
"""

import json
import os
import re
from difflib import SequenceMatcher
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent / "data"
SCHEMA_FILE = DATA_DIR / "medicines.schema.json"
ASK_ABOVE = 0.55  # a known name at least this close is offered as an option when we ask


# ---------- loading ----------

class MedicineDataError(ValueError):
    pass


_TYPES = {"object": dict, "array": list, "string": str}


def _check(value, schema: dict, path: str, errors: list[str]) -> None:
    """The subset of JSON Schema that medicines.schema.json uses: type, required, properties,
    additionalProperties, items, minItems, minLength, pattern."""
    want = schema.get("type")
    if want and not isinstance(value, _TYPES[want]):
        errors.append(f"{path}: expected {want}")
        return
    if want == "object":
        for key in schema.get("required", []):
            if key not in value:
                errors.append(f"{path}: missing '{key}'")
        props = schema.get("properties", {})
        for key, v in value.items():
            if key in props:
                _check(v, props[key], f"{path}.{key}", errors)
            elif schema.get("additionalProperties") is False:
                errors.append(f"{path}: unknown field '{key}'")
    elif want == "array":
        if len(value) < schema.get("minItems", 0):
            errors.append(f"{path}: needs at least {schema['minItems']} item(s)")
        for i, v in enumerate(value):
            _check(v, schema.get("items", {}), f"{path}[{i}]", errors)
    elif want == "string":
        if len(value) < schema.get("minLength", 0):
            errors.append(f"{path}: shorter than {schema['minLength']}")
        if "pattern" in schema and not re.search(schema["pattern"], value):
            errors.append(f"{path}: '{value}' does not match {schema['pattern']}")


def load_medicines(path: Path, schema_path: Path = SCHEMA_FILE) -> list[dict]:
    try:
        data = json.loads(Path(path).read_text(encoding="utf-8"))
        schema = json.loads(Path(schema_path).read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as e:
        raise MedicineDataError(f"cannot read medicine data: {e}") from e
    errors: list[str] = []
    _check(data, schema, "$", errors)
    if errors:
        raise MedicineDataError(f"{path} does not match the schema:\n  " + "\n  ".join(errors[:20]))
    meds = data["medicines"]
    seen: dict[str, str] = {}
    for m in meds:
        for name in [m["brand"], *m["aliases"]]:
            k = _key(name)
            if not k:
                raise MedicineDataError(f"{path}: '{name}' has no letters left after cleaning")
            if k in seen and seen[k] != m["brand"]:
                raise MedicineDataError(f"{path}: '{name}' ({m['brand']}) clashes with '{seen[k]}'")
            seen[k] = m["brand"]
    return meds


# ---------- normalising ----------

# Spoken strengths inside a name ("Ecosprin seventy five", "Telma chalis"). Longer phrases first,
# so "seventy five" becomes 75 before "five" is seen alone.
NUMBER_WORDS = {
    "six fifty": "650", "five hundred": "500", "two fifty": "250", "one fifty": "150", "two hundred": "200",
    "one thousand": "1000", "seventy five": "75", "twelve point five": "12.5", "two point five": "2.5",
    "paanch sau": "500", "chhe sau pachaas": "650", "pachattar": "75",
    "hundred": "100", "eighty": "80", "sixty": "60", "fifty": "50", "forty": "40", "thirty": "30",
    "twenty five": "25", "twenty": "20", "fifteen": "15", "ten": "10", "five": "5",
    "chalis": "40", "chalees": "40", "pachaas": "50", "bees": "20", "das": "10", "paanch": "5",
}


def _norm(s: str) -> str:
    s = s.lower()
    for w, n in NUMBER_WORDS.items():
        s = re.sub(rf"\b{w}\b", n, s)
    s = re.sub(r"\b(tab|tabs|tablet|tablets|cap|caps|capsule|syp|syr|syrup|susp|drops?|oint|goli|dawai|inj|injection)\b", " ", s)
    s = re.sub(r"(\d+(?:\.\d+)?)\s*(mg|mcg|ml|gm|g|iu)\b", r"\1", s)  # "40 mg" -> "40"
    s = re.sub(r"[^a-z0-9. ]", " ", s)
    s = re.sub(r"(?<!\d)\.|\.(?!\d)", " ", s)  # dots only survive inside numbers (12.5)
    return re.sub(r"\s+", " ", s).strip()


def _key(s: str) -> str:
    """Exact-match key: case, spaces, hyphens and dots between letters do not count."""
    return _norm(s).replace(" ", "")


def _split_strength(norm: str) -> tuple[str, str]:
    """'crocin 650' -> ('crocin', '650'). A name with no trailing number keeps it all."""
    m = re.match(r"^(.*\S)\s+(\d+(?:\.\d+)?)$", norm)
    return (m.group(1), m.group(2)) if m else (norm, "")


def _score(a: str, b: str) -> float:
    a_n, b_n = _norm(a), _norm(b)
    if not a_n or not b_n:
        return 0.0
    return max(SequenceMatcher(None, a_n, b_n).ratio(),
               SequenceMatcher(None, a_n.replace(" ", ""), b_n.replace(" ", "")).ratio())


# ---------- the list, loaded once at startup ----------

MEDICINES_FILE = Path(os.getenv("MEDICINES_FILE") or DATA_DIR / "medicines.json")
ENTRIES: list[dict] = load_medicines(MEDICINES_FILE)
MEDICINES: list[str] = [m["brand"] for m in ENTRIES]  # names only: spelling hint for photos, live captions
_INDEX: dict[str, tuple[dict, str]] = {}
for _m in ENTRIES:
    _INDEX[_key(_m["brand"])] = (_m, "exact")
    for _a in _m["aliases"]:
        _INDEX.setdefault(_key(_a), (_m, "alias"))


def _has_strength(name: str) -> bool:
    """'Pan 40' carries a strength; 'Vitamin D3' and 'Glycomet GP' do not."""
    return re.search(r"\s\d+(?:\.\d+)?$", name) is not None


def _with(name: str, strength: str) -> str:
    """Keep the strength the doctor said when the known name has none ("Crocin" + "650")."""
    return f"{name} {strength}" if strength and not _has_strength(name) else name


def _lookup(heard: str) -> tuple[str, dict, str] | None:
    """Known name for a heard one, or None. Tries the whole name ('pan 40' -> Pan 40), then the name
    without its strength ('crocin 650' -> Crocin + 650)."""
    norm = _norm(heard)
    hit = _INDEX.get(norm.replace(" ", ""))
    if hit:
        return hit[0]["brand"], hit[0], hit[1]
    base, strength = _split_strength(norm)
    hit = _INDEX.get(base.replace(" ", "")) if strength else None
    if hit and not _has_strength(hit[0]["brand"]):
        return _with(hit[0]["brand"], strength), hit[0], hit[1]
    return None


def _close(heard: str, exclude: str = "") -> list[tuple[float, str]]:
    """Known names close to what was heard, best first, carrying the spoken strength."""
    base, strength = _split_strength(_norm(heard))
    scored = sorted(((max(_score(heard, m), _score(base, m)), m) for m in MEDICINES), reverse=True)
    out: list[tuple[float, str]] = []
    for s, m in scored[:6]:
        opt = _with(m, strength)
        if s >= ASK_ABOVE and opt.lower() != exclude.lower() and opt not in [o for _, o in out]:
            out.append((round(s, 2), opt))
    return out


def match_medicine(heard: str, llm_confident: bool = True) -> dict:
    """{name, needs_check, unverified, options, score, how, entry}.
    `llm_confident` means the name was heard clearly (the caller decides: model sure, audio clean,
    name in the transcript). how: 'exact' / 'alias' (case 1), 'unverified' (case 2), 'asked' (case 3).
    A heard name is never replaced by a different one."""
    heard_clean = (heard or "").strip()
    if not heard_clean:
        return {"name": "", "needs_check": True, "unverified": False, "options": [], "score": 0.0,
                "how": "asked", "entry": None}

    found = _lookup(heard_clean)
    if found:
        name, entry, how = found
        known = {"brand": entry["brand"], "salt": entry["salt"]}
        if llm_confident:  # case 1
            return {"name": name, "needs_check": False, "unverified": False, "options": [name], "score": 1.0,
                    "how": how, "entry": known}
        # case 3 with a known name: not heard clearly, so ask, offering it first.
        return {"name": name, "needs_check": True, "unverified": False,
                "options": [name] + [o for _, o in _close(heard_clean, name)][:2],
                "score": 1.0, "how": "asked", "entry": known}

    close = _close(heard_clean, heard_clean)
    score = close[0][0] if close else 0.0
    if llm_confident:  # case 2: shown exactly as heard, marked unverified, no question
        return {"name": heard_clean, "needs_check": False, "unverified": True, "options": [heard_clean],
                "score": score, "how": "unverified", "entry": None}
    # case 3: not heard clearly. The heard name comes first and stays shown until the patient picks.
    return {"name": heard_clean, "needs_check": True, "unverified": False,
            "options": [heard_clean] + [o for _, o in close][:2], "score": score, "how": "asked", "entry": None}
