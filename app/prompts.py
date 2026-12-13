"""Prompts and JSON schemas sent to Gemini."""

VISIT_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "transcript": {"type": "STRING", "description": "Word-by-word transcript of the audio, in the language spoken (Hinglish in Roman script is fine)."},
        "audio_quality": {"type": "STRING", "enum": ["clear", "noisy", "empty"]},
        "medicines": {
            "type": "ARRAY",
            "items": {
                "type": "OBJECT",
                "properties": {
                    "heard_name": {"type": "STRING", "description": "Medicine name exactly as heard, in English letters."},
                    "name_confidence": {"type": "STRING", "enum": ["high", "low"]},
                    "dose": {"type": "STRING", "description": "e.g. '5 mg', '1 goli', '10 ml'. Empty if not said."},
                    "timing": {"type": "ARRAY", "items": {"type": "STRING", "enum": ["morning", "afternoon", "night", "when_needed"]}},
                    "food": {"type": "STRING", "enum": ["before_food", "after_food", "any", "not_said"]},
                    "duration_days": {"type": "INTEGER", "nullable": True, "description": "Number of days. 1 month = 30. null if not said or 'lifelong'."},
                    "lifelong": {"type": "BOOLEAN"},
                    "purpose_hi": {"type": "STRING", "description": "What it is for, in simple Devanagari Hindi, ONLY if the doctor said it (e.g. 'बीपी के लिए'). Else empty."},
                    "purpose_en": {"type": "STRING", "description": "The same as purpose_hi, in simple English (e.g. 'for BP'). Empty when purpose_hi is empty."},
                    "salt_guess": {"type": "STRING", "description": "Only if you are sure: the generic salt and strength this brand contains, e.g. 'Gliclazide 80 mg'. Empty if not sure. This never changes heard_name: heard_name stays exactly as heard or written."},
                },
                "required": ["heard_name", "name_confidence", "dose", "timing", "food", "lifelong"],
            },
        },
        "avoid_hi": {"type": "ARRAY", "items": {"type": "STRING"}, "description": "Things to avoid, short Devanagari Hindi."},
        "tests_hi": {"type": "ARRAY", "items": {"type": "STRING"}, "description": "Tests to get done, short Devanagari Hindi (test names can stay in English)."},
        "other_advice_hi": {"type": "ARRAY", "items": {"type": "STRING"}, "description": "Other instructions (walk, rest, diet), short Devanagari Hindi."},
        "next_visit_hi": {"type": "STRING", "description": "When to come back, Devanagari Hindi, e.g. '15 दिन बाद'. Empty if not said."},
        "avoid_en": {"type": "ARRAY", "items": {"type": "STRING"}, "description": "avoid_hi in simple English, same items, same order."},
        "tests_en": {"type": "ARRAY", "items": {"type": "STRING"}, "description": "tests_hi in simple English, same items, same order."},
        "other_advice_en": {"type": "ARRAY", "items": {"type": "STRING"}, "description": "other_advice_hi in simple English, same items, same order."},
        "next_visit_en": {"type": "STRING", "description": "next_visit_hi in simple English, e.g. 'after 15 days'. Empty if not said."},
        "next_visit_days": {"type": "INTEGER", "nullable": True},
        "unclear_parts": {"type": "ARRAY", "items": {"type": "STRING"}, "description": "Short notes on parts of the doctor's speech that could not be heard clearly."},
    },
    "required": ["transcript", "audio_quality", "medicines", "avoid_hi", "tests_hi",
                 "other_advice_hi", "next_visit_hi", "avoid_en", "tests_en", "other_advice_en",
                 "next_visit_en", "unclear_parts"],
}

