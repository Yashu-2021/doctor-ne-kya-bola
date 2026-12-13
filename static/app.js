/* Doctor Ne Kya Bola: voice-first frontend.
 * Visits are saved only on this phone (localStorage).
 */
(() => {
  "use strict";

  // ---------- text ----------
  const T = {
    hi: {
      record_btn: "डॉक्टर की बात रिकॉर्ड करो",
      record_sub: "क्लिनिक में, डॉक्टर के बोलते समय",
      ask_btn: "पूछो",
      ask_sub: "घर पर, कौन सी दवाई कब लेनी है",
      tagline: "पर्ची पढ़ नहीं पाते? अब सुन लीजिए।",
      step_record: "रिकॉर्ड",
      step_check: "सुनो और जाँचो",
      step_ask: "कभी भी पूछो",
      privacy_note: "आपकी पर्चियाँ सिर्फ़ आपके फ़ोन में रहती हैं",
      today_title: "आज की खुराक",
      today_hint: "दवाई ले ली? उसके गोले पर दबाइए",
      now: "अभी",
      all_done: "आज की सब दवाई ले लीं",
      tap_to_stop: "बोल रहे हैं… रोकने के लिए दबाइए",
      saved_big: "जाँचा गया",
      proc_steps: ["आवाज़ सुन रहे हैं", "दवाइयाँ और सलाह निकाल रहे हैं", "दवाई के नाम जाँच रहे हैं"],
      say_taken: (n) => `ठीक है, ${n} ले ली।`,
      say_slot: (slot, names) => `${slot} की दवाई: ${names}।`,
      scan_btn: "दवाई दिखाओ",
      scan_sub: "पत्ता कैमरे के सामने रखो, बताएँगे कब लेनी है",
      new_badge: "नया",
      scan_hint: "दवाई का पत्ता कैमरे के सामने रखिए",
      scan_upload: "या फ़ोटो चुनिए",
      scan_looking: "देख रहे हैं…",
      scan_no_camera: "कैमरा नहीं खुला। नीचे “फ़ोटो चुनिए” दबाइए।",
      scan_again: "दूसरी दवाई दिखाओ",
      mark_taken: "अभी ले ली",
      read_on_pack: "पत्ते पर लिखा है",
      say_scan_match: "ये दवाई है:",
      say_scan_not_in_visit: (n) => `${n ? "ये " + n + " है। " : ""}ये दवाई डॉक्टर की रिकॉर्डिंग में नहीं है। डॉक्टर से पूछ लीजिए।`,
      say_scan_unreadable: "नाम साफ़ नहीं दिखा। पत्ते का नाम वाला हिस्सा कैमरे के पास रखिए।",
      say_scan_none: "पहले डॉक्टर की बात रिकॉर्ड कीजिए, फिर दवाई दिखाइए।",
      live_caption: "लाइव सुन रहे हैं",
      or_add: "या ऐसे जोड़ें",
      chart_title: "आज का पूरा चार्ट",
      stamp_taken: "सब ले लीं",
      install_title: "फ़ोन में ऐप की तरह जोड़ें",
      remind_off_title: "दवाई का रिमाइंडर चालू करें", remind_off_sub: "दवाई के समय फ़ोन बोल कर याद दिलाएगा",
      remind_on_title: "रिमाइंडर चालू है",
      remind_sheet_title: "कब याद दिलाएँ?", remind_save: "सेव करो और चालू करो", remind_off_btn: "रिमाइंडर बंद करो",
      remind_test: "अभी आज़माएँ (10 सेकंड में)", remind_test_set: "10 सेकंड में रिमाइंडर आएगा",
      remind_note: "ऐप खुला हो या पीछे चल रहा हो, तब याद दिलाएगा।",
      remind_pop_kicker: "दवाई का समय", remind_taken: "ले ली", remind_snooze: "10 मिनट बाद याद दिलाओ",
      remind_none: "अभी कोई दवाई बाकी नहीं है।",
      say_reminder: (slot, names) => `${slot} की दवाई का समय हो गया। ${names} लेनी है।`,
      install_sub: "होम स्क्रीन पर आइकन, बिना इंटरनेट भी खुलेगा",
      q_record: "रिकॉर्ड", q_record_sub: "डॉक्टर की बात",
      q_photo: "पर्ची फ़ोटो", q_photo_sub: "लिखी हुई पर्ची",
      q_ask_sub: "बोल कर सवाल", q_scan_sub: "पत्ता दिखाओ",
      last_parchi: "आख़िरी पर्ची", and_more: (n) => `और ${n} दवाई`,
      label_from_parchi: "डॉक्टर की पर्ची से",
      label_general: "आम जानकारी · डॉक्टर की पर्ची में नहीं है",
      label_ask_doctor: "ये डॉक्टर ही बता सकते हैं",
      label_emergency: "तुरंत मदद लीजिए",
      say_emergency: "ये ज़रूरी लग रहा है। अभी 108 पर फ़ोन कीजिए या अस्पताल जाइए, और घर वालों को बताइए।",
      call_108: "108 पर फ़ोन करें",
      slot_done: (s) => `${s} की सब दवाई ले लीं`,
      missed_title: "इन पर अभी टिक नहीं लगा:",
      missed_sub: "अगर ले ली थी तो चार्ट में टिक लगा दीजिए। कोई शक हो तो डॉक्टर से पूछिए।",
      tab_today: "आज", tab_new: "नई पर्ची", tab_scan: "पहचानो", tab_parchis: "पर्चियाँ",
      sheet_title: "नई पर्ची कैसे जोड़ें?",
      greet_morning: "सुप्रभात", greet_day: "नमस्ते", greet_evening: "शुभ संध्या",
      now_kicker: "अभी लेनी है", next_kicker: "अगली खुराक",
      slot_medicines: (s) => `${s} की दवाई`,
      now_done_sub: "बहुत बढ़िया। कल सुबह फिर याद दिलाएँगे।",
      now_empty_title: "अभी कोई पर्ची नहीं है",
      now_empty_sub: "डॉक्टर की बात रिकॉर्ड कीजिए, या पर्ची की फ़ोटो लीजिए।",
      now_empty_btn: "पहली पर्ची जोड़ें",
      add_photo: "पर्ची की फ़ोटो",
      add_photo_sub: "डॉक्टर की लिखी पर्ची",
      add_audio: "वॉइस नोट",
      add_audio_sub: "WhatsApp या पुरानी रिकॉर्डिंग",
      from_photo: "फ़ोटो से पढ़ी",
      read_in: (s) => `${s} सेकंड में तैयार`,
      listening: "सुन रहे हैं, बोलिए",
      say_med_unsure: "एक दवाई का नाम साफ़ नहीं सुना, उसे अभी पूछते हैं।",
      say_pick_numbered: (opts) => `कौन सी दवाई थी? ${opts.map((o, i) => `${["पहला", "दूसरा", "तीसरा"][i]}: ${o}`).join("। ")}। पहला, दूसरा बोलिए, या “पता नहीं”।`,
      say_pick_tap: "समझ नहीं आया। स्क्रीन पर सही नाम दबा दीजिए।",
      fail_timeout: "जवाब 12 सेकंड में नहीं आया। फिर से कोशिश कीजिए।",
      fail_busy: "पढ़ने वाली सेवा अभी व्यस्त है। थोड़ी देर में फिर कोशिश कीजिए।",
      fail_bad: "जवाब आया, पर उसे पढ़ा नहीं जा सका। फिर से कोशिश कीजिए।",
      fail_audio: "ये ऑडियो फ़ाइल खुल नहीं पाई। कोई दूसरी फ़ाइल चुनिए।",
      fail_network: "इंटरनेट नहीं मिला। कनेक्शन देखकर फिर कोशिश कीजिए।",
      fail_no_meds_audio: "इसमें किसी दवाई का नाम नहीं मिला।",
      fail_no_meds_photo: "इस फ़ोटो में किसी दवाई का नाम नहीं पढ़ा जा सका।",
      fail_heard: "हमने ये सुना:",
      fail_read: "हमने ये पढ़ा:",
      fail_retry: "फिर से कोशिश",
      fail_record_again: "फिर से रिकॉर्ड करें",
      fail_retake: "फ़ोटो फिर से लें",
      fail_sample: "सैंपल चलाइए",
      fail_home: "होम",
      proc_steps_photo: ["पर्ची पढ़ रहे हैं", "डॉक्टर की लिखावट समझ रहे हैं", "दवाई के नाम जाँच रहे हैं"],
      say_reading_parchi: "पर्ची पढ़ रहे हैं, एक सेकंड।",
      say_parchi_said: "पर्ची में लिखा है:",
      say_not_parchi: "ये पर्ची साफ़ नहीं पढ़ी गई। पूरी पर्ची रोशनी में, सीधी रखकर फ़ोटो लीजिए।",
      file_too_big: "ये फ़ाइल बहुत बड़ी है। छोटी फ़ाइल चुनिए।",
      date_label: "दिनांक",
      parchi_title: "डॉक्टर की पर्ची",
      stamp_text: "जाँचा",
      slot_short: { morning: "सुबह", afternoon: "दोपहर", night: "रात" },
      past_visits: "पुरानी पर्चियाँ",
      no_visits: "अभी कोई विज़िट नहीं है।",
      running_label: "अभी चल रही",
      med_count: (n) => (n === 1 ? "1 दवाई" : `${n} दवाइयाँ`),
      next_doc: "अगली विज़िट",
      in_days: (n) => (n === 0 ? "आज" : n === 1 ? "कल" : `${n} दिन बाद`),
      empty_title: "अभी कोई पर्ची नहीं",
      empty_sub: "डॉक्टर की बात रिकॉर्ड करें, या पर्ची की फ़ोटो डालें।",
      add_first: "पहली पर्ची जोड़ें",
      from_voice: "आवाज़ से",
      your_meds_ask: "अपनी दवाई के बारे में:",
      ask_when: (n) => `${n} कब लेनी है?`,
      stop: "रोक दो",
      rec_hint: "डॉक्टर की बात सुन रहे हैं… पूरा होने पर “रोक दो” दबाइए।",
      rec_hint_fix: "बोलिए, क्या बदलना है… बोलने के बाद रुक जाइए।",
      rec_hint_part: "डॉक्टर से वो हिस्सा दोबारा सुनिए… फिर “रोक दो” दबाइए।",
      processing: "एक सेकंड, समझ रहे हैं…",
      is_it_right: "क्या ये सही है?",
      listening_yesno: "“हाँ” या “ना” बोलिए",
      yes: "हाँ",
      no: "ना",
      what_wrong: "कौन सी बात गलत है?",
      fix_voice: "बोल कर बताओ",
      fix_edit: "खुद ठीक करो",
      save_changes: "बदलाव सेव करो",
      share_family: "परिवार को भेजो",
      play_all: "पूरा सुनाओ",
      delete_visit: "ये विज़िट हटाओ",
      transcript: "पूरी रिकॉर्डिंग का टेक्स्ट",
      ask_hint: "माइक दबाइए और अपना सवाल बोलिए",
      ask_listening: "सुन रहे हैं… बोलने के बाद रुक जाइए",
      ask_thinking: "एक सेकंड, समझ रहे हैं…",
      about_medicine: "दवाई के बारे में",
      about_next_visit: "अगली विज़िट",
      type_instead: "टाइप करके पूछें",
      send: "भेजो",
      try_asking: "ऐसे पूछ सकते हैं:",
      // spoken
      say_consent: "डॉक्टर से एक बार पूछ लीजिए कि रिकॉर्ड कर सकते हैं।",
      say_processing: "एक सेकंड, समझ रहे हैं।",
      say_doctor_said: "डॉक्टर ने बताया:",
      say_confirm: "क्या ये सही है? हाँ या ना बोलिए।",
      say_saved: "ठीक है, सेव हो गया।",
      say_what_wrong: "कौन सी बात गलत है? बोल कर बताइए।",
      say_noisy: "आवाज़ साफ़ नहीं आई, डॉक्टर से एक बार दोबारा सुन लीजिए।",
      say_empty: "कुछ सुनाई नहीं दिया। एक बार फिर से रिकॉर्ड कीजिए।",
      say_not_found: "ये बात डॉक्टर की रिकॉर्डिंग में नहीं है, डॉक्टर से पूछ लीजिए।",
      say_unclear: "आप दवाई के बारे में पूछ रहे हैं या अगली विज़िट के बारे में?",
      say_pick_med: "पहले दवाई का नाम चुनिए।",
      say_key: "अभी ये सुविधा चालू नहीं है, key सेट नहीं है।",
      say_no_visits: "अभी कोई विज़िट सेव नहीं है। पहले डॉक्टर की बात रिकॉर्ड कीजिए।",
      say_yesno_tap: "समझ नहीं आया। नीचे हाँ या ना दबाइए।",
      say_med_check: (opts) => `एक दवाई का नाम साफ़ नहीं सुना। क्या ये ${opts} थी?`,
      // labels
      avoid: "ये नहीं करना",
      tests: "टेस्ट करवाने हैं",
      next_visit: "दोबारा दिखाना है",
      other: "और सलाह",
      med_check: "क्या ये दवाई थी?",
      dont_know: "पता नहीं, डॉक्टर से पूछेंगे",
      noisy_warn: "आवाज़ साफ़ नहीं आई। कुछ बातें छूट गई हो सकती हैं।",
      record_part: "वो हिस्सा दोबारा रिकॉर्ड करो",
      key_banner: "Key not set: GEMINI_API_KEY नहीं है। सैंपल विज़िट देख और सुन सकते हैं, पर नई रिकॉर्डिंग और सवाल के लिए key चाहिए।",
      mic_denied: "माइक की इजाज़त नहीं मिली। ब्राउज़र में माइक allow कीजिए।",
      server_error: "कुछ गड़बड़ हुई। थोड़ी देर बाद फिर कोशिश कीजिए।",
      sample: "सैंपल",
      not_confirmed: "जाँच बाकी",
      clarify_med_q: "मेरी दवाइयाँ कब और कैसे लेनी हैं?",
      clarify_visit_q: "डॉक्टर ने दोबारा कब बुलाया है?",
      delete_confirm: "ये विज़िट हटानी है?",
      share_head: "🩺 डॉक्टर विज़िट",
      medicines: "दवाइयाँ",
    },
    en: {
      record_btn: "Record the doctor",
      record_sub: "At the clinic, while the doctor talks",
      ask_btn: "Ask",
      ask_sub: "At home: which medicine, when",
      tagline: "Can't read the prescription? Now just listen.",
      step_record: "Record",
      step_check: "Hear & check",
      step_ask: "Ask anytime",
      privacy_note: "Your prescriptions stay only on your phone",
      today_title: "Today's medicines",
      today_hint: "Took it? Tap its circle",
      now: "Now",
      all_done: "All of today's medicines taken",
      tap_to_stop: "Speaking… tap to stop",
      saved_big: "Checked",
      proc_steps: ["Listening to the audio", "Finding medicines and advice", "Checking medicine names"],
      say_taken: (n) => `Okay, ${n} taken.`,
      say_slot: (slot, names) => `${slot} medicines: ${names}.`,
      scan_btn: "Show medicine",
      scan_sub: "Hold the strip to the camera, we'll say when to take it",
      new_badge: "NEW",
      scan_hint: "Hold the medicine strip in front of the camera",
      scan_upload: "or choose a photo",
      scan_looking: "Looking…",
      scan_no_camera: "Camera did not open. Tap “choose a photo” below.",
      scan_again: "Show another medicine",
      mark_taken: "Taken now",
      read_on_pack: "Written on the pack",
      say_scan_match: "This medicine is:",
      say_scan_not_in_visit: (n) => `${n ? "This is " + n + ". " : ""}This medicine is not in the doctor's recording. Please ask the doctor.`,
      say_scan_unreadable: "I could not read the name. Hold the name part closer to the camera.",
      say_scan_none: "First record the doctor, then show the medicine.",
      live_caption: "Listening live",
      or_add: "Or add from",
      chart_title: "Today's chart",
      stamp_taken: "ALL TAKEN",
      install_title: "Add to your phone like an app",
      remind_off_title: "Turn on medicine reminders", remind_off_sub: "The phone will say it out loud at dose time",
      remind_on_title: "Reminders on",
      remind_sheet_title: "When should we remind you?", remind_save: "Save and turn on", remind_off_btn: "Turn reminders off",
      remind_test: "Try it now (in 10 seconds)", remind_test_set: "Reminder in 10 seconds",
      remind_note: "Works while the app is open or running in the background.",
      remind_pop_kicker: "Medicine time", remind_taken: "Taken", remind_snooze: "Remind me in 10 minutes",
      remind_none: "No medicines left to take right now.",
      say_reminder: (slot, names) => `It's time for your ${slot} medicines: ${names}.`,
      install_sub: "Icon on the home screen, opens even offline",
      q_record: "Record", q_record_sub: "the doctor",
      q_photo: "Prescription photo", q_photo_sub: "handwritten",
      q_ask_sub: "by voice", q_scan_sub: "show a strip",
      last_parchi: "Latest prescription", and_more: (n) => `${n} more`,
      label_from_parchi: "From the doctor's prescription",
      label_general: "General information · not from your doctor",
      label_ask_doctor: "Only your doctor can decide this",
      label_emergency: "Get help now",
      say_emergency: "This sounds urgent. Call 108 or go to the hospital now, and tell your family.",
      call_108: "Call 108",
      slot_done: (s) => `${s} medicines taken`,
      missed_title: "Not ticked yet:",
      missed_sub: "If you took them, tick them in the chart. If unsure, ask the doctor.",
      tab_today: "Today", tab_new: "Add", tab_scan: "Identify", tab_parchis: "History",
      sheet_title: "How do you want to add it?",
      greet_morning: "Good morning", greet_day: "Namaste", greet_evening: "Good evening",
      now_kicker: "Take now", next_kicker: "Next dose",
      slot_medicines: (s) => `${s} medicines`,
      now_done_sub: "Well done. We'll remind you again tomorrow morning.",
      now_empty_title: "No prescription yet",
      now_empty_sub: "Record the doctor, or take a photo of the prescription.",
      now_empty_btn: "Add your first prescription",
      add_photo: "Prescription photo",
      add_photo_sub: "The doctor's written prescription",
      add_audio: "Voice note",
      add_audio_sub: "WhatsApp or an old recording",
      from_photo: "Read from photo",
      read_in: (s) => `ready in ${s} s`,
      listening: "Listening, go ahead",
      say_med_unsure: "I did not hear one medicine name clearly. I will ask about it now.",
      say_pick_numbered: (opts) => `Which medicine was it? ${opts.map((o, i) => `${["First", "Second", "Third"][i]}: ${o}`).join(". ")}. Say first, second, or “don't know”.`,
      say_pick_tap: "I did not catch that. Please tap the right name on the screen.",
      fail_timeout: "No answer came within 12 seconds. Please try again.",
      fail_busy: "The reading service is busy right now. Please try again in a moment.",
      fail_bad: "An answer came back, but it could not be read. Please try again.",
      fail_audio: "This audio file could not be opened. Please choose another file.",
      fail_network: "No internet connection. Check it and try again.",
      fail_no_meds_audio: "No medicine name was found in this.",
      fail_no_meds_photo: "No medicine name could be read in this photo.",
      fail_heard: "What we heard:",
      fail_read: "What we read:",
      fail_retry: "Try again",
      fail_record_again: "Record again",
      fail_retake: "Take the photo again",
      fail_sample: "Use the sample",
      fail_home: "Home",
      proc_steps_photo: ["Reading the prescription", "Understanding the handwriting", "Checking medicine names"],
      say_reading_parchi: "Reading the prescription, one second.",
      say_parchi_said: "The prescription says:",
      say_not_parchi: "I could not read this prescription. Take a photo of the whole prescription, straight and in good light.",
      file_too_big: "This file is too big. Please choose a smaller one.",
      date_label: "Date",
      parchi_title: "Doctor's prescription",
      stamp_text: "CHECKED",
      slot_short: { morning: "Morn", afternoon: "Noon", night: "Night" },
      past_visits: "Past prescriptions",
      no_visits: "No visits yet.",
      running_label: "Running now",
      med_count: (n) => `${n} medicine${n === 1 ? "" : "s"}`,
      next_doc: "Next visit",
      in_days: (n) => (n === 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`),
      empty_title: "No prescriptions yet",
      empty_sub: "Record the doctor, or add a photo of the prescription.",
      add_first: "Add the first one",
      from_voice: "From voice",
      your_meds_ask: "About your medicines:",
      ask_when: (n) => `When do I take ${n}?`,
      stop: "Stop",
      rec_hint: "Listening to the doctor… tap “Stop” when done.",
      rec_hint_fix: "Say what to change… then pause.",
      rec_hint_part: "Hear that part from the doctor again… then tap “Stop”.",
      processing: "One second, understanding…",
      is_it_right: "Is this correct?",
      listening_yesno: "Say “yes” or “no”",
      yes: "Yes",
      no: "No",
      what_wrong: "What is wrong?",
      fix_voice: "Tell by voice",
      fix_edit: "Fix it myself",
      save_changes: "Save changes",
      share_family: "Send to family",
      play_all: "Read it all",
      delete_visit: "Delete this visit",
      transcript: "Full recording text",
      ask_hint: "Tap the mic and ask your question",
      ask_listening: "Listening… pause when you are done",
      ask_thinking: "One second, understanding…",
      about_medicine: "About medicine",
      about_next_visit: "Next visit",
      type_instead: "Type instead",
      send: "Send",
      try_asking: "You can ask:",
      say_consent: "Please ask the doctor once if you can record.",
      say_processing: "One second, working on it.",
      say_doctor_said: "The doctor said:",
      say_confirm: "Is this correct? Say yes or no.",
      say_saved: "Okay, saved.",
      say_what_wrong: "What is wrong? Tell me by speaking.",
      say_noisy: "The sound was not clear. Please hear it from the doctor once more.",
      say_empty: "I could not hear anything. Please record again.",
      say_not_found: "This is not in the doctor's recording. Please ask the doctor.",
      say_unclear: "Are you asking about a medicine, or about the next visit?",
      say_pick_med: "First choose the medicine name.",
      say_key: "This feature is not on yet. The key is not set.",
      say_no_visits: "No visit is saved yet. First record the doctor.",
      say_yesno_tap: "I did not catch that. Please tap Yes or No below.",
      say_med_check: (opts) => `I did not hear one medicine name clearly. Was it ${opts}?`,
      avoid: "Avoid",
      tests: "Tests to do",
      next_visit: "Next visit",
      other: "Other advice",
      med_check: "Was it this medicine?",
      dont_know: "Not sure, will ask doctor",
      noisy_warn: "The sound was not clear. Something may be missing.",
      record_part: "Record that part again",
      key_banner: "Key not set: GEMINI_API_KEY is missing. You can view and hear the sample visit, but new recordings and questions need the key.",
      mic_denied: "Microphone permission was denied. Please allow the mic in the browser.",
      server_error: "Something went wrong. Please try again in a bit.",
      sample: "Sample",
      not_confirmed: "To check",
      clarify_med_q: "When and how should I take my medicines?",
      clarify_visit_q: "When did the doctor ask me to come back?",
      delete_confirm: "Delete this visit?",
      share_head: "🩺 Doctor visit",
      medicines: "Medicines",
    },
  };

  const TIMING = {
    hi: { morning: "सुबह", afternoon: "दोपहर", night: "रात", when_needed: "ज़रूरत पर" },
    en: { morning: "Morning", afternoon: "Afternoon", night: "Night", when_needed: "When needed" },
  };
  // Line icon from the SVG sprite in index.html.
  const ic = (name, cls = "") => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const TIMING_ICON = { morning: ic("sun"), afternoon: ic("noon"), night: ic("moon"), when_needed: ic("sos") };

  // Doctors in India write timings as "1-0-1" (morning-afternoon-night). Show it the same way.
  function dosePatternHTML(m) {
    const tm = m.timing || [];
    const slots = ["morning", "afternoon", "night"];
    if (!slots.some((s) => tm.includes(s))) {
      return tm.includes("when_needed")
        ? `<div class="dose-pattern sos">${TIMING_ICON.when_needed}<span>${esc(TIMING[lang].when_needed)}</span></div>` : "";
    }
    const cells = slots.map((s) => {
      const on = tm.includes(s);
      return `<div class="dp-cell ${on ? "on" : ""}"><span class="dp-n">${on ? 1 : 0}</span>
        <span class="dp-l">${TIMING_ICON[s]}${esc(t("slot_short")[s])}</span></div>`;
    });
    return `<div class="dose-pattern">${cells.join('<span class="dp-dash">—</span>')}</div>`;
  }
  const FOOD = {
    hi: { before_food: "खाने से पहले", after_food: "खाने के बाद", any: "कभी भी", not_said: "" },
    en: { before_food: "Before food", after_food: "After food", any: "Any time", not_said: "" },
  };

  // ---------- state ----------
  const LS_VISITS = "dnkb_visits_v1";
  const LS_LANG = "dnkb_lang";
  const LS_SEEDED = "dnkb_seeded_v1";

  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage off */ } },
  };

  let lang = store.get(LS_LANG, "hi");
  let visits = store.get(LS_VISITS, []);
  let keySet = false;
  let current = null;          // visit being shown
  let mode = "saved";          // "confirm" (new, unconfirmed) | "saved"
  let lastAnswer = "";
  let lastAnswerLang = "";

  const $ = (id) => document.getElementById(id);
  const t = (k) => T[lang][k];

  function saveVisits() { store.set(LS_VISITS, visits); }

  function seedSample() {
    if (store.get(LS_SEEDED, false)) return;
    const d = new Date(); d.setDate(d.getDate() - 3);
    visits.push({
      id: "sample", sample: true, date: d.toISOString().slice(0, 10), confirmed: true, audio_quality: "clear",
      transcript: "Amlodipine 5 mg subah khaane ke baad, ek mahina. Metformin 500 subah aur raat khaane ke baad, lagataar. Namak kam khana hai, mithai band. Roz aadha ghanta tehelna hai. Sugar ki fasting jaanch karwa lena. 15 din baad dikhana.",
      medicines: [
        { name: "Amlodipine", heard_name: "Amlodipine", needs_check: false, options: ["Amlodipine"], dose: "5 mg",
          timing: ["morning"], food: "after_food", duration_days: 30, lifelong: false, purpose_hi: "बीपी के लिए" },
        { name: "Metformin", heard_name: "Metformin", needs_check: false, options: ["Metformin"], dose: "500 mg",
          timing: ["morning", "night"], food: "after_food", duration_days: null, lifelong: true, purpose_hi: "शुगर के लिए" },
      ],
      avoid_hi: ["नमक कम खाना है", "मिठाई बंद"],
      tests_hi: ["शुगर की फास्टिंग जाँच"],
      other_advice_hi: ["रोज़ आधा घंटा टहलना है"],
      next_visit_hi: "15 दिन बाद", next_visit_days: 15, unclear_parts: [],
    });
    saveVisits();
    store.set(LS_SEEDED, true);
  }

  // ---------- speech out ----------
  let voices = [];
  function loadVoices() { try { voices = speechSynthesis.getVoices(); } catch { voices = []; } }
  if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }

  // Each speak() gets an id, so an older utterance that ends late can't hide the bar of a newer one.
  let speakId = 0;
  function setSpeaking(on) { document.body.classList.toggle("speaking", on); }

  function speak(text, inLang) {
    return new Promise((resolve) => {
      if (!("speechSynthesis" in window) || !text) return resolve();
      speechSynthesis.cancel();
      const myId = ++speakId;
      setSpeaking(true);
      const L = inLang === "hi" || inLang === "en" ? inLang : lang;
      const u = new SpeechSynthesisUtterance(text);
      const want = L === "hi" ? "hi" : "en-IN";
      const v = voices.find((x) => x.lang && x.lang.toLowerCase().startsWith(want.toLowerCase()))
        || (L === "en" ? voices.find((x) => x.lang && x.lang.startsWith("en")) : null);
      if (v) u.voice = v;
      u.lang = L === "hi" ? "hi-IN" : "en-IN";
      u.rate = 0.9;
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        if (myId === speakId) setSpeaking(false);
        resolve();
      };
      u.onend = finish; u.onerror = finish;
      setTimeout(finish, Math.max(4000, text.length * 120)); // safety if onend never fires
      speechSynthesis.speak(u);
    });
  }
  function stopSpeaking() { speakId++; setSpeaking(false); try { speechSynthesis.cancel(); } catch { /* */ } }

  // ---------- recorder ----------
  // vad=true: stop after ~3 s of silence once speech has started (elderly users pause).
  // Live voice bars on a <canvas>: they jump when someone speaks, so the user can see the mic is hearing them.
  const WAVE_BARS = 28;
  function drawWave(canvas, freq) {
    if (!canvas) return;
    const g = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height, gap = 5;
    const bw = (w - gap * (WAVE_BARS - 1)) / WAVE_BARS;
    g.clearRect(0, 0, w, h);
    g.fillStyle = getComputedStyle(canvas).color;
    for (let i = 0; i < WAVE_BARS; i++) {
      // Mirror from the centre so the shape is symmetric; use the speech band (lower bins).
      const k = Math.abs(i - (WAVE_BARS - 1) / 2) / (WAVE_BARS / 2);
      const v = freq ? freq[Math.floor(2 + k * 60)] / 255 : 0;
      const bh = Math.max(6, v * h * 0.95);
      const x = i * (bw + gap), y = (h - bh) / 2;
      g.beginPath();
      if (g.roundRect) g.roundRect(x, y, bw, bh, bw / 2); else g.rect(x, y, bw, bh);
      g.fill();
    }
  }
  function clearWave(canvas) { drawWave(canvas, null); }

  async function record({ vad = false, maxMs = 5 * 60 * 1000, waveEl = null, timerEl = null, onStart = null } = {}) {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"]
      .find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || "";
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const chunks = [];
    rec.ondataavailable = (e) => e.data && e.data.size && chunks.push(e.data);

    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const src = ctx.createMediaStreamSource(stream);
    const an = ctx.createAnalyser(); an.fftSize = 1024; src.connect(an);
    const buf = new Float32Array(an.fftSize);
    const freq = new Uint8Array(an.frequencyBinCount);

    const started = Date.now();
    let heardSpeech = false, lastLoud = Date.now(), peak = 0, raf;
    const SILENCE_MS = 3000, LOUD = 0.03;

    return new Promise((resolve) => {
      const stop = () => { if (rec.state !== "inactive") rec.stop(); };
      record.stop = stop;
      rec.onstop = () => {
        cancelAnimationFrame(raf);
        clearWave(waveEl);
        stream.getTracks().forEach((tr) => tr.stop());
        ctx.close().catch(() => {});
        resolve({ blob: new Blob(chunks, { type: rec.mimeType || "audio/webm" }), heardSpeech, peak, ms: Date.now() - started });
      };
      const tick = () => {
        an.getFloatTimeDomainData(buf);
        let sum = 0; for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
        const rms = Math.sqrt(sum / buf.length);
        peak = Math.max(peak, rms);
        if (waveEl) { an.getByteFrequencyData(freq); drawWave(waveEl, freq); }
        if (timerEl) {
          const s = Math.floor((Date.now() - started) / 1000);
          timerEl.textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
        }
        if (rms > LOUD) { heardSpeech = true; lastLoud = Date.now(); }
        if (vad && heardSpeech && Date.now() - lastLoud > SILENCE_MS) return stop();
        if (vad && !heardSpeech && Date.now() - started > 10000) return stop();
        if (Date.now() - started > maxMs) return stop();
        raf = requestAnimationFrame(tick);
      };
      rec.start(250);
      if (onStart) onStart();
      tick();
    });
  }

  // ---------- yes / no by voice ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let activeRec = null;
  // One short listen: returns what was heard (all alternatives, lower case), or "".
  function listenOnce(ms = 7000) {
    return new Promise((resolve) => {
      if (!SR) return resolve("");
      const r = new SR();
      activeRec = r;
      r.lang = lang === "hi" ? "hi-IN" : "en-IN";
      r.interimResults = false; r.maxAlternatives = 3;
      let said = "";
      r.onresult = (e) => { said = Array.from(e.results[0]).map((a) => a.transcript.toLowerCase()).join(" | "); };
      r.onerror = () => {};
      r.onend = () => { activeRec = null; resolve(said); };
      try { r.start(); } catch { resolve(""); }
      setTimeout(() => { try { r.stop(); } catch { /* */ } }, ms);
    });
  }
  async function listenYesNo() {
    const said = await listenOnce();
    const NO = /(नहीं|नही|ना\b|गलत|\bna\b|\bnahi|\bnahin|galat|\bno\b|wrong)/;
    const YES = /(हाँ|हां|\bहा\b|जी|सही|ठीक|\bhaan?\b|\bha\b|\bji\b|sahi|theek|thik|\byes\b|\bok|correct)/;
    if (DONT_KNOW.test(said)) return null;  // "pata nahi" is not a "nahi"
    return NO.test(said) ? "no" : YES.test(said) ? "yes" : null;
  }
  // "Kya ye dawai thi?" answered by voice: "pehla" / "doosra" / the name itself / "pata nahi".
  const ORDINALS = [
    /(पहला|पहली|पहले|\bpehla|\bpahla|\bpehli|\bfirst|\bone\b|\bek\b|एक|^\s*1\b)/,
    /(दूसरा|दूसरी|\bdoosra|\bdusra|\bdoosri|\bsecond|\btwo\b|\bdo\b|दो|^\s*2\b)/,
    /(तीसरा|तीसरी|\bteesra|\btisra|\bthird|\bthree\b|\bteen\b|तीन|^\s*3\b)/,
  ];
  const DONT_KNOW = /(पता नहीं|पता नही|नहीं पता|नही पता|मालूम नहीं|नहीं मालूम|\bpata nahi|\bpata nahin|\bnahi pata|\bnahin pata|\bmaloom nahi|don'?t know|not sure|डॉक्टर से)/;
  function pickFromSpeech(said, options) {
    if (!said) return null;
    if (DONT_KNOW.test(said)) return "__unknown";
    const norm = (x) => x.toLowerCase().replace(/[^a-z0-9]/g, "");
    const flat = norm(said);
    const byName = options.find((o) => norm(o).length >= 5 && flat.includes(norm(o).slice(0, 6)));
    if (byName) return byName;
    const i = ORDINALS.findIndex((rx) => rx.test(said));
    return i >= 0 && options[i] ? options[i] : null;
  }
  function stopListening() { if (activeRec) { try { activeRec.abort(); } catch { /* */ } activeRec = null; } }

  // ---------- api ----------
  async function api(path, form) {
    const t0 = performance.now();
    const sample = demoSample; demoSample = null;  // a saved answer may stand in for this request only
    if (sample && savedNow) {
      savedNow = false;
      const saved = await savedDemoAnswer(sample, "saved run, live service failed just before");
      if (saved) return saved;
    }
    savedNow = false;
    let r, data = {};
    // Every request ends within REQUEST_WAIT_MS: the server gives the model 12 s, this adds upload time.
    // A sample then shows its saved run; anything else shows a plain sentence and a retry button.
    const ctl = new AbortController();
    const slow = setTimeout(() => ctl.abort(), REQUEST_WAIT_MS);
    try {
      r = await fetch(path, { method: "POST", body: form, signal: ctl.signal });
      try { data = await r.json(); } catch { /* */ }
      clearTimeout(slow);
    } catch (e) {
      clearTimeout(slow);
      const saved = await savedDemoAnswer(sample);
      if (saved) return saved;
      const code = e && e.name === "AbortError" ? "timeout" : "network";
      logRun(path, null, performance.now() - t0, code);
      const err = new Error(code); err.code = code; throw err;
    }
    if (!r.ok) {
      const saved = data.error !== "key_not_set" ? await savedDemoAnswer(sample) : null;
      if (saved) return saved;
      logRun(path, data, performance.now() - t0, data.error || "http_" + r.status);
      const e = new Error(data.message || "error"); e.code = data.error || "http_" + r.status;
      e.rawText = data.raw_text || ""; throw e;
    }
    logRun(path, data, performance.now() - t0);
    return data;
  }

  // ---------- demo panel (laptop view): live log of what ran, and the measured benchmark ----------
  const RUN_LABEL = {
    "/api/visit": "Doctor audio → parchi", "/api/visit-photo": "Prescription photo → parchi",
    "/api/correct": "Spoken correction", "/api/ask": "Question by voice", "/api/scan": "Strip photo → which medicine",
  };
  const normName = (x) => String(x || "").toLowerCase().replace(/[^a-z0-9]/g, "");

  function runSummary(path, d) {
    if (path === "/api/ask") {
      return d.status === "answered" ? `answered: “${d.answer}”`
        : d.status === "not_in_visit" ? "not in the doctor's instructions → refused, said “ask the doctor”" : "unclear → asked a follow-up";
    }
    if (path === "/api/scan") {
      return d.status === "matched" ? `read “${[d.read_name, d.read_strength].filter(Boolean).join(" ")}” → matched ${d.matched_name}`
        : d.status === "not_in_visit" ? `read “${d.read_name}” → not prescribed, warned` : "could not read → asked to retake";
    }
    const meds = d.medicines || [];
    const fixed = meds.filter((m) => !m.needs_check && normName(m.heard_name) && normName(m.heard_name) !== normName(m.name));
    const ask = meds.filter((m) => m.needs_check);
    const parts = [`${meds.length} medicine${meds.length === 1 ? "" : "s"}: ${meds.map((m) => m.name).join(", ") || "—"}`];
    if (fixed.length) parts.push(`auto-corrected ${fixed.map((m) => `“${m.heard_name}” → ${m.name}`).join(", ")}`);
    if (ask.length) parts.push(`${ask.length} name${ask.length === 1 ? "" : "s"} sent back to the patient to confirm`);
    if (d.audio_quality === "noisy") parts.push("noisy audio flagged");
    return parts.join(" · ");
  }

  // "Under the hood" shows the latest request only: what ran, which model, how long, and what the
  // name check did. Latency comes from the server's own timing (meta.ms), the same number the app
  // shows on the parchi, so the page never has two different figures.
  // Each line is what our own code did on this run, with its numbers.
  const PAT = (tm) => (tm || []).includes("when_needed") ? "SOS"
    : ["morning", "afternoon", "night"].map((x) => ((tm || []).includes(x) ? "1" : "0")).join("\u2011");
  const short = (m) => String(m || "").replace(/^gemini-/, "");
  function chainText(d, error) {
    const c = (d && d.meta && d.meta.chain) || (d && d.chain) || [];
    if (!c.length) return (d && d.meta && d.meta.model) ? short(d.meta.model) : "—";
    const steps = c.map((x) => `${short(x.model)}${x.key > 1 ? ` (key ${x.key})` : ""} ${x.result === "ok" ? "✓" : x.result} ${(x.ms / 1000).toFixed(1)} s`);
    const budget = (d.meta && d.meta.budget_s) || 12;
    return `${steps.join(" → ")}   (one ${budget} s budget for 4 models; past it: retry, or the saved run for samples)`;
  }
  function namesText(path, d) {
    if (path !== "/api/visit" && path !== "/api/visit-photo" && path !== "/api/correct") return runSummary(path, d);
    const meds = d.medicines || [];
    if (!meds.length) return "no medicine names found";
    const known = (d.meta && d.meta.names_known) || 207;
    return `${known} known · ` + meds.map((m) => {
      const k = m.match || {};
      if (m.needs_check) return `${m.heard_name || m.name} ? (${k.why || "unsure"})`;
      if (k.how === "corrected") return `${m.name} ✓ corrected ${k.score} from “${m.heard_name}”`;
      return `${m.name} ✓ ${k.how === "exact" ? "exact" : ""}`.trim();
    }).join("  ·  ");
  }
  function doseText(d) {
    const meds = (d && d.medicines) || [];
    const lines = meds.filter((m) => m.dose_check).map((m) => {
      const c = m.dose_check, food = FOOD.en[c.food] ? `, ${FOOD.en[c.food].toLowerCase()}` : "";
      return c.from ? `${m.name}: “${c.from}” → ${PAT(c.timing)}${food} (${c.result})` : `${m.name}: no timing words (${c.result})`;
    });
    return lines.join("  ·  ") || "—";
  }
  function confirmText(d) {
    const meds = (d && d.medicines) || [];
    const ask = meds.filter((m) => m.needs_check);
    if (!meds.length) return "—";
    if (!ask.length) return "nothing: every name was heard in the transcript and matched";
    return ask.map((m) => `“Kya ye dawai thi? ${m.options.map((o, i) => `${i + 1}) ${o}`).join(" ")}” because ${(m.match && m.match.why) || "unsure"}`).join("  ·  ");
  }
  function logRun(path, data, wallMs, error, label) {
    const box = $("evidence"); if (!box) return;
    const ms = (data && data.meta && data.meta.ms) || wallMs;
    const set = (id, txt) => { const el = $(id); el.textContent = txt || "—"; el.parentElement.classList.toggle("hidden", !txt || txt === "—"); };
    const snr = data && data.meta && data.meta.speech_to_noise_db;
    set("ev-what", (RUN_LABEL[path] || path) + (label ? ` · ${label}` : ""));
    const ERR_TEXT = { timeout: "no answer inside the budget → retry button shown", network: "no connection → retry button shown",
      audio_unreadable: "ffmpeg could not open the file → no model call", bad_response: "answer was not valid JSON → retry button shown",
      model_busy: "every model busy → retry button shown" };
    set("ev-chain", error ? `${chainText(data, true) === "—" ? "" : chainText(data, true) + "  →  "}${ERR_TEXT[error] || error}` : chainText(data));
    const skipped = !error && /^not called/.test((data && data.meta && data.meta.model) || "");
    set("ev-ms", skipped ? "" : error ? `failed after ${(wallMs / 1000).toFixed(1)} s` : `${(ms / 1000).toFixed(1)} s`);
    set("ev-noise", snr == null ? "" : snr < 5 ? `${snr} dB: no speech found, so the model was not called`
      : `speech ${snr} dB above background (${snr < 12 ? "noisy: every name is asked" : "clear"})`);
    set("ev-names", error || skipped ? "" : namesText(path, data));
    set("ev-dose", error ? "" : doseText(data));
    set("ev-confirm", error ? "" : confirmText(data));
    box.classList.toggle("err", !!error);
    // micro-motion: the lines type in one after another
    box.classList.remove("typing"); void box.offsetWidth; box.classList.add("typing");
  }
  // After the patient answers "Kya ye dawai thi?", the trace shows what they said and what it chose.
  function traceAnswer(said, choice) {
    const el = $("ev-confirm"); if (!el) return;
    el.textContent += `  →  patient said “${said || "(tap)"}” → ${choice === "__unknown" ? "ask the doctor" : choice}`;
  }

  async function fileFrom(url, name, type) {
    const r = await fetch(url); const blob = await r.blob();
    return new File([blob], name, { type });
  }

  // Stage safety net: while a sample demo runs, if the live request fails (no internet, Google
  // busy, quota used up) show the real answer saved earlier for that same sample, clearly marked.
  let demoSample = null, savedNow = false;
  const REQUEST_WAIT_MS = 14000;
  async function savedDemoAnswer(sample, why = "saved run") {
    if (!sample) return null;
    try {
      const r = await fetch(`/static/demo/fallback-${sample}.json`);
      if (!r.ok) return null;
      const d = await r.json();
      if (d.medicines) { d.id = "demo" + Date.now(); d.date = todayISO(); d.confirmed = false; }
      const ran = d.meta || {};
      d.meta = { ...ran, model: `${ran.model || "?"} (saved answer: live request failed or took over 14 s)`, ms: ran.ms || 0 };
      logRun({ photo: "/api/visit-photo", audio: "/api/visit", strip: "/api/scan", ask: "/api/ask" }[sample], d, 0, null, why);
      return d;
    } catch { return null; }
  }

  async function runDemo(kind) {
    demoSample = kind;
    stopSpeaking(); stopListening();
    if (!(await needKey())) return;
    if (kind === "audio") return addFromAudioFile(await fileFrom("/static/demo/doctor-voice.ogg", "doctor-voice.ogg", "audio/ogg"));
    if (kind === "photo") return addFromPrescriptionPhoto(await fileFrom("/static/demo/prescription.jpg", "prescription.jpg", "image/jpeg"));
    if (kind === "strip") {
      if (!scanNames().length) { await speak(t("say_scan_none")); return; }
      show("screen-scan"); resetScanView();
      return sendScan(await fileFrom("/static/demo/strip.jpg", "strip.jpg", "image/jpeg"));
    }
    if (kind === "ask") { openAsk(); return sendQuestion({ text: "BP ki goli double kar doon kya aaj?" }); }
  }

  async function checkHealth() {
    try {
      const r = await fetch("/api/health"); const d = await r.json(); keySet = !!d.key_set;
    } catch { keySet = false; }
    renderKeyBanner();
  }

  // ---------- helpers ----------
  function show(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.add("hidden"));
    $(id).classList.remove("hidden");
    // On a laptop the app lives inside the phone frame: scroll only the phone, never the page.
    scrollAppTop();
    if (id === "screen-processing") {
      $("screen-processing").classList.remove("failed"); $("proc-fail").classList.add("hidden");
      $("proc-photo-wrap").classList.add("hidden"); $("proc-writing").classList.remove("hidden");
      startProcSteps();
    } else stopProcSteps();
    if (id !== "screen-scan") stopScanCamera();
    closeSheet();
    if (id !== "screen-summary") document.body.classList.remove("confirming");
    document.querySelectorAll(".tab[data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === id));
    const focus = id === "screen-recording" || id === "screen-processing";
    $("tabbar").classList.toggle("hidden", focus);
  }

  // Processing screen: tick through what the app is doing, so the wait feels shorter.
  let procTimer = null;
  function startProcSteps(steps = t("proc_steps")) {
    stopProcSteps();
    const ol = $("proc-steps");
    ol.innerHTML = steps.map((s) => `<li><span class="dot"></span>${esc(s)}</li>`).join("");
    let i = 0;
    const tick = () => {
      ol.querySelectorAll("li").forEach((li, k) => {
        li.classList.toggle("done", k < i);
        li.classList.toggle("active", k === i);
      });
      if (i < steps.length - 1) i++;
    };
    tick();
    procTimer = setInterval(tick, 1800);
  }
  function stopProcSteps() { if (procTimer) { clearInterval(procTimer); procTimer = null; } }

  // A red rubber stamp thumps down, like the chemist's stamp on a parchi. Short vibration on phones.
  function stampHTML(text, cls = "", dateISO = todayISO()) {
    return `<div class="stamp ${cls}"><span class="stamp-in">${ic("check")}<b>${esc(text)}</b>
      <small>${esc(prettyDate(dateISO))}</small></span></div>`;
  }
  function celebrate(text) {
    const box = $("celebrate");
    box.innerHTML = stampHTML(text || t("saved_big"), "thump");
    box.classList.remove("hidden");
    try { navigator.vibrate && navigator.vibrate([60, 40, 30]); } catch { /* */ }
    clearTimeout(celebrate.t);
    celebrate.t = setTimeout(() => box.classList.add("hidden"), 1500);
  }
  // The app always scrolls inside its own screen (.app), with the tab bar as a strip under it,
  // so the bar never covers content and never floats over the page.
  const appScroller = () => document.querySelector(".app");
  function scrollAppTop() { appScroller().scrollTop = 0; }
  // Demo buttons sit above the app on narrow screens: bring the app into view when one is used.
  function revealApp() {
    const dev = document.querySelector(".device");
    const r = dev.getBoundingClientRect();
    if (r.top > window.innerHeight * 0.5 || r.bottom < 120) dev.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // ---------- failures: one plain sentence (spoken too), what was heard or read, and a way on ----------
  const FAIL_KEY = { timeout: "fail_timeout", model_busy: "fail_busy", bad_response: "fail_bad",
    audio_unreadable: "fail_audio", network: "fail_network", empty_audio: "say_empty" };
  const failText = (e) => t(FAIL_KEY[e && e.code] || "fail_busy");
  function showFail(boxId, { msg, heard = "", heardLabel = "", retry = null, redo = null, redoLabel = "", sample = null, home = true }) {
    const box = $(boxId);
    box.innerHTML = `<p class="fail-msg">${ic("alert")}<span>${esc(msg)}</span></p>
      ${heard ? `<p class="fail-label">${esc(heardLabel)}</p><blockquote class="fail-heard">${esc(heard)}</blockquote>` : ""}
      <div class="fail-actions">
        ${retry ? `<button class="btn btn-ask" data-fail="retry">${esc(t("fail_retry"))}</button>` : ""}
        ${redo ? `<button class="btn ${retry ? "btn-ink" : "btn-ask"}" data-fail="redo">${esc(redoLabel || t("fail_retry"))}</button>` : ""}
        ${sample ? `<button class="btn btn-ink" data-fail="sample">${esc(t("fail_sample"))}</button>` : ""}
        ${home ? `<button class="btn btn-ink" data-fail="home">${esc(t("fail_home"))}</button>` : ""}
      </div>`;
    box.classList.remove("hidden");
    const on = (k, fn) => { const b = box.querySelector(`[data-fail="${k}"]`); if (b) b.addEventListener("click", () => { box.classList.add("hidden"); fn(); }); };
    // The live service just failed, so the sample goes straight to its saved run (no second wait).
    on("retry", retry); on("redo", redo); on("sample", () => { savedNow = true; runDemo(sample); }); on("home", goHome);
    speak(msg);
  }
  function procFail(opts) {
    stopProcSteps();
    $("screen-processing").classList.add("failed");
    showFail("proc-fail", opts);
  }

  function showError(msg) {
    const b = $("error-banner"); b.textContent = msg; b.classList.remove("hidden");
    setTimeout(() => b.classList.add("hidden"), 7000);
  }
  function renderKeyBanner() {
    const b = $("key-banner"); b.textContent = t("key_banner"); b.classList.toggle("hidden", keySet);
  }
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll(".lang-opt").forEach((el) => el.classList.toggle("on", el.dataset.l === lang));
    document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = t(el.dataset.t); });
    $("ask-input").placeholder = lang === "hi" ? "जैसे: रात को कौन सी गोली है?" : "e.g. Which tablet at night?";
    renderKeyBanner();
  }
  function esc(s) { return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

  function prettyDate(iso) {
    try {
      return new Date(iso + "T00:00:00").toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric" });
    } catch { return iso; }
  }

  function shortDate(iso) {
    try { return new Date(iso + "T00:00:00").toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short" }); }
    catch { return iso; }
  }

  function durationText(m, spoken = false) {
    if (m.lifelong) return lang === "hi" ? "रोज़, लगातार" : "Daily, long term";
    const n = m.duration_days;
    if (!n) return "";
    if (lang === "hi") {
      if (n % 30 === 0) return spoken ? `${n / 30} महीने तक` : `${n / 30} महीना`;
      if (n % 7 === 0) return spoken ? `${n / 7} हफ़्ते तक` : `${n / 7} हफ़्ते`;
      return spoken ? `${n} दिन तक` : `${n} दिन`;
    }
    if (n % 30 === 0) return `${n / 30} month${n > 30 ? "s" : ""}`;
    if (n % 7 === 0) return `${n / 7} week${n > 7 ? "s" : ""}`;
    return `${n} days`;
  }

  function medSpoken(m) {
    const parts = [m.name];
    if (showDose(m.dose, m.name)) parts.push(m.dose);
    const tm = (m.timing || []).map((x) => TIMING[lang][x]).filter(Boolean);
    if (tm.length) parts.push(tm.join(lang === "hi" ? " और " : " and "));
    if (FOOD[lang][m.food]) parts.push(FOOD[lang][m.food]);
    const d = durationText(m, true); if (d) parts.push(d);
    return parts.join(", ") + (lang === "hi" ? "।" : ".");
  }

  function listSpoken(label, arr) { return arr && arr.length ? `${label}: ${arr.join(", ")}.` : ""; }

  function visitSpoken(v, withConfirm) {
    const out = [t(v.source === "photo" ? "say_parchi_said" : "say_doctor_said")];
    (v.medicines || []).forEach((m) => {
      if (m.needs_check) out.push(withConfirm && SR ? t("say_med_unsure") : t("say_med_check")(m.options.join(lang === "hi" ? " या " : " or ")));
      else out.push(medSpoken(m));
    });
    out.push(listSpoken(t("avoid"), v.avoid_hi));
    out.push(listSpoken(t("tests"), v.tests_hi));
    out.push(listSpoken(t("other"), v.other_advice_hi));
    if (v.next_visit_hi) out.push(`${t("next_visit")}: ${v.next_visit_hi}.`);
    // With an unsure name the yes/no question comes after it is picked (see askPicksByVoice).
    if (withConfirm && !(SR && (v.medicines || []).some((m) => m.needs_check))) out.push(t("say_confirm"));
    return out.filter(Boolean).join(" ");
  }

  // ---------- today's medicines ----------
  const SLOTS = ["morning", "afternoon", "night"];
  const LS_TAKEN = "dnkb_taken_v1";
  const todayISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };

  function currentSlot() {
    const h = new Date().getHours();
    return h < 12 ? "morning" : h < 17 ? "afternoon" : "night";
  }

  // Medicines still running today, from confirmed visits. Newest visit wins if a medicine repeats.
  function activeMeds() {
    const today = todayISO();
    const byName = new Map();
    [...visits].filter((v) => v.confirmed)
      .sort((a, b) => (a.date || "").localeCompare(b.date || ""))
      .forEach((v) => (v.medicines || []).forEach((m) => {
        if (!m.name || m.needs_check) return;
        if (!m.lifelong && m.duration_days) {
          const end = new Date(v.date + "T00:00:00"); end.setDate(end.getDate() + m.duration_days);
          if (end.toISOString().slice(0, 10) < today) return;
        }
        byName.set(m.name.toLowerCase(), m);
      }));
    return [...byName.values()];
  }

  // Ticks are kept for today only; a new day starts fresh.
  function takenToday() {
    const s = store.get(LS_TAKEN, {});
    return s.date === todayISO() ? s.taken || {} : {};
  }
  function setTaken(key, on) {
    const taken = takenToday();
    if (on) taken[key] = true; else delete taken[key];
    store.set(LS_TAKEN, { date: todayISO(), taken });
  }

  // A dose chart like the one pharmacists draw: medicines down the side, सुबह/दोपहर/रात across.
  // Tap a circle to tick it. The current time of day is marked with a highlighter.
  function renderToday() {
    const box = $("today-box");
    const meds = activeMeds().filter((m) => SLOTS.some((s) => (m.timing || []).includes(s)));
    if (!meds.length) { box.classList.add("hidden"); box.innerHTML = ""; return; }
    const taken = takenToday();
    const now = currentSlot();
    let total = 0, done = 0;
    const head = `<div class="dc-row dc-head"><div class="dc-name"></div>${SLOTS.map((s) =>
      `<button class="dc-cell slot-head ${s === now ? "now" : ""}" data-slot="${s}">
        ${TIMING_ICON[s]}<span>${esc(t("slot_short")[s])}</span></button>`).join("")}</div>`;
    const rows = meds.map((m) => {
      const cells = SLOTS.map((s) => {
        const nowCls = s === now ? "now" : "";
        if (!(m.timing || []).includes(s)) return `<div class="dc-cell ${nowCls}"><span class="dc-zero" aria-hidden="true"></span></div>`;
        const key = s + "|" + m.name;
        const on = !!taken[key];
        total++; if (on) done++;
        return `<div class="dc-cell ${nowCls}"><button class="dose ${on ? "taken" : ""}" data-key="${esc(key)}"
          data-name="${esc(m.name)}" aria-pressed="${on}" aria-label="${esc(m.name)} ${esc(TIMING[lang][s])}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path class="tick" d="M5 12.5l4.5 4.5L19 7.5"/></svg></button></div>`;
      }).join("");
      const food = FOOD[lang][m.food] ? `<span class="dc-food">${esc(FOOD[lang][m.food])}</span>` : "";
      return `<div class="dc-row"><div class="dc-name"><b>${esc(m.name)}</b>${food}</div>${cells}</div>`;
    }).join("");
    const allDone = total && done === total;
    box.innerHTML = `<div class="today-head">
        <h2 class="section-title">${esc(t("chart_title"))}</h2>
        <span class="tally ${allDone ? "full" : ""}">${done}<i>/</i>${total}</span>
      </div>
      <div class="dose-chart">${head}${rows}</div>
`;
    box.classList.remove("hidden");
  }

  function onTodayClick(e) {
    const dose = e.target.closest(".dose");
    if (dose) {
      const on = !dose.classList.contains("taken");
      setTaken(dose.dataset.key, on);
      if (on) {
        try { navigator.vibrate && navigator.vibrate(30); } catch { /* */ }
        speak(t("say_taken")(dose.dataset.name));
      }
      renderToday(); renderNow();
      if (on) {
        document.querySelectorAll(`.dose[data-key="${CSS.escape(dose.dataset.key)}"]`).forEach((b) => b.classList.add("pop"));
        // Whole time-slot done → the "सब ले लीं" stamp, once.
        const slot = dose.dataset.key.split("|")[0];
        const taken = takenToday();
        const slotMeds = activeMeds().filter((m) => (m.timing || []).includes(slot));
        if (slotMeds.length && slotMeds.every((m) => taken[slot + "|" + m.name])) setTimeout(() => celebrate(t("stamp_taken")), 350);
      }
      return;
    }
    const head = e.target.closest(".slot-head");
    if (head) {
      const s = head.dataset.slot;
      const names = activeMeds().filter((m) => (m.timing || []).includes(s)).map((m) => medSpoken(m)).join(" ");
      speak(t("say_slot")(TIMING[lang][s], names));
    }
  }

  // ---------- render: home ----------
  function greetingKey() {
    const h = new Date().getHours();
    return h < 12 ? "greet_morning" : h < 17 ? "greet_day" : "greet_evening";
  }

  // The first thing on the home screen answers the daily question: "अभी कौन सी दवाई लेनी है?"
  function renderNow() {
    const box = $("now-card");
    const meds = activeMeds();
    const forSlot = (s) => meds.filter((m) => (m.timing || []).includes(s));
    if (!meds.some((m) => SLOTS.some((s) => (m.timing || []).includes(s)))) {
      box.className = "now-card empty";
      box.innerHTML = `<div class="empty-rx" aria-hidden="true">℞</div>
        <h2>${esc(t("now_empty_title"))}</h2><p>${esc(t("now_empty_sub"))}</p>
        <button class="btn btn-primary wide" data-act="new">${ic("plus")} ${esc(t("now_empty_btn"))}</button>`;
      return;
    }
    const taken = takenToday();
    const done = (s) => forSlot(s).every((m) => taken[s + "|" + m.name]);
    const cur = currentSlot();
    // Show the current slot until it is done, then the next slot that has medicines.
    const order = SLOTS.slice(SLOTS.indexOf(cur));
    const slot = order.find((s) => forSlot(s).length && !done(s));
    if (!slot) {
      // Earlier slots today that were never ticked: say so plainly, don't claim "all done".
      const missed = SLOTS.slice(0, SLOTS.indexOf(cur)).filter((s) => forSlot(s).length && !done(s));
      box.className = "now-card done" + (missed.length ? " has-missed" : "");
      const missedNames = missed.map((s) => `${TIMING[lang][s]}: ${forSlot(s).filter((m) => !taken[s + "|" + m.name]).map((m) => m.name).join(", ")}`);
      box.innerHTML = `<div class="done-mark">${ic("check")}</div>
        <h2>${esc(missed.length ? t("slot_done")(TIMING[lang][cur]) : t("all_done"))}</h2>
        ${missed.length ? `<div class="missed">${ic("alert")}<span><b>${esc(t("missed_title"))}</b>${missedNames.map((x) => `<br>${esc(x)}`).join("")}</span></div>
          <p class="missed-sub">${esc(t("missed_sub"))}</p>` : `<p>${esc(t("now_done_sub"))}</p>`}`;
      return;
    }
    const isNow = slot === cur;
    const list = forSlot(slot);
    const rows = list.map((m) => {
      const key = slot + "|" + m.name;
      const on = !!taken[key];
      const note = [showDose(m.dose, m.name) ? m.dose : "", FOOD[lang][m.food] || ""].filter(Boolean).join(" · ");
      return `<li class="now-row ${on ? "is-taken" : ""}">
        <div class="now-med"><b>${esc(m.name)}</b>${note ? `<span>${esc(note)}</span>` : ""}</div>
        <button class="dose ${on ? "taken" : ""}" data-key="${esc(key)}" data-name="${esc(m.name)}" aria-pressed="${on}"
          aria-label="${esc(m.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="tick" d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>
      </li>`;
    }).join("");
    const say = t("say_slot")(TIMING[lang][slot], list.map((m) => medSpoken(m)).join(" "));
    box.className = `now-card slot-${slot}`;
    box.innerHTML = `<div class="now-head">
        <span class="now-ic">${TIMING_ICON[slot]}</span>
        <div><span class="now-kicker">${esc(isNow ? t("now_kicker") : t("next_kicker"))}</span>
          <h2>${esc(t("slot_medicines")(TIMING[lang][slot]))}</h2></div>
        <button class="speaker" data-say="${esc(say)}" aria-label="Play">${ic("speaker")}</button>
      </div>
      <ul class="now-list">${rows}</ul>
      <p class="now-hint">${esc(t("today_hint"))}</p>`;
  }

  // Time of day for the sky header.
  function skyPhase() {
    const h = new Date().getHours();
    return h >= 5 && h < 9 ? "dawn" : h < 16 ? "day" : h < 19 ? "dusk" : "night";
  }

  // The most recent parchi, as a small paper slip on the home screen.
  function slipHTML(v, title, sub, cls = "") {
    const all = v.medicines || [];
    const meds = all.slice(0, 3);
    const more = all.length - meds.length;
    const pat = (m) => {
      const tm = m.timing || [];
      if (!SLOTS.some((x) => tm.includes(x))) return tm.includes("when_needed") ? `<span class="mp-sos">${esc(TIMING[lang].when_needed)}</span>` : "";
      return `<span class="mp-pat">${SLOTS.map((x) => `<i class="${tm.includes(x) ? "on" : ""}">${tm.includes(x) ? 1 : 0}</i>`).join("—")}</span>`;
    };
    const mark = v.confirmed ? `<span class="mp-stamp">${ic("check")}<b>${esc(t("stamp_text"))}</b></span>`
      : `<span class="mp-todo">${esc(t("not_confirmed"))}</span>`;
    return `<button class="mini-parchi ${cls}" data-id="${esc(v.id)}">
        <span class="mp-head"><span class="mp-rx">℞</span><span><b>${esc(title)}</b><small>${esc(sub)}</small></span>${ic("chev", "mp-chev")}</span>
        ${meds.map((m) => `<span class="mp-row"><b>${esc(m.name)}</b>${pat(m)}</span>`).join("") || `<span class="mp-row"><b>—</b></span>`}
        ${more > 0 ? `<span class="mp-more">${esc(t("and_more")(more))}</span>` : ""}
        ${mark}
      </button>`;
  }

  function renderLastParchi() {
    const box = $("last-parchi");
    const v = [...visits].sort((a, b) => (b.date || "").localeCompare(a.date || ""))[0];
    box.innerHTML = v ? slipHTML(v, t("last_parchi"), prettyDate(v.date)) : "";
  }

  // When the doctor wants to see the patient next: from the newest visit that says so.
  function nextDoctorVisit() {
    const v = [...visits].filter((x) => x.next_visit_days)
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""))[0];
    if (!v) return null;
    const d = new Date(v.date + "T00:00:00"); d.setDate(d.getDate() + v.next_visit_days);
    const days = Math.round((d - new Date(todayISO() + "T00:00:00")) / 864e5);
    if (days < 0) return null;
    return { iso: d.toISOString().slice(0, 10), days };
  }

  function renderParchis() {
    const list = $("visit-list");
    const sorted = [...visits].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    if (!sorted.length) {
      list.innerHTML = `<div class="empty-state">
          <div class="es-art" aria-hidden="true"><span class="es-paper"></span><span class="es-paper p2"><b>℞</b><i></i><i></i><i></i></span></div>
          <h3>${esc(t("empty_title"))}</h3><p>${esc(t("empty_sub"))}</p>
          <button class="btn btn-primary" data-open-sheet>${ic("plus")} ${esc(t("add_first"))}</button>
        </div>`;
      return;
    }
    const running = activeMeds().length;
    const nxt = nextDoctorVisit();
    const stats = `<div class="px-stats">
        <div class="pxs"><span class="pxs-ic">${ic("pill")}</span><span><small>${esc(t("running_label"))}</small><b>${esc(t("med_count")(running))}</b></span></div>
        ${nxt ? `<div class="pxs"><span class="pxs-ic pen">${ic("cal")}</span><span><small>${esc(t("next_doc"))}</small>
          <b>${esc(shortDate(nxt.iso))} <em>${esc(t("in_days")(nxt.days))}</em></b></span></div>` : ""}
      </div>`;
    list.innerHTML = stats + sorted.map((v, i) => {
      const src = v.source === "photo" ? t("from_photo") : t("from_voice");
      const sub = v.sample ? `${src} · ${t("sample")}` : src;
      return slipHTML(v, prettyDate(v.date), sub, i % 2 ? "tilt-r" : "");
    }).join("");
  }

  // ---------- medicine reminders ----------
  // At each dose time the phone says it out loud, shows a notification and a big "taken" button.
  // Runs while the app is open or in the background (true closed-app alarms need a native app).
  const LS_REM = "dnkb_reminders_v1";
  const REM_DEFAULT = { on: false, times: { morning: "08:00", afternoon: "14:00", night: "21:00" }, fired: { date: "", slots: [] }, snooze: null };
  const remState = () => ({ ...REM_DEFAULT, ...store.get(LS_REM, {}) });
  const saveRem = (r) => store.set(LS_REM, r);
  const toMin = (hhmm) => { const [h, m] = (hhmm || "0:0").split(":").map(Number); return h * 60 + m; };
  const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  function prettyTime(hhmm) {
    const [h, m] = hhmm.split(":").map(Number);
    return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")}`;
  }
  const slotMedsLeft = (slot) => {
    const taken = takenToday();
    return activeMeds().filter((m) => (m.timing || []).includes(slot) && !taken[slot + "|" + m.name]);
  };

  function renderRemindBar() {
    const r = remState();
    const used = SLOTS.filter((s) => activeMeds().some((m) => (m.timing || []).includes(s)));
    const bar = $("remind-bar");
    if (!used.length) { bar.classList.add("hidden"); return; }
    bar.classList.remove("hidden");
    bar.classList.toggle("on", r.on);
    const times = used.map((s) => `${TIMING[lang][s]} ${prettyTime(r.times[s])}`).join(" · ");
    bar.innerHTML = `<span class="rb-ic">${ic("bell")}</span>
      <span class="rb-tx"><b>${esc(r.on ? t("remind_on_title") : t("remind_off_title"))}</b>
      <small>${esc(r.on ? times : t("remind_off_sub"))}</small></span>${ic("chev", "rb-chev")}`;
  }

  function openRemindSheet() {
    const r = remState();
    SLOTS.forEach((s) => { $("rt-" + s).value = r.times[s]; });
    document.querySelectorAll("[data-slot-name]").forEach((el) => { el.textContent = TIMING[lang][el.dataset.slotName]; });
    $("remind-off").classList.toggle("hidden", !r.on);
    $("remind-sheet").classList.remove("hidden");
  }
  const closeRemindSheet = () => $("remind-sheet").classList.add("hidden");

  async function askNotifyPermission() {
    try { if ("Notification" in window && Notification.permission === "default") await Notification.requestPermission(); } catch { /* */ }
  }

  let remSlot = null;
  async function fireReminder(slot) {
    const meds = slotMedsLeft(slot);
    if (!meds.length) { speak(t("remind_none")); return; }
    remSlot = slot;
    const names = meds.map((m) => m.name).join(lang === "hi" ? " और " : " and ");
    $("rp-title").textContent = t("slot_medicines")(TIMING[lang][slot]);
    $("rp-list").innerHTML = meds.map((m) => `<li><b>${esc(m.name)}</b>${FOOD[lang][m.food] ? `<span>${esc(FOOD[lang][m.food])}</span>` : ""}</li>`).join("");
    $("remind-pop").classList.remove("hidden");
    try { navigator.vibrate && navigator.vibrate([400, 200, 400, 200, 400]); } catch { /* */ }
    try {
      if ("Notification" in window && Notification.permission === "granted" && navigator.serviceWorker) {
        const reg = await navigator.serviceWorker.ready;
        reg.showNotification(t("remind_pop_kicker") + " · " + t("slot_medicines")(TIMING[lang][slot]), {
          body: names, icon: "/static/icons/icon-192.png", badge: "/static/icons/icon-192.png",
          tag: "dose-" + slot, renotify: true, requireInteraction: true, vibrate: [400, 200, 400],
        });
      }
    } catch { /* */ }
    speak(t("say_reminder")(TIMING[lang][slot], names));
  }

  function remindTick() {
    const r = remState();
    if (!r.on) return;
    const today = todayISO();
    if (r.fired.date !== today) r.fired = { date: today, slots: [] };
    const now = nowMin();
    if (r.snooze && r.snooze.date === today && now >= r.snooze.at) {
      const slot = r.snooze.slot; r.snooze = null; saveRem(r); fireReminder(slot); return;
    }
    for (const s of SLOTS) {
      const at = toMin(r.times[s]);
      // Due within the last 90 minutes, not reminded yet today, and something still left to take.
      if (now >= at && now < at + 90 && !r.fired.slots.includes(s) && slotMedsLeft(s).length) {
        r.fired.slots.push(s); saveRem(r); fireReminder(s); return;
      }
    }
    saveRem(r);
  }

  function renderHome() {
    $("greet-date").textContent = new Date().toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { weekday: "long", day: "numeric", month: "long" });
    $("greet-h").textContent = t(greetingKey());
    $("sky").dataset.phase = skyPhase();
    $("sky-ic-use").setAttribute("href", ["dusk", "night"].includes(skyPhase()) ? "#i-moon" : "#i-sun");
    renderNow();
    renderRemindBar();
    renderLastParchi();
    renderToday();
    renderParchis();
  }

  // ---------- live captions while the doctor speaks ----------
  // Browser speech recognition runs next to the recorder only to *show* words live and light up
  // medicine names. The saved visit still comes from the full audio sent to Gemini.
  // en-IN keeps medicine names in English letters (Hinglish comes out in Roman script).
  // Skipped on Android, where two things using the mic at once can break the recording.
  let medNames = [];
  let medRegex = null;
  let liveRec = null, liveOn = false;
  fetch("/api/medicines").then((r) => r.json()).then((d) => {
    medNames = (d.names || []).slice().sort((a, b) => b.length - a.length);
    const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (medNames.length) medRegex = new RegExp("\\b(" + medNames.map(escRe).join("|") + ")\\b", "gi");
  }).catch(() => {});

  function liveSupported() { return !!SR && !/Android/i.test(navigator.userAgent); }

  function renderLive(text) {
    const shown = text.length > 220 ? "…" + text.slice(-220) : text;
    let html = esc(shown);
    const found = new Set();
    if (medRegex) {
      html = html.replace(medRegex, (m) => {
        const canon = medNames.find((n) => n.toLowerCase() === m.toLowerCase()) || m;
        found.add(canon);
        return `<mark>${m}</mark>`;
      });
      (text.match(medRegex) || []).forEach((m) => found.add(medNames.find((n) => n.toLowerCase() === m.toLowerCase()) || m));
    }
    $("live-text").innerHTML = html || "…";
    const box = $("live-meds");
    found.forEach((name) => {
      if (box.querySelector(`[data-n="${CSS.escape(name)}"]`)) return;
      const chip = document.createElement("span");
      chip.className = "live-chip"; chip.dataset.n = name; chip.innerHTML = ic("pill") + esc(name);
      box.appendChild(chip);
      try { navigator.vibrate && navigator.vibrate(20); } catch { /* */ }
    });
  }

  function startLiveCaptions() {
    $("live-text").textContent = "…"; $("live-meds").innerHTML = "";
    if (!liveSupported()) { $("live-box").classList.add("hidden"); return; }
    $("live-box").classList.remove("hidden");
    liveOn = true;
    let finalText = "";
    const begin = () => {
      const r = new SR();
      liveRec = r;
      r.lang = "en-IN"; r.continuous = true; r.interimResults = true;
      r.onresult = (e) => {
        let interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) finalText += e.results[i][0].transcript + " ";
          else interim += e.results[i][0].transcript;
        }
        renderLive((finalText + interim).trim());
      };
      r.onerror = () => {};
      // Chrome ends recognition after a pause; keep it going while we are still recording.
      r.onend = () => { if (liveOn) setTimeout(() => { if (liveOn) { try { begin(); } catch { /* */ } } }, 250); };
      try { r.start(); } catch { /* */ }
    };
    begin();
  }
  function stopLiveCaptions() {
    liveOn = false;
    if (liveRec) { try { liveRec.abort(); } catch { /* */ } liveRec = null; }
  }

  // ---------- show a medicine to the camera ----------
  let scanStream = null;
  let scanBusy = false;

  function scanNames() {
    const active = activeMeds().map((m) => m.name);
    if (active.length) return active;
    return [...new Set(visits.flatMap((v) => (v.medicines || []).map((m) => m.name)).filter(Boolean))];
  }
  function findSavedMed(name) {
    const lower = (name || "").toLowerCase();
    return activeMeds().find((m) => m.name.toLowerCase() === lower)
      || visits.flatMap((v) => v.medicines || []).find((m) => (m.name || "").toLowerCase() === lower);
  }

  function stopScanCamera() {
    if (scanStream) { scanStream.getTracks().forEach((tr) => tr.stop()); scanStream = null; }
  }

  function resetScanView() {
    $("scan-result").classList.add("hidden"); $("scan-result").innerHTML = ""; $("scan-fail").classList.add("hidden");
    $("scan-photo").classList.add("hidden"); $("scan-video").classList.remove("hidden");
    $("viewfinder").classList.remove("scanning", "frozen");
    $("vf-msg").classList.add("hidden");
    $("btn-shutter").classList.remove("hidden");
  }

  async function openScan() {
    stopSpeaking();
    if (!scanNames().length) { await speak(t("say_scan_none")); return; }
    if (!(await needKey())) return;
    show("screen-scan");
    resetScanView();
    speak(t("scan_hint"));
    await startScanCamera();
  }

  async function startScanCamera() {
    stopScanCamera();
    try {
      scanStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false,
      });
      const v = $("scan-video"); v.srcObject = scanStream; await v.play();
    } catch {
      $("vf-msg").textContent = t("scan_no_camera"); $("vf-msg").classList.remove("hidden");
      $("btn-shutter").classList.add("hidden");
    }
  }

  function captureFrame() {
    const v = $("scan-video");
    if (!v.videoWidth) return Promise.resolve(null);
    const scale = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(v.videoWidth * scale); c.height = Math.round(v.videoHeight * scale);
    c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
    return new Promise((res) => c.toBlob(res, "image/jpeg", 0.88));
  }

  async function onShutter() {
    const blob = await captureFrame();
    if (blob) sendScan(blob);
  }

  async function sendScan(blob) {
    if (scanBusy) return;
    scanBusy = true;
    const photo = $("scan-photo");
    photo.src = URL.createObjectURL(blob);
    photo.classList.remove("hidden"); $("scan-video").classList.add("hidden");
    stopScanCamera();
    $("viewfinder").classList.add("scanning", "frozen");
    $("vf-msg").textContent = t("scan_looking"); $("vf-msg").classList.remove("hidden");
    $("btn-shutter").classList.add("hidden");
    $("scan-result").classList.add("hidden"); $("scan-fail").classList.add("hidden");

    const fd = new FormData();
    fd.append("names", JSON.stringify(scanNames()));
    fd.append("image", blob, "medicine.jpg");
    try {
      const r = await api("/api/scan", fd);
      showScanResult(r);
    } catch (e) {
      $("vf-msg").classList.add("hidden"); $("viewfinder").classList.remove("scanning");
      if (e.code === "key_not_set") { handleApiError(e); resetScanView(); startScanCamera(); }
      else showFail("scan-fail", { msg: failText(e), retry: () => { scanBusy = false; sendScan(blob); }, sample: "strip",
        redo: () => { resetScanView(); startScanCamera(); }, redoLabel: t("fail_retake") });
    } finally {
      scanBusy = false;
      $("viewfinder").classList.remove("scanning");
      $("vf-msg").classList.add("hidden");
    }
  }

  function showScanResult(r) {
    const box = $("scan-result");
    const read = [r.read_name, r.read_strength].filter(Boolean).join(" ");
    const readLine = read ? `<p class="read-line">${esc(t("read_on_pack"))}: <b>${esc(read)}</b></p>` : "";
    const againBtn = `<button class="btn btn-ghost wide" data-act="again">${ic("camera")} ${esc(t("scan_again"))}</button>`;
    const speakBtn = `<button class="speaker" data-act="say" aria-label="Play">${ic("speaker")}</button>`;
    const m = r.status === "matched" ? findSavedMed(r.matched_name) : null;
    let say;
    if (m) {
      const canTake = (m.timing || []).includes(currentSlot());
      box.className = "scan-result match";
      box.innerHTML = `<div class="sr-tag">${ic("check")} ${esc(t("say_scan_match").replace(/[:：]$/, ""))}</div>
        <h3>${esc(m.name)}${showDose(m.dose, m.name) ? ` <span class="rx-dose">${esc(m.dose)}</span>` : ""}</h3>
        ${m.purpose_hi ? `<p class="purpose">${esc(m.purpose_hi)}</p>` : ""}
        ${dosePatternHTML(m)}
        ${medNoteHTML(m)}
        ${readLine}
        ${speakBtn}
        ${canTake ? `<button class="btn btn-yes wide" data-act="take" data-name="${esc(m.name)}">${ic("check")} ${esc(t("mark_taken"))}</button>` : ""}
        ${againBtn}`;
      say = t("say_scan_match") + " " + medSpoken(m);
    } else if (r.status === "not_in_visit") {
      box.className = "scan-result warn";
      box.innerHTML = `<div class="sr-tag warn">${ic("alert")}</div><p class="big-msg">${esc(t("say_scan_not_in_visit")(r.read_name))}</p>${readLine}
        ${speakBtn}${againBtn}`;
      say = t("say_scan_not_in_visit")(r.read_name);
    } else {
      box.className = "scan-result warn";
      box.innerHTML = `<div class="sr-tag warn">${ic("search")}</div><p class="big-msg">${esc(t("say_scan_unreadable"))}</p>
        ${speakBtn}${againBtn}`;
      say = t("say_scan_unreadable");
    }
    box.dataset.say = say;
    box.classList.remove("hidden");
    if (m) try { navigator.vibrate && navigator.vibrate([30, 40, 30]); } catch { /* */ }
    appScroller().scrollTo({ top: box.offsetTop - 80, behavior: "smooth" });
    speak(say);
  }

  function onScanResultClick(e) {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    if (b.dataset.act === "again") { stopSpeaking(); resetScanView(); startScanCamera(); }
    else if (b.dataset.act === "say") speak($("scan-result").dataset.say);
    else if (b.dataset.act === "take") {
      setTaken(currentSlot() + "|" + b.dataset.name, true);
      celebrate(t("mark_taken")); speak(t("say_taken")(b.dataset.name));
      b.remove();
    }
  }

  function openSheet() { stopSpeaking(); $("sheet").classList.remove("hidden"); }
  function closeSheet() { $("sheet").classList.add("hidden"); }

  function goHome() {
    stopSpeaking(); stopListening(); stopLiveCaptions();
    if (record.stop) record.stop();
    current = null;
    renderHome(); show("screen-home");
  }

  // ---------- render: summary ----------
  let editing = false;

  // "1" or "1 goli" says nothing the 1-0-1 pattern doesn't; only show real strengths like "5 mg".
  // The model sometimes writes "not_said" where nothing was said: treat it as no dose.
  const realDose = (d) => (d && !/^\s*(not[_ ]?said|none|null|n\/?a|-+)\s*$/i.test(d) ? d : "");
  function showDose(d, name = "") {
    if (!d || /^\s*\d+\s*(goli|tab|tablet|tablets)?\s*$/i.test(d)) return false;
    if (!realDose(d)) return false;
    const n = (d.match(/\d+(\.\d+)?/) || [])[0];
    return !(n && new RegExp(`(^|\\D)${n.replace(".", "\\.")}(\\D|$)`).test(name));
  }

  // Food + duration, written under the dose like a doctor's note.
  function medNoteHTML(m) {
    const bits = [FOOD[lang][m.food], durationText(m)].filter(Boolean);
    return bits.length ? `<p class="rx-note">${esc(bits.join(" · "))}</p>` : "";
  }

  function speakerBtn(text) {
    return `<button class="speaker" data-say="${esc(text)}" aria-label="Play">${ic("speaker")}</button>`;
  }

  // The visit is drawn as one parchi: letterhead, ℞ list of medicines with 1-0-1 timings,
  // then परहेज़ / जाँच / सलाह and the next visit circled in pen. A confirmed visit gets the red stamp.
  function renderSummary() {
    const v = current;
    const warn = $("summary-warnings");
    let w = "";
    if (v.audio_quality === "noisy" || (v.unclear_parts && v.unclear_parts.length)) {
      w += `<div class="warning-card"><p>${ic("alert")} ${esc(t("noisy_warn"))}</p>
        ${(v.unclear_parts || []).map((u) => `<div class="wc-item">${esc(u)}</div>`).join("")}
        <button class="btn btn-ink wide" id="btn-record-part">${ic("mic")} ${esc(t("record_part"))}</button></div>`;
    }
    warn.innerHTML = w;
    const partBtn = $("btn-record-part");
    if (partBtn) partBtn.addEventListener("click", () => recordCorrection("part"));

    const ce = editing ? 'contenteditable="true"' : "";
    const meds = (v.medicines || []).map((m, i) => {
      let check = "";
      if (m.needs_check) {
        check = `<div class="check-box"><p>${ic("ask")} ${esc(t("med_check"))}</p>
          ${m.options.map((o) => `<button class="chip pick" data-med="${i}" data-pick="${esc(o)}">${esc(o)}</button>`).join("")}
          <button class="chip" data-med="${i}" data-pick="__unknown">${esc(t("dont_know"))}</button></div>`;
      }
      const say = m.needs_check ? t("say_med_check")(m.options.join(lang === "hi" ? " या " : " or ")) : medSpoken(m);
      return `<li class="rx-item ${m.needs_check ? "check" : ""}">
        <div class="rx-line">
          <span class="rx-num">${i + 1}.</span>
          <span class="rx-name" ${ce} data-med="${i}" data-field="name">${esc(m.name || "?")}</span>
          ${showDose(m.dose, m.name) || editing ? `<span class="rx-dose" ${ce} data-med="${i}" data-field="dose">${esc(m.dose)}</span>` : ""}
          ${speakerBtn(say)}
        </div>
        ${m.purpose_hi ? `<p class="purpose">${esc(m.purpose_hi)}</p>` : ""}
        ${dosePatternHTML(m)}
        ${medNoteHTML(m)}
        ${check}
      </li>`;
    }).join("");

    const section = (kind, icon, label, arr) => arr && arr.length
      ? `<div class="px-sec ${kind}"><h4>${ic(icon)} ${esc(label)} ${speakerBtn(listSpoken(label, arr))}</h4>
          <ul>${arr.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : "";
    const next = v.next_visit_hi
      ? `<div class="px-next">${ic("cal")} <span>${esc(t("next_visit"))}:</span>
          <b class="circled">${esc(v.next_visit_hi)}</b> ${speakerBtn(`${t("next_visit")}: ${v.next_visit_hi}`)}</div>` : "";

    $("summary-cards").innerHTML = `<article class="parchi ${v.confirmed ? "is-checked" : ""}">
      <header class="px-head">
        <span class="px-rx">℞</span>
        <div class="px-title">${esc(t("parchi_title"))}</div>
        <div class="px-date">${esc(t("date_label"))}: <span class="hand">${esc(prettyDate(v.date))}</span>
          ${v.source === "photo" ? `<span class="src-tag">${ic("doc")} ${esc(t("from_photo"))}</span>` : ""}
          ${v.meta && v.meta.ms && !v.confirmed ? `<span class="src-tag speed">${esc(t("read_in")((v.meta.ms / 1000).toFixed(1)))}</span>` : ""}</div>
      </header>
      ${meds ? `<ol class="rx-list">${meds}</ol>` : ""}
      ${section("avoid", "ban", t("avoid"), v.avoid_hi)}
      ${section("tests", "flask", t("tests"), v.tests_hi)}
      ${section("other", "heart", t("other"), v.other_advice_hi)}
      ${next}
      ${v.confirmed ? stampHTML(t("stamp_text"), "on-paper", v.date) : ""}
    </article>`;

    $("summary-cards").querySelectorAll(".speaker").forEach((b) =>
      b.addEventListener("click", () => speak(b.dataset.say)));
    $("summary-cards").querySelectorAll("[data-pick]").forEach((b) =>
      b.addEventListener("click", () => pickMedicine(+b.dataset.med, b.dataset.pick)));

    $("transcript-text").textContent = v.transcript || "";
    $("confirm-box").classList.toggle("hidden", mode !== "confirm" || editing);
    document.body.classList.toggle("confirming", mode === "confirm" && !editing);
    $("fix-box").classList.toggle("hidden", !editing && !$("fix-box").dataset.open);
    $("btn-edit-done").classList.toggle("hidden", !editing);
    $("saved-actions").classList.toggle("hidden", mode !== "saved");
  }

  function pickMedicine(i, choice, said = "") {
    const m = current.medicines[i];
    traceAnswer(said, choice);
    if (choice !== "__unknown") m.name = choice;
    else m.name = (m.heard_name || m.name) + (lang === "hi" ? " (डॉक्टर से पूछें)" : " (ask doctor)");
    m.needs_check = false;
    persistCurrent();
    renderSummary();
  }

  function persistCurrent() {
    const i = visits.findIndex((x) => x.id === current.id);
    if (i >= 0) visits[i] = current; else visits.push(current);
    saveVisits();
  }

  async function openVisit(v, m, autoSpeak = true) {
    current = v; mode = m; editing = false; delete $("fix-box").dataset.open;
    renderSummary(); show("screen-summary");
    if (autoSpeak && m === "confirm") {
      if (v.audio_quality === "empty") { await speak(t("say_empty")); return; }
      if (v.audio_quality === "noisy") await speak(t("say_noisy"));
      await speak(visitSpoken(v, true));
      askYesNo();
    }
  }

  const stillConfirming = () => mode === "confirm" && !$("screen-summary").classList.contains("hidden");
  // Names we were not sure of are asked one by one, by voice; tapping a name still works any time.
  async function askPicksByVoice() {
    let asked = false;
    const v = current;
    const here = () => stillConfirming() && current === v;  // the patient may leave or open another parchi
    for (let guard = 0; guard < 6; guard++) {
      if (!here()) return false;
      const i = v.medicines.findIndex((m) => m.needs_check);
      if (i < 0) break;
      const opts = (v.medicines[i].options || []).slice(0, 3);
      asked = true;
      await speak(t("say_pick_numbered")(opts));
      if (!here()) return false;
      if (!v.medicines[i].needs_check) continue;  // tapped while we spoke
      $("yesno-text").textContent = t("listening");
      $("yesno-listening").classList.remove("hidden");
      const said = await listenOnce();
      $("yesno-listening").classList.add("hidden");
      if (!here()) return false;
      if (!v.medicines[i].needs_check) continue;
      const choice = pickFromSpeech(said, opts);
      if (!choice) { await speak(t("say_pick_tap")); return false; }
      pickMedicine(i, choice, said.split(" | ")[0]);
    }
    if (asked && here()) await speak(t("say_confirm"));
    return here();
  }

  async function askYesNo() {
    if (mode !== "confirm" || !SR) return;
    if (!(await askPicksByVoice())) return;
    $("yesno-text").textContent = t("listening_yesno");
    $("yesno-listening").classList.remove("hidden");
    const ans = await listenYesNo();
    $("yesno-listening").classList.add("hidden");
    if (mode !== "confirm" || $("screen-summary").classList.contains("hidden")) return;
    if (ans === "yes") onYes(); else if (ans === "no") onNo();
    else {
      $("yesno-text").textContent = t("say_yesno_tap");
      $("yesno-listening").classList.remove("hidden");
      await speak(t("say_yesno_tap"));
    }
  }

  async function onYes() {
    stopListening();
    if (current.medicines.some((m) => m.needs_check)) { await speak(t("say_pick_med")); return; }
    current.confirmed = true; mode = "saved";
    persistCurrent(); renderSummary();
    celebrate();
    speak(t("say_saved"));
  }

  async function onNo() {
    stopListening();
    $("fix-box").dataset.open = "1";
    $("confirm-box").classList.add("hidden");
    $("fix-box").classList.remove("hidden");
    await speak(t("say_what_wrong"));
    recordCorrection("fix");
  }

  // ---------- flows ----------
  async function needKey() {
    if (keySet) return true;
    showError(t("key_banner")); await speak(t("say_key")); return false;
  }

  async function startDoctorRecording() {
    stopSpeaking();
    if (!(await needKey())) return;
    $("rec-hint").textContent = t("rec_hint");
    show("screen-recording");
    await speak(t("say_consent"));
    let res;
    try {
      res = await record({ vad: false, waveEl: $("rec-wave"), timerEl: $("rec-timer"), onStart: startLiveCaptions });
    } catch { stopLiveCaptions(); showError(t("mic_denied")); return goHome(); }
    stopLiveCaptions();
    if (!res.heardSpeech || res.ms < 1500) {
      show("screen-processing");
      logRun("/api/visit", { meta: { model: "not called: the mic level meter heard no speech", ms: 0 } }, 0, null, "nothing sent");
      return procFail({ msg: t("say_empty"), redo: startDoctorRecording, redoLabel: t("fail_record_again"), sample: "audio" });
    }
    show("screen-processing"); speak(t("say_processing"));
    const fd = new FormData(); fd.append("audio", res.blob, "visit.webm");
    await createVisit("/api/visit", fd, "audio", startDoctorRecording);
  }

  // Send audio or a photo, then show the new parchi for the patient to confirm.
  // Every outcome is a visible end state: the parchi, or a plain failure with what was heard or read.
  async function createVisit(path, fd, sample, redo = null) {
    const photo = path === "/api/visit-photo";
    const again = () => {
      show("screen-processing");
      if (photo) { $("proc-photo-wrap").classList.remove("hidden"); $("proc-writing").classList.add("hidden"); }
      speak(t("say_processing")); createVisit(path, fd, sample, redo);
    };
    try {
      const v = await api(path, fd);
      if (v.audio_quality === "empty" || (!v.medicines.length && !v.avoid_hi.length && !v.next_visit_hi && !v.tests_hi.length && !v.other_advice_hi.length)) {
        return procFail({ msg: t(photo ? "fail_no_meds_photo" : (v.transcript ? "fail_no_meds_audio" : "say_empty")),
          heard: v.transcript, heardLabel: t(photo ? "fail_read" : "fail_heard"),
          redo, redoLabel: redo ? t("fail_record_again") : "", sample });
      }
      visits.push(v); saveVisits();
      openVisit(v, "confirm");
    } catch (e) {
      if (e.code === "key_not_set") { handleApiError(e); return goHome(); }
      procFail({ msg: failText(e), heard: e.rawText, heardLabel: t("fail_read"),
        retry: e.code === "audio_unreadable" ? null : again, sample });
    }
  }

  // A WhatsApp voice note from the doctor, or a recording made earlier.
  async function addFromAudioFile(file) {
    stopSpeaking();
    if (!(await needKey())) return;
    if (file.size > 15 * 1024 * 1024) { showError(t("file_too_big")); speak(t("file_too_big")); return; }
    show("screen-processing"); speak(t("say_processing"));
    const fd = new FormData(); fd.append("audio", file, file.name || "voice-note");
    await createVisit("/api/visit", fd, "audio");
  }

  // A photo of the paper prescription: shown being "read" while the model works.
  async function addFromPrescriptionPhoto(file) {
    stopSpeaking();
    if (!(await needKey())) return;
    const blob = await shrinkImage(file);
    if (blob.size > 8 * 1024 * 1024) { showError(t("file_too_big")); speak(t("file_too_big")); return; }
    show("screen-processing");
    const img = $("proc-photo"); img.src = URL.createObjectURL(blob);
    $("proc-photo-wrap").classList.remove("hidden"); $("proc-writing").classList.add("hidden");
    startProcSteps(t("proc_steps_photo"));
    speak(t("say_reading_parchi"));
    const fd = new FormData(); fd.append("image", blob, "prescription.jpg");
    await createVisit("/api/visit-photo", fd, "photo");
  }

  // Phone photos can be 5-10 MB; scale to ~1600 px so upload is quick and handwriting stays readable.
  function shrinkImage(file) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => {
        const scale = Math.min(1, 1600 / Math.max(im.width, im.height));
        if (scale === 1 && file.size < 3 * 1024 * 1024) { URL.revokeObjectURL(url); return resolve(file); }
        const c = document.createElement("canvas");
        c.width = Math.round(im.width * scale); c.height = Math.round(im.height * scale);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob((b) => resolve(b || file), "image/jpeg", 0.9);
      };
      im.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
      im.src = url;
    });
  }

  // kind: "fix" (spoken correction, auto stop on silence) | "part" (re-record a doctor part, manual stop)
  async function recordCorrection(kind) {
    if (!(await needKey())) return;
    stopListening();
    $("rec-hint").textContent = kind === "fix" ? t("rec_hint_fix") : t("rec_hint_part");
    show("screen-recording");
    let res;
    try {
      res = await record({ vad: kind === "fix", maxMs: kind === "fix" ? 60000 : 5 * 60000,
        waveEl: $("rec-wave"), timerEl: $("rec-timer") });
    } catch { showError(t("mic_denied")); return openVisit(current, mode, false); }
    if (!res.heardSpeech) { await speak(t("say_empty")); return openVisit(current, mode, false); }
    show("screen-processing"); speak(t("say_processing"));
    const fd = new FormData();
    fd.append("visit", JSON.stringify(current));
    fd.append("audio", res.blob, "fix.webm");
    try {
      const v = await api("/api/correct", fd);
      v.sample = current.sample;
      current = v; persistCurrent();
      openVisit(v, "confirm");
    } catch (e) { handleApiError(e); openVisit(current, mode, false); }
  }

  function startEdit() {
    editing = true; renderSummary();
    $("fix-box").classList.remove("hidden");
  }
  function finishEdit() {
    document.querySelectorAll("[data-field]").forEach((el) => {
      const m = current.medicines[+el.dataset.med];
      if (m) m[el.dataset.field] = el.textContent.trim();
    });
    editing = false; delete $("fix-box").dataset.open;
    current.medicines.forEach((m) => { m.needs_check = false; });
    persistCurrent(); mode = "confirm"; renderSummary();
    speak(visitSpoken(current, true)).then(askYesNo);
  }

  // ---------- ask ----------
  let askBusy = false;
  function openAsk() {
    stopSpeaking();
    $("screen-ask").classList.remove("has-answer");
    $("ask-result").classList.add("hidden");
    $("clarify-box").classList.add("hidden");
    $("ask-status").textContent = "";
    renderMedChips();
    show("screen-ask");
  }

  // One-tap questions about the patient's own medicines, so nobody has to think what to ask.
  function renderMedChips() {
    const box = $("my-med-chips");
    const meds = activeMeds().slice(0, 3);
    box.classList.toggle("hidden", !meds.length);
    box.innerHTML = meds.length ? `<p>${esc(t("your_meds_ask"))}</p>` +
      meds.map((m) => `<button class="chip med" data-q="${esc(t("ask_when")(m.name))}">${ic("pill")} ${esc(t("ask_when")(m.name))}</button>`).join("") : "";
  }

  async function askByVoice() {
    if (askBusy) { if (record.stop) record.stop(); return; }
    if (!visits.length) { $("ask-status").textContent = t("say_no_visits"); await speak(t("say_no_visits")); return; }
    if (!(await needKey())) return;
    stopSpeaking();
    askBusy = true;
    $("btn-ask-mic").classList.add("on"); $("ask-mic-icon").innerHTML = '<use href="#i-stop"/>';
    $("ask-status").textContent = t("ask_listening");
    let res;
    try { res = await record({ vad: true, maxMs: 40000, waveEl: $("ask-wave") }); }
    catch { showError(t("mic_denied")); }
    $("btn-ask-mic").classList.remove("on"); $("ask-mic-icon").innerHTML = '<use href="#i-mic"/>';
    askBusy = false;
    if (!res) { $("ask-status").textContent = ""; return; }
    if (!res.heardSpeech) {
      logRun("/api/ask", { meta: { model: "not called: the mic level meter heard no speech", ms: 0 } }, 0, null, "nothing sent");
      $("ask-status").textContent = t("say_empty"); await speak(t("say_empty")); return;
    }
    await sendQuestion({ audio: res.blob });
  }

  async function sendQuestion({ audio = null, text = null }) {
    if (!visits.length) { $("ask-status").textContent = t("say_no_visits"); await speak(t("say_no_visits")); return; }
    if (!(await needKey())) return;
    $("ask-fail").classList.add("hidden");
    $("ask-status").textContent = t("ask_thinking");
    speak(t("say_processing"));
    const fd = new FormData();
    fd.append("visits", JSON.stringify(visits));
    fd.append("lang", lang);
    if (audio) fd.append("audio", audio, "q.webm");
    if (text) fd.append("text", text);
    try {
      const r = await api("/api/ask", fd);
      $("ask-status").textContent = "";
      showAnswer(r, text);
    } catch (e) {
      $("ask-status").textContent = "";
      if (e.code === "key_not_set") return handleApiError(e);
      showFail("ask-fail", { msg: failText(e), retry: () => sendQuestion({ audio, text }), sample: "ask", home: false });
    }
  }

  async function showAnswer(r, typed) {
    const box = $("ask-result");
    $("screen-ask").classList.add("has-answer");
    $("ask-question").textContent = "“" + (r.question_heard || typed || "") + "”";
    $("clarify-box").classList.add("hidden");
    box.classList.remove("not-found", "general", "emergency");
    const L = r.lang === "en" || r.lang === "hi" ? r.lang : lang;  // reply in the language they spoke
    const tl = (k) => T[L][k];
    let say, label = "";
    if (r.status === "answered" && r.answer) {
      say = r.answer;
      label = tl("label_from_parchi");
    } else if (r.status === "general" && r.answer) {
      say = r.answer; label = tl("label_general"); box.classList.add("general");
    } else if (r.status === "emergency") {
      say = r.answer || tl("say_emergency"); label = tl("label_emergency"); box.classList.add("emergency");
      try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch { /* */ }
    } else if (r.no_speech) {
      // Measured in code: the recording had no speech, so nothing was sent to the model.
      $("ask-question").textContent = "";
      say = tl("say_empty"); box.classList.add("not-found");
    } else if (r.status === "unclear") {
      say = tl("say_unclear"); $("clarify-box").classList.remove("hidden"); box.classList.add("not-found");
    } else {
      say = r.answer || tl("say_not_found"); label = tl("label_ask_doctor"); box.classList.add("not-found");
    }
    $("ask-label").textContent = label;
    $("ask-label").classList.toggle("hidden", !label);
    $("ask-answer").textContent = say;
    $("ask-call").classList.toggle("hidden", r.status !== "emergency");
    box.classList.remove("hidden");
    lastAnswer = say; lastAnswerLang = L;
    await speak(say, L);
  }

  function handleApiError(e) {
    if (e.code === "key_not_set") { keySet = false; renderKeyBanner(); speak(t("say_key")); showError(t("key_banner")); }
    else {
      // Technical details go to the console, not to an elderly user's screen.
      if (e.message) console.warn("API error:", e.message);
      showError(failText(e)); speak(failText(e));
    }
  }

  // ---------- share ----------
  function shareText(v) {
    const lines = [`${t("share_head")} – ${prettyDate(v.date)}`, "", `💊 ${t("medicines")}:`];
    v.medicines.forEach((m) => {
      const tm = (m.timing || []).map((x) => TIMING[lang][x]).join(", ");
      lines.push(`• ${m.name}${showDose(m.dose, m.name) ? " " + m.dose : ""} – ${[tm, FOOD[lang][m.food], durationText(m)].filter(Boolean).join(", ")}`);
    });
    if (v.avoid_hi.length) lines.push("", `🚫 ${t("avoid")}: ${v.avoid_hi.join(", ")}`);
    if (v.tests_hi.length) lines.push(`🧪 ${t("tests")}: ${v.tests_hi.join(", ")}`);
    if (v.other_advice_hi.length) lines.push(`🚶 ${t("other")}: ${v.other_advice_hi.join(", ")}`);
    if (v.next_visit_hi) lines.push(`📅 ${t("next_visit")}: ${v.next_visit_hi}`);
    lines.push("", "— Doctor Ne Kya Bola");
    return lines.join("\n");
  }

  // ---------- wire up ----------
  $("go-home").addEventListener("click", goHome);
  $("lang-toggle").addEventListener("click", () => {
    lang = lang === "hi" ? "en" : "hi"; store.set(LS_LANG, lang); applyLang();
    if (!$("screen-summary").classList.contains("hidden") && current) renderSummary(); else renderHome();
    renderMedChips();
  });
  $("btn-record").addEventListener("click", () => { closeSheet(); startDoctorRecording(); });
  $("btn-new").addEventListener("click", openSheet);
  document.querySelector(".quick").addEventListener("click", (e) => {
    const q = e.target.closest("[data-quick]"); if (!q) return;
    const k = q.dataset.quick;
    if (k === "record") startDoctorRecording();
    else if (k === "photo") $("presc-file").click();
    else if (k === "ask") openAsk();
    else if (k === "scan") openScan();
  });
  const onSlipClick = (e) => {
    if (e.target.closest("[data-open-sheet]")) return openSheet();
    const b = e.target.closest(".mini-parchi"); if (!b) return;
    const v = visits.find((x) => x.id === b.dataset.id);
    if (v) openVisit(v, v.confirmed ? "saved" : "confirm", false);
  };
  $("last-parchi").addEventListener("click", onSlipClick);
  $("visit-list").addEventListener("click", onSlipClick);
  $("btn-parchis").addEventListener("click", () => { stopSpeaking(); renderHome(); show("screen-parchis"); });
  document.querySelector('.tab[data-tab="screen-home"]').addEventListener("click", goHome);
  $("sheet").addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeSheet(); });
  $("now-card").addEventListener("click", (e) => {
    if (e.target.closest('[data-act="new"]')) return openSheet();
    const sp = e.target.closest(".speaker"); if (sp) return speak(sp.dataset.say);
    onTodayClick(e);
  });
  $("btn-stop").addEventListener("click", () => record.stop && record.stop());
  $("btn-ask").addEventListener("click", openAsk);
  $("btn-ask-this").addEventListener("click", openAsk);
  $("btn-yes").addEventListener("click", onYes);
  $("btn-no").addEventListener("click", onNo);
  $("btn-fix-voice").addEventListener("click", () => recordCorrection("fix"));
  $("btn-fix-edit").addEventListener("click", startEdit);
  $("btn-edit-done").addEventListener("click", finishEdit);
  $("btn-play-all").addEventListener("click", () => speak(visitSpoken(current, false)));
  $("btn-share").addEventListener("click", () => {
    window.open("https://wa.me/?text=" + encodeURIComponent(shareText(current)), "_blank");
  });
  $("btn-delete").addEventListener("click", () => {
    if (!confirm(t("delete_confirm"))) return;
    visits = visits.filter((x) => x.id !== current.id); saveVisits(); goHome();
  });
  $("btn-ask-mic").addEventListener("click", askByVoice);
  $("today-box").addEventListener("click", onTodayClick);
  $("btn-scan").addEventListener("click", openScan);
  const onPick = (id, fn) => $(id).addEventListener("change", (e) => {
    closeSheet();
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (f) fn(f);
  });
  onPick("presc-file", addFromPrescriptionPhoto);
  document.querySelectorAll("[data-demo]").forEach((b) => b.addEventListener("click", () => { revealApp(); runDemo(b.dataset.demo); }));
  // The main demo buttons do the real thing: pick your own photo / voice note, open the camera or mic.
  document.querySelectorAll("[data-real]").forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.real;
    revealApp();
    if (k === "photo") $("presc-file").click();
    else if (k === "audio") $("audio-file").click();
    else if (k === "strip") openScan();
    else if (k === "ask") { openAsk(); askByVoice(); }
  }));
  onPick("audio-file", addFromAudioFile);
  $("btn-shutter").addEventListener("click", onShutter);
  $("scan-file").addEventListener("change", (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (f) sendScan(f);
  });
  $("scan-result").addEventListener("click", onScanResultClick);
  $("speaking-bar").addEventListener("click", stopSpeaking);
  $("btn-replay").addEventListener("click", () => speak(lastAnswer, lastAnswerLang));
  $("btn-clarify-med").addEventListener("click", () => sendQuestion({ text: t("clarify_med_q") }));
  $("btn-clarify-visit").addEventListener("click", () => sendQuestion({ text: t("clarify_visit_q") }));
  $("ask-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = $("ask-input").value.trim(); if (!q) return;
    $("ask-input").value = ""; sendQuestion({ text: q });
  });
  $("screen-ask").addEventListener("click", (e) => {
    const b = e.target.closest(".examples .chip"); if (b) sendQuestion({ text: b.dataset.q });
  });

  document.querySelector('.tab[data-tab="screen-home"]').classList.add("on");

  // Install on the phone (PWA) + offline. The browser decides when installing is possible.
  let installPrompt = null;
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); installPrompt = e;
    if (!matchMedia("(display-mode: standalone)").matches) $("install-card").classList.remove("hidden");
  });
  window.addEventListener("appinstalled", () => $("install-card").classList.add("hidden"));
  // reminders
  $("remind-bar").addEventListener("click", openRemindSheet);
  $("remind-sheet").addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeRemindSheet(); });
  $("remind-save").addEventListener("click", async () => {
    const r = remState();
    SLOTS.forEach((s) => { if ($("rt-" + s).value) r.times[s] = $("rt-" + s).value; });
    r.on = true;
    // Don't fire right away for a time that already passed today when the user only just set it.
    const now = nowMin(); r.fired = { date: todayISO(), slots: SLOTS.filter((s) => toMin(r.times[s]) < now) };
    saveRem(r); await askNotifyPermission();
    closeRemindSheet(); renderRemindBar(); celebrate(t("remind_on_title"));
  });
  $("remind-off").addEventListener("click", () => { const r = remState(); r.on = false; saveRem(r); closeRemindSheet(); renderRemindBar(); });
  $("remind-test").addEventListener("click", async () => {
    await askNotifyPermission();
    const slot = [currentSlot(), ...SLOTS].find((s) => slotMedsLeft(s).length);
    closeRemindSheet();
    if (!slot) { speak(t("remind_none")); return; }
    speak(t("remind_test_set"));
    setTimeout(() => fireReminder(slot), 10000);
  });
  $("rp-taken").addEventListener("click", () => {
    if (remSlot) slotMedsLeft(remSlot).forEach((m) => setTaken(remSlot + "|" + m.name, true));
    $("remind-pop").classList.add("hidden"); stopSpeaking();
    renderHome(); celebrate(t("stamp_taken"));
  });
  $("rp-snooze").addEventListener("click", () => {
    const r = remState(); r.snooze = { slot: remSlot, date: todayISO(), at: nowMin() + 10 }; saveRem(r);
    $("remind-pop").classList.add("hidden"); stopSpeaking();
  });
  setInterval(remindTick, 20000); setTimeout(remindTick, 3000);
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener("message", (e) => { if (e.data && e.data.type === "reminder-open") goHome(); });

  $("install-card").addEventListener("click", async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice.catch(() => {});
    installPrompt = null; $("install-card").classList.add("hidden");
  });
  seedSample();
  applyLang();
  renderHome();
  checkHealth();

  // "Under the hood" starts with the real saved run of the same clip the hero plays.
  fetch("/static/demo/fallback-audio.json").then((r) => r.json())
    .then((d) => logRun("/api/visit", d, 0, null, "the hero clip, saved run")).catch(() => {});

  // ---------- hero: the real 10-second clip and the parchi it becomes ----------
  // The finished parchi is plain HTML. This only replays it as an enhancement: rows hide, then
  // stamp back in while the waveform fills. Silent on its own; sound only after "Hear it".
  try { heroSequence(); } catch (e) { /* the static, filled parchi stays */ }
  function heroSequence() {
    const fig = $("visit"); if (!fig) return;
    const audio = $("visit-audio"), btn = $("hear-btn"), wave = $("visit-wave"), msg = $("hear-msg");
    const steps = [...fig.querySelectorAll("[data-at]")].map((el) => ({ el, at: parseFloat(el.dataset.at) }));
    // The finished card is where the page spends most of its time: a silent build of about 4 s,
    // then 6 s fully finished, then a one-frame reset to the pencil state (rows at 50%), and again.
    // With "Hear it" the build follows the 10 s clip instead, and the same 6 s hold follows it.
    const DUR = 10.02, BUILD = 4, HOLD = 6000, FIRST_HOLD = 2000;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let mode = "idle", t0 = 0, raf = 0, timer = 0, inView = false;

    const setP = (p) => wave.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(4));
    const span = () => (mode === "sound" ? DUR : BUILD);
    const paint = (t) => {
      const k = span() / DUR; // the data-at times are written for the 10 s clip
      steps.forEach(({ el, at }) => el.classList.toggle("off", t < at * k));
      setP(t / span());
    };
    // Finished = exactly the first-paint card: every row at 1, nothing left over from the replay.
    const finished = () => { steps.forEach(({ el }) => el.classList.remove("off")); fig.classList.remove("seq"); };
    const stop = () => { cancelAnimationFrame(raf); clearTimeout(timer); raf = 0; timer = 0; };
    const setPlaying = (on) => { btn.classList.toggle("playing", on); btn.setAttribute("aria-pressed", String(on)); };

    function frame() {
      const t = mode === "sound" ? audio.currentTime : (performance.now() - t0) / 1000;
      paint(t);
      if (t >= span() - 0.02 || (mode === "sound" && audio.ended)) return done();
      raf = requestAnimationFrame(frame);
    }
    function done() {
      const wasSound = mode === "sound";
      stop(); finished(); setP(1); mode = "idle";
      if (wasSound) setPlaying(false);
      timer = setTimeout(() => { timer = 0; if (inView) startSilent(); }, HOLD); // hold the finished parchi, then loop
    }
    // Reset to the pencil state in one frame: no transition on the way down, only on the way in.
    function begin(m) {
      stop(); mode = m; fig.classList.add("seq", "snap");
      t0 = performance.now(); paint(0);
      void fig.offsetWidth; fig.classList.remove("snap");
      raf = requestAnimationFrame(frame);
    }
    function startSilent() { if (!still.matches && mode === "idle") begin("silent"); }
    function rest() { stop(); mode = "idle"; finished(); setP(0); }

    // Sound only ever starts here, inside the button's click. `armed` is true only between a press
    // and the end (or a second press); if anything else ever starts this element, it is paused at once.
    let armed = false;
    audio.addEventListener("play", () => { if (!armed) audio.pause(); });
    audio.addEventListener("ended", () => { armed = false; });
    async function hear() {
      msg.classList.add("hidden");
      if (btn.classList.contains("playing")) { armed = false; audio.pause(); rest(); setPlaying(false); return; }
      stopSpeaking();
      try { audio.currentTime = 0; } catch { /* not loaded yet */ }
      armed = true;
      try { await audio.play(); } catch { armed = false; return noSound(); }
      setPlaying(true);
      if (still.matches) { stop(); mode = "sound"; finished(); return; } // reduced motion: sound only, nothing moves
      begin("sound");
    }
    function noSound() {
      armed = false;
      if (btn.classList.contains("playing")) { rest(); setPlaying(false); }
      msg.textContent = "The sound could not load here. The parchi shown is what this clip becomes.";
      msg.classList.remove("hidden");
    }
    btn.addEventListener("click", hear);
    // A missing file fails on the last <source>, and play() may then never settle: say so.
    const srcs = audio.querySelectorAll("source");
    if (srcs.length) srcs[srcs.length - 1].addEventListener("error", noSound);
    audio.addEventListener("ended", () => { if (still.matches) { mode = "idle"; setPlaying(false); } });

    // Starts when the hero is on screen (after a short look at the finished parchi); pauses when it isn't.
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => {
        inView = en.isIntersecting;
        if (inView && mode === "idle" && !timer) timer = setTimeout(() => { timer = 0; startSilent(); }, FIRST_HOLD);
        if (!inView && mode === "silent") rest();
      }, { threshold: 0.35 }).observe(fig);
    }

    // Waveform from the real clip: decode once (silently) with Web Audio, draw 72 peaks. If this fails
    // (old browser, no network), the bars already drawn in the HTML from the same clip stay.
    (async () => {
      // An OfflineAudioContext only decodes: it has no speakers, so it can never make a sound.
      const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!Off) return;
      const buf = await (await fetch("/static/demo/doctor-voice.ogg")).arrayBuffer();
      const data = await new Promise((ok, no) => { const p = new Off(1, 1, 44100).decodeAudioData(buf, ok, no); if (p && p.catch) p.catch(no); });
      const ch = data.getChannelData(0), N = 72, step = Math.floor(ch.length / N), peaks = [];
      for (let i = 0; i < N; i++) { let m = 0; for (let j = i * step; j < (i + 1) * step; j++) { const v = Math.abs(ch[j]); if (v > m) m = v; } peaks.push(m); }
      const max = Math.max(...peaks) || 1;
      const rects = peaks.map((v, i) => { const h = Math.max(0.06, v / max) * 36; return `<rect x="${i * 10 + 3}" y="${(20 - h / 2).toFixed(1)}" width="4" height="${h.toFixed(1)}" rx="2"/>`; }).join("");
      wave.querySelectorAll("svg").forEach((svg) => { svg.innerHTML = rects; });
    })().catch(() => {});
  }

  // ---------- one entrance per section: 12px rise + fade, once, as it comes into view ----------
  (function entrances() {
    const els = [...document.querySelectorAll("[data-enter]")];
    const show = (el) => el.classList.add("in");
    window.dnkbReady = true;
    if (!document.documentElement.classList.contains("motion") || !("IntersectionObserver" in window)) { els.forEach(show); return; }
    const io = new IntersectionObserver((entries) => {
      entries.filter((en) => en.isIntersecting).forEach((en, i) => {
        en.target.style.setProperty("--i", i); show(en.target); io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    els.forEach((el) => io.observe(el));
  })();
})();
