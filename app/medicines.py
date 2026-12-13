"""Common medicines prescribed in Indian clinics, used to fix misheard names.

Speech-to-text often mishears English medicine names spoken in a Hindi
sentence ("amlo dipin", "metformine", "pan forty"). We match what was heard
against this list. A close match is corrected silently only when it is very
close; otherwise the app asks the patient "Kya ye dawai thi?" with options.
"""

from difflib import SequenceMatcher
import re

# Generic names and very common Indian brand names.
MEDICINES = [
    # BP / heart
    "Amlodipine", "Telmisartan", "Losartan", "Olmesartan", "Cilnidipine", "Ramipril",
    "Enalapril", "Metoprolol", "Atenolol", "Nebivolol", "Carvedilol", "Bisoprolol",
    "Hydrochlorothiazide", "Chlorthalidone", "Furosemide", "Torsemide", "Spironolactone",
    "Isosorbide Mononitrate", "Clopidogrel", "Aspirin", "Ecosprin", "Atorvastatin",
    "Rosuvastatin", "Warfarin", "Telma", "Telma H", "Amlong", "Stamlo", "Rosuvas",
    "Atorva", "Storvas", "Cilacar", "Met XL",
    # Diabetes
    "Metformin", "Glimepiride", "Gliclazide", "Vildagliptin", "Sitagliptin",
    "Teneligliptin", "Dapagliflozin", "Empagliflozin", "Pioglitazone", "Voglibose",
    "Insulin", "Glycomet", "Glycomet GP", "Janumet", "Galvus Met", "Amaryl", "Istamet",
    # Thyroid
    "Thyroxine", "Levothyroxine", "Thyronorm", "Eltroxin", "Carbimazole",
    # Stomach
    "Pantoprazole", "Pan 40", "Pan D", "Pantop", "Omeprazole", "Rabeprazole", "Esomeprazole",
    "Famotidine", "Domperidone", "Ondansetron", "Sucralfate", "Lactulose", "Cremaffin",
    "Digene", "Rantac", "Razo D", "ORS",
    # Pain / fever
    "Paracetamol", "Dolo", "Crocin", "Calpol", "Ibuprofen", "Combiflam",
    "Diclofenac", "Aceclofenac", "Zerodol", "Zerodol SP", "Tramadol", "Etoricoxib",
    # Nerves / vitamins / supplements
    "Pregabalin", "Gabapentin", "Methylcobalamin", "Neurobion Forte", "Becosules",
    "Vitamin D3", "Calcium", "Shelcal", "Folic Acid", "Iron", "Livogen", "Limcee",
    "Zincovit",
    # Allergy / breathing
    "Cetirizine", "Levocetirizine", "Montelukast", "Montair LC", "Fexofenadine",
    "Allegra", "Salbutamol", "Asthalin", "Budesonide", "Duolin", "Deriphyllin",
    # Antibiotics
    "Azithromycin", "Amoxicillin", "Augmentin", "Cefixime", "Cefuroxime",
    "Ciprofloxacin", "Ofloxacin", "Levofloxacin", "Metronidazole", "Doxycycline",
    "Nitrofurantoin",
    # Others
    "Prednisolone", "Allopurinol", "Febuxostat", "Alprazolam", "Clonazepam",
    # More common Indian brands (doctors usually say the brand)
    "Pantocid", "Pantocid DSR", "Pan DSR", "Rabekind", "Omez", "Nexpro", "Aciloc", "Gelusil", "Mucaine",
    "Azithral", "Azee", "Mox", "Novamox", "Taxim O", "Zifi", "Ciplox", "Oflox", "Norflox",
    "Ascoril", "Benadryl", "Grilinctus", "Alex", "Sinarest", "Okacet", "Cetzine", "Levocet", "Avil",
    "Amlokind", "Amlopres", "Telmikind", "Losar", "Repace", "Concor", "Betaloc", "Arkamin",
    "Ecosprin AV", "Clopilet", "Rosuvas F", "Atorlip", "Lipvas",
    "Gluconorm", "Glynase", "Galvus", "Zita Met", "Trajenta", "Jardiance", "Forxiga", "Voglibose MD",
    "Thyrox", "Neomercazole", "Ultracet", "Voveran", "Hifenac", "Nise", "Meftal Spas", "Cyclopam",
    "Drotin", "Buscopan", "Ondem", "Emeset", "Lomotil", "Eldoper", "Sporlac", "Econorm",
    "Uprise D3", "Calcirol", "Ostocalcium", "Orofer XT", "Dexorange", "Evion", "Supradyn",
    "Lasix", "Dytor", "Aldactone", "Seroflo", "Foracort", "Levolin", "Wysolone", "Omnacortil",
    "Zyloric", "Febustat", "Nexito", "Restyl", "Lonazep",
]

AUTO_FIX = 0.88   # very close: correct the spelling without asking
ASK_ABOVE = 0.55  # somewhat close: offer as an option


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
    s = re.sub(r"\d+(\.\d+)?\s*(mg|mcg|ml|gm|g|iu)\b", " ", s)
    s = re.sub(r"[^a-z0-9 ]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def _score(a: str, b: str) -> float:
    a_n, b_n = _norm(a), _norm(b)
    if not a_n or not b_n:
        return 0.0
    full = SequenceMatcher(None, a_n, b_n).ratio()
    no_space = SequenceMatcher(None, a_n.replace(" ", ""), b_n.replace(" ", "")).ratio()
    return max(full, no_space)


def match_medicine(heard: str, llm_confident: bool = True) -> dict:
    """Return {name, needs_check, options} for a heard medicine name."""
    if not heard or not heard.strip():
        return {"name": "", "needs_check": True, "options": [], "score": 0.0, "how": "asked"}

    # Compare with and without a trailing strength: "cilidipine 10" should still match "Cilnidipine".
    m_str = re.match(r"^(.*\S)\s+(\d+(?:\.\d+)?)$", _norm(heard))
    heard_base, strength = (m_str.group(1), m_str.group(2)) if m_str else (heard, "")
    scored = sorted(((max(_score(heard, m), _score(heard_base, m)), m) for m in MEDICINES), reverse=True)
    best_score, best = scored[0]
    # Keep the strength the doctor said when the matched name has none ("Cilnidipine" + "10").
    with_strength = f"{best} {strength}" if strength and not re.search(r"\d", best) else best

    if best_score >= 0.999:
        return {"name": with_strength, "needs_check": not llm_confident, "score": round(best_score, 2),
                "how": "exact" if llm_confident else "asked",
                "options": [with_strength] if llm_confident
                else [with_strength] + [f"{m} {strength}" if strength and not re.search(r"\d", m) else m
                                        for s, m in scored[1:3] if s >= ASK_ABOVE and m != best]}

    if best_score >= AUTO_FIX and llm_confident:
        return {"name": with_strength, "needs_check": False, "options": [with_strength],
                "score": round(best_score, 2), "how": "corrected"}

    # Options carry the strength the doctor said, so picking one keeps it ("Rosuvastatin 10").
    options = [f"{m} {strength}" if strength and not re.search(r"\d", m) else m for s, m in scored[:3] if s >= ASK_ABOVE]
    heard_clean = heard.strip()
    if heard_clean.lower() not in [o.lower() for o in options]:
        options = [heard_clean] + options
    return {"name": options[1] if len(options) > 1 and best_score >= AUTO_FIX else heard_clean,
            "needs_check": True,
            "options": options[:3], "score": round(best_score, 2), "how": "asked"}