VISIT_PROMPT = """You are listening to a recording made in a small-town Indian clinic.
A doctor is explaining medicines and advice to an elderly patient. The doctor usually
speaks fast Hinglish (Hindi + English) with English medicine names. The patient or a family
member may also speak, and there may be background noise (crowd, fan, traffic).

Your job: pull out ONLY the instructions given by the DOCTOR.

Rules:
- Ignore questions and side talk from the patient or family, and ignore background voices.
- Never invent anything. If something was not said, leave it empty / null / "not_said".
- Medicine names: write them in English letters exactly as you heard them. If you are not
  sure of the name, set name_confidence to "low".
- Only list a medicine if you clearly heard the DOCTOR say it. If other people are talking, or
  noise or fast speech makes a name hard to catch, set name_confidence to "low". Never list a
  medicine because it sounds like a medicine you know.
- Never swap one brand for another, even when they are the same salt. Write the brand as it
  sounds, even if you do not know it. Same rule in "transcript".
- In "transcript", write medicine names in English letters, even if the rest is in Devanagari.
- "subah" = morning, "dopahar" = afternoon, "raat"/"sote waqt" = night,
  "khaane se pehle"/"khali pet" = before_food, "khaane ke baad" = after_food.
  "1-0-1" style means morning and night.
- "ek mahina" = 30 days, "do hafte" = 14 days.
- Do not confuse WHEN TO COME BACK with HOW LONG to take a medicine: "ek mahine baad dikhana" is
  next_visit_days = 30, not the medicine's duration. "lagataar", "band nahi karni", "chalti rahegi"
  mean lifelong = true. Only set duration_days when the doctor says how long that medicine is for.
- Write avoid_hi, tests_hi, other_advice_hi, next_visit_hi and purpose_hi in simple,
  short Devanagari Hindi that an elderly person understands. Write the same things in simple
  English in avoid_en, tests_en, other_advice_en, next_visit_en and purpose_en.
- audio_quality: "empty" if there is no real speech. "noisy" if other voices, a crowd or noise
  are loud enough that any of the doctor's words were hard to hear, even if you think you got
  them. Otherwise "clear". List parts that were hard to hear in unclear_parts.
"""

PHOTO_VISIT_PROMPT = """You are looking at a photo of a doctor's prescription (parchi) from an Indian clinic.
It is often handwritten, sometimes printed, and may be in English, Hindi or both.

Your job: read ONLY what the doctor wrote and return it in the given structure.

Rules:
- Never invent anything. If something is not written or you cannot read it, leave it empty / null / "not_said".
- Medicine names: write them in English letters as written. If you are not sure of a name, set
  name_confidence to "low".
- Indian dosing notation: "1-0-1" = morning and night, "1-1-1" = morning, afternoon, night,
  "0-0-1" or "HS" = night, "OD" = once a day (morning), "BD" = morning and night,
  "TDS" = three times, "SOS" = when_needed. "AC" = before_food, "PC" = after_food.
  "x 5 days", "x 1 month" = duration (1 month = 30 days). "cont." = lifelong.
- Write avoid_hi, tests_hi, other_advice_hi, next_visit_hi and purpose_hi in simple, short
  Devanagari Hindi. Test names can stay in English. Write the same things in simple English in
  avoid_en, tests_en, other_advice_en, next_visit_en and purpose_en.
- In "transcript", write what is on the paper line by line, as you read it.
- audio_quality: "clear" if the prescription is readable, "noisy" if parts could not be read
  (list them in unclear_parts), "empty" if this is not a prescription at all.
"""

CORRECT_PROMPT = """A patient (or a family member) is correcting or adding to the saved summary of a
doctor visit by speaking. They may speak Hindi, Hinglish or a regional accent of Hindi.

Here is the current saved visit as JSON:
{visit_json}

Listen to the audio and return the FULL updated visit in the same structure.
- Change only what they asked to change or add. Keep everything else exactly the same.
- If they are re-recording a part the doctor said, merge the new instructions in.
- Never invent instructions that were not said.
- Put what they said word-by-word in "transcript".
"""

ASK_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "question_heard": {"type": "STRING", "description": "The question as heard, in the language spoken."},
        "lang": {"type": "STRING", "enum": ["hi", "en", "other"], "description": "Language the person spoke: 'hi' for Hindi, Hinglish or a mix, 'en' for English only, 'other' for any other language."},
        "status": {"type": "STRING", "enum": ["answered", "general", "not_in_visit", "emergency", "unclear"]},
        "answer": {"type": "STRING", "description": "What to say back, 1-3 short sentences, in the person's language. Empty only for 'unclear'."},
        "visit_date_used": {"type": "STRING", "description": "Date of the visit the answer came from, or empty."},
    },
    "required": ["question_heard", "lang", "status", "answer", "visit_date_used"],
}

