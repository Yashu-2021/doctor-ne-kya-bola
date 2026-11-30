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
                },
                "required": ["heard_name", "name_confidence", "dose", "timing", "food", "lifelong"],
            },
        },
        "avoid_hi": {"type": "ARRAY", "items": {"type": "STRING"}, "description": "Things to avoid, short Devanagari Hindi."},
        "tests_hi": {"type": "ARRAY", "items": {"type": "STRING"}, "description": "Tests to get done, short Devanagari Hindi (test names can stay in English)."},
        "other_advice_hi": {"type": "ARRAY", "items": {"type": "STRING"}, "description": "Other instructions (walk, rest, diet), short Devanagari Hindi."},
        "next_visit_hi": {"type": "STRING", "description": "When to come back, Devanagari Hindi, e.g. '15 दिन बाद'. Empty if not said."},
        "next_visit_days": {"type": "INTEGER", "nullable": True},
        "unclear_parts": {"type": "ARRAY", "items": {"type": "STRING"}, "description": "Short notes on parts of the doctor's speech that could not be heard clearly."},
    },
    "required": ["transcript", "audio_quality", "medicines", "avoid_hi", "tests_hi",
                 "other_advice_hi", "next_visit_hi", "unclear_parts"],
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
- "subah" = morning, "dopahar" = afternoon, "raat"/"sote waqt" = night,
  "khaane se pehle"/"khali pet" = before_food, "khaane ke baad" = after_food.
  "1-0-1" style means morning and night.
- "ek mahina" = 30 days, "do hafte" = 14 days.
- Do not confuse WHEN TO COME BACK with HOW LONG to take a medicine: "ek mahine baad dikhana" is
  next_visit_days = 30, not the medicine's duration. "lagataar", "band nahi karni", "chalti rahegi"
  mean lifelong = true. Only set duration_days when the doctor says how long that medicine is for.
- Write avoid_hi, tests_hi, other_advice_hi, next_visit_hi and purpose_hi in simple,
  short Devanagari Hindi that an elderly person understands.
- audio_quality: "empty" if there is no real speech, "noisy" if parts of the doctor's
  instructions were lost to noise, otherwise "clear". List lost parts in unclear_parts.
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
  Devanagari Hindi. Test names can stay in English.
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
        "status": {"type": "STRING", "enum": ["answered", "not_in_visit", "unclear"]},
        "answer": {"type": "STRING", "description": "Answer in 1-2 short sentences. Empty if status is not 'answered'."},
        "visit_date_used": {"type": "STRING", "description": "Date of the visit the answer came from, or empty."},
    },
    "required": ["question_heard", "status", "answer", "visit_date_used"],
}

ASK_PROMPT = """You help an elderly patient in India remember what their doctor said.
They are asking a question by voice, usually in Hindi or Hinglish, sometimes with a regional
accent (Malwi, Bundeli, Bhojpuri style).

Saved doctor visits (newest first), as JSON:
{visits_json}

Today's date: {today}

Rules:
- Answer ONLY from the saved visits. Never give your own medical advice, never suggest a
  medicine, dose or change that is not in the visits.
- If the answer is not in the visits, set status "not_in_visit".
- If you cannot understand what is being asked, set status "unclear".
- Keep the answer to 1-2 short, simple sentences, as you would say it out loud to a grandparent.
- If the answer comes from an older visit (not the newest one), mention that visit's date.
- Answer language: {lang_rule}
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
- If it is the same medicine as one of the saved names (same brand, or same generic salt, e.g.
  "Amlokind 5" is Amlodipine; "Pantocid 40" is Pantoprazole / Pan 40), set status "matched" and
  matched_name to that saved name, copied exactly.
- If you can read it but it is none of the saved medicines, status "not_in_visit".
- If there is no medicine pack or the text cannot be read, status "unreadable".
- Never guess. When unsure, prefer "unreadable".
"""

LANG_RULES = {
    "hi": "simple spoken Hindi in Devanagari script. Keep medicine names in English letters.",
    "en": "simple, short English.",
}