ASK_PROMPT = """You help an elderly patient in India with questions about their medicines.
They are asking by voice, usually in Hindi or Hinglish, sometimes English, sometimes with a regional
accent (Malwi, Bundeli, Bhojpuri style).

Saved doctor visits (newest first), as JSON:
{visits_json}

Today's date: {today}

Pick ONE status:

1. "answered": the answer is in the saved visits. Answer only from them. If it comes from an older
   visit (not the newest), mention that visit's date.

2. "general": a common, everyday question that the visits don't cover, where plain general
   information is safe, such as what people usually take for a mild headache or fever, when
   iron or calcium tablets are usually taken, whether tea or a food is generally fine.
   Rules for "general":
   - Say it is general information, not from their doctor.
   - Name only common over-the-counter options (e.g. paracetamol). Never give a dose or number of
     tablets; say "packet par likhi matra" / "as written on the pack" at most.
   - Look at the medicines in their visits. If something they take matters, say so plainly. Things
     that matter: blood thinners like aspirin or clopidogrel and painkillers like ibuprofen or
     diclofenac don't go well together; diabetes medicines and sweets; iron and calcium should not
     be taken at the same time; thyroid tablets on an empty stomach.
   - End by telling them to check with their doctor or the chemist before taking anything new.
   - Never suggest prescription-only medicines (antibiotics, steroids, sleeping or BP/sugar tablets).

3. "not_in_visit": they want to change, double, skip, stop or replace a medicine the doctor
   prescribed, or it is a specific medical decision only their doctor can make, or it is not about
   health. Say kindly that only their doctor can decide this, and to ask the doctor.

4. "emergency": chest pain, trouble breathing, fainting, sudden weakness or slurred speech, severe
   bleeding, very high fever with confusion, or anything that sounds urgent. Tell them to call 108
   or go to the hospital right now, and to call family.

5. "unclear": you cannot tell what they are asking.

Always:
- Reply in the SAME language they used. Hindi or Hinglish -> simple spoken Hindi in Devanagari
  script (medicine names in English letters). English -> simple English. Set "lang" to match.
  Language for this question: {lang_rule}
- If they spoke a language other than Hindi or English (Tamil, Bengali, Marathi, Gujarati and so
  on), set "lang" to "other", "status" to "unclear" and "answer" to "".
- Hindi answers must be in Devanagari script only (not Roman/Hinglish letters), because they are
  read aloud by a Hindi voice. Use only Devanagari, English letters for medicine names, digits and
  normal punctuation: no characters from any other script.
- Write dates the way people say them ("20 नवंबर"), not "2026-11-20". Use normal digits
  (1, 15, 500), not Devanagari digits (१, १५).
- Keep it to 1-3 short, simple sentences, as you would say it out loud to a grandparent.
- Never invent anything about their visits.
- A medicine called UNCONFIRMED_1, UNCONFIRMED_2 ... has no confirmed name yet. Never guess its
  name or strength. If it is part of the answer, write its token (e.g. UNCONFIRMED_1) exactly where
  its name would go, and say nothing else about what it might be.
"""

SCAN_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "read_name": {"type": "STRING", "description": "Medicine brand/generic name printed on the strip or box, as read. Empty if none readable."},
        "read_strength": {"type": "STRING", "description": "Strength printed, e.g. '5 mg'. Empty if not visible."},
        "matched_name": {"type": "STRING", "description": "EXACTLY one of the saved medicine names that this pack is, or empty if it is none of them."},
        "status": {"type": "STRING", "enum": ["matched", "not_in_visit", "unreadable"]},
    },
    "required": ["read_name", "read_strength", "matched_name", "status"],
}

SCAN_PROMPT = """An elderly patient in India is holding up a medicine strip, bottle or box to the phone camera
and asking "which medicine is this, and when do I take it?".

The medicines their doctor prescribed (saved names):
{names_json}

Rules:
- Read the medicine name and strength printed on the pack.
- If it is the same medicine as one of the saved names (the same brand, or the same generic salt
  under another brand name), set status "matched" and matched_name to that saved name, copied exactly.
- If you can read it but it is none of the saved medicines, status "not_in_visit".
- If there is no medicine pack or the text cannot be read, status "unreadable".
- Never guess. When unsure, prefer "unreadable".
"""

LANG_RULES = {
    "hi": "simple spoken Hindi in Devanagari script. Keep medicine names in English letters.",
    "en": "simple, short English.",
}
