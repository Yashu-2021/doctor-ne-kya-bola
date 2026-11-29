/* Doctor Ne Kya Bola: voice-first frontend.
 * Visits are saved only on this phone (localStorage).
 */
(() => {
  "use strict";

  // ---------- text ----------
  const T = {
    hi: {
      record_btn: "डॉक्टर की बात रिकॉर्ड करो",
      ask_btn: "पूछो",
      past_visits: "पिछली विज़िट",
      no_visits: "अभी कोई विज़िट नहीं है।",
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
      say_med_check: (opts) => `एक दवाई का नाम साफ़ नहीं सुना। क्या ये ${opts} थी?`,
      // labels
      avoid: "ये नहीं करना",
      tests: "टेस्ट करवाने हैं",
      next_visit: "दोबारा दिखाना है",
      other: "और सलाह",
      med_check: "क्या ये दवाई थी?",
      dont_know: "पता नहीं, डॉक्टर से पूछेंगे",
      noisy_warn: "⚠️ आवाज़ साफ़ नहीं आई। कुछ बातें छूट गई हो सकती हैं।",
      record_part: "🎙️ वो हिस्सा दोबारा रिकॉर्ड करो",
      key_banner: "⚙️ Key not set: GEMINI_API_KEY नहीं है। सैंपल विज़िट देख और सुन सकते हैं, पर नई रिकॉर्डिंग और सवाल के लिए key चाहिए।",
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
      ask_btn: "Ask",
      past_visits: "Past visits",
      no_visits: "No visits yet.",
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
      say_med_check: (opts) => `I did not hear one medicine name clearly. Was it ${opts}?`,
      avoid: "Avoid",
      tests: "Tests to do",
      next_visit: "Next visit",
      other: "Other advice",
      med_check: "Was it this medicine?",
      dont_know: "Not sure, will ask doctor",
      noisy_warn: "⚠️ The sound was not clear. Something may be missing.",
      record_part: "🎙️ Record that part again",
      key_banner: "⚙️ Key not set: GEMINI_API_KEY is missing. You can view and hear the sample visit, but new recordings and questions need the key.",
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
  const TIMING_ICON = { morning: "☀️", afternoon: "🌤️", night: "🌙", when_needed: "🆘" };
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

  function speak(text) {
    return new Promise((resolve) => {
      if (!("speechSynthesis" in window) || !text) return resolve();
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const want = lang === "hi" ? "hi" : "en-IN";
      const v = voices.find((x) => x.lang && x.lang.toLowerCase().startsWith(want.toLowerCase()))
        || (lang === "en" ? voices.find((x) => x.lang && x.lang.startsWith("en")) : null);
      if (v) u.voice = v;
      u.lang = lang === "hi" ? "hi-IN" : "en-IN";
      u.rate = 0.9;
      let done = false;
      const finish = () => { if (!done) { done = true; resolve(); } };
      u.onend = finish; u.onerror = finish;
      setTimeout(finish, Math.max(4000, text.length * 120)); // safety if onend never fires
      speechSynthesis.speak(u);
    });
  }
  function stopSpeaking() { try { speechSynthesis.cancel(); } catch { /* */ } }

  // ---------- recorder ----------
  // vad=true: stop after ~3 s of silence once speech has started (elderly users pause).
  async function record({ vad = false, maxMs = 5 * 60 * 1000, levelEl = null, timerEl = null, onStart = null } = {}) {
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

    const started = Date.now();
    let heardSpeech = false, lastLoud = Date.now(), peak = 0, raf;
    const SILENCE_MS = 3000, LOUD = 0.03;

    return new Promise((resolve) => {
      const stop = () => { if (rec.state !== "inactive") rec.stop(); };
      record.stop = stop;
      rec.onstop = () => {
        cancelAnimationFrame(raf);
        stream.getTracks().forEach((tr) => tr.stop());
        ctx.close().catch(() => {});
        resolve({ blob: new Blob(chunks, { type: rec.mimeType || "audio/webm" }), heardSpeech, peak, ms: Date.now() - started });
      };
      const tick = () => {
        an.getFloatTimeDomainData(buf);
        let sum = 0; for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
        const rms = Math.sqrt(sum / buf.length);
        peak = Math.max(peak, rms);
        if (levelEl) levelEl.style.width = Math.min(100, rms * 900) + "%";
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
  function listenYesNo() {
    return new Promise((resolve) => {
      if (!SR) return resolve(null);
      const r = new SR();
      activeRec = r;
      r.lang = lang === "hi" ? "hi-IN" : "en-IN";
      r.interimResults = false; r.maxAlternatives = 3;
      let result = null;
      r.onresult = (e) => {
        const said = Array.from(e.results[0]).map((a) => a.transcript.toLowerCase()).join(" ");
        const NO = /(नहीं|नही|ना\b|गलत|\bna\b|\bnahi|\bnahin|galat|\bno\b|wrong)/;
        const YES = /(हाँ|हां|\bहा\b|जी|सही|ठीक|\bhaan?\b|\bha\b|\bji\b|sahi|theek|thik|\byes\b|\bok|correct)/;
        if (NO.test(said)) result = "no"; else if (YES.test(said)) result = "yes";
      };
      r.onerror = () => {};
      r.onend = () => { activeRec = null; resolve(result); };
      try { r.start(); } catch { resolve(null); }
      setTimeout(() => { try { r.stop(); } catch { /* */ } }, 7000);
    });
  }
  function stopListening() { if (activeRec) { try { activeRec.abort(); } catch { /* */ } activeRec = null; } }

  // ---------- api ----------
  async function api(path, form) {
    const r = await fetch(path, { method: "POST", body: form });
    let data = {};
    try { data = await r.json(); } catch { /* */ }
    if (!r.ok) { const e = new Error(data.message || "error"); e.code = data.error || "http_" + r.status; throw e; }
    return data;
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
    window.scrollTo(0, 0);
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
    if (m.dose) parts.push(m.dose);
    const tm = (m.timing || []).map((x) => TIMING[lang][x]).filter(Boolean);
    if (tm.length) parts.push(tm.join(lang === "hi" ? " और " : " and "));
    if (FOOD[lang][m.food]) parts.push(FOOD[lang][m.food]);
    const d = durationText(m, true); if (d) parts.push(d);
    return parts.join(", ") + (lang === "hi" ? "।" : ".");
  }

  function listSpoken(label, arr) { return arr && arr.length ? `${label}: ${arr.join(", ")}.` : ""; }

  function visitSpoken(v, withConfirm) {
    const out = [t("say_doctor_said")];
    (v.medicines || []).forEach((m) => {
      if (m.needs_check) out.push(t("say_med_check")(m.options.join(lang === "hi" ? " या " : " or ")));
      else out.push(medSpoken(m));
    });
    out.push(listSpoken(t("avoid"), v.avoid_hi));
    out.push(listSpoken(t("tests"), v.tests_hi));
    out.push(listSpoken(t("other"), v.other_advice_hi));
    if (v.next_visit_hi) out.push(`${t("next_visit")}: ${v.next_visit_hi}.`);
    if (withConfirm) out.push(t("say_confirm"));
    return out.filter(Boolean).join(" ");
  }

  // ---------- render: home ----------
  function renderHome() {
    const list = $("visit-list");
    const sorted = [...visits].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    if (!sorted.length) { list.innerHTML = `<p class="empty">${esc(t("no_visits"))}</p>`; return; }
    list.innerHTML = sorted.map((v) => {
      const meds = (v.medicines || []).map((m) => m.name).filter(Boolean).join(", ");
      const tags = (v.sample ? `<span class="tag">${esc(t("sample"))}</span>` : "") +
        (!v.confirmed ? `<span class="tag">${esc(t("not_confirmed"))}</span>` : "");
      return `<button class="visit-item" data-id="${esc(v.id)}">
        <div><div class="d">${esc(prettyDate(v.date))}${tags}</div><div class="s">💊 ${esc(meds || "—")}</div></div>
        <span>›</span></button>`;
    }).join("");
    list.querySelectorAll(".visit-item").forEach((b) => b.addEventListener("click", () => {
      const v = visits.find((x) => x.id === b.dataset.id);
      if (v) openVisit(v, v.confirmed ? "saved" : "confirm", false);
    }));
  }

  function goHome() {
    stopSpeaking(); stopListening();
    if (record.stop) record.stop();
    current = null;
    renderHome(); show("screen-home");
  }

  // ---------- render: summary ----------
  let editing = false;

  function cardHTML(kind, icon, title, bodyHTML, speakText, extraClass = "") {
    return `<div class="card ${kind} ${extraClass}">
      <h3>${icon} ${title}</h3>
      <button class="speaker" data-say="${esc(speakText)}" aria-label="Play">🔊</button>
      ${bodyHTML}</div>`;
  }

  function renderSummary() {
    const v = current;
    const warn = $("summary-warnings");
    let w = "";
    if (v.audio_quality === "noisy" || (v.unclear_parts && v.unclear_parts.length)) {
      w += `<div class="warning-card"><p>${esc(t("noisy_warn"))}</p>
        ${(v.unclear_parts || []).map((u) => `<div>• ${esc(u)}</div>`).join("")}
        <button class="mid-btn orange wide" id="btn-record-part">${esc(t("record_part"))}</button></div>`;
    }
    warn.innerHTML = w;
    const partBtn = $("btn-record-part");
    if (partBtn) partBtn.addEventListener("click", () => recordCorrection("part"));

    const ce = editing ? 'contenteditable="true"' : "";
    let html = "";
    (v.medicines || []).forEach((m, i) => {
      const pills = [];
      if (m.dose) pills.push(`<span class="pill" ${ce} data-med="${i}" data-field="dose">${esc(m.dose)}</span>`);
      (m.timing || []).forEach((x) => pills.push(`<span class="pill">${TIMING_ICON[x] || ""} ${esc(TIMING[lang][x] || x)}</span>`));
      if (FOOD[lang][m.food]) pills.push(`<span class="pill">🍽️ ${esc(FOOD[lang][m.food])}</span>`);
      const d = durationText(m); if (d) pills.push(`<span class="pill">📆 ${esc(d)}</span>`);
      let check = "";
      if (m.needs_check) {
        check = `<div class="check-box"><p>❓ ${esc(t("med_check"))}</p>
          ${m.options.map((o) => `<button class="chip pick" data-med="${i}" data-pick="${esc(o)}">${esc(o)}</button>`).join("")}
          <button class="chip" data-med="${i}" data-pick="__unknown">${esc(t("dont_know"))}</button></div>`;
      }
      const body = (m.purpose_hi ? `<p class="purpose">${esc(m.purpose_hi)}</p>` : "") +
        `<div class="pills">${pills.join("")}</div>${check}`;
      html += cardHTML("med", "💊", `<span ${ce} data-med="${i}" data-field="name">${esc(m.name || "?")}</span>`, body,
        m.needs_check ? t("say_med_check")(m.options.join(lang === "hi" ? " या " : " or ")) : medSpoken(m),
        m.needs_check ? "check" : "");
    });
    const listCard = (kind, icon, label, arr) => arr && arr.length
      ? cardHTML(kind, icon, esc(label), `<ul>${arr.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`, listSpoken(label, arr)) : "";
    html += listCard("avoid", "🚫", t("avoid"), v.avoid_hi);
    html += listCard("tests", "🧪", t("tests"), v.tests_hi);
    html += listCard("other", "🚶", t("other"), v.other_advice_hi);
    if (v.next_visit_hi) {
      html += cardHTML("next", "📅", esc(t("next_visit")), `<div class="big-text">${esc(v.next_visit_hi)}</div>`,
        `${t("next_visit")}: ${v.next_visit_hi}`);
    }
    $("summary-cards").innerHTML = html;

    $("summary-cards").querySelectorAll(".speaker").forEach((b) =>
      b.addEventListener("click", () => speak(b.dataset.say)));
    $("summary-cards").querySelectorAll("[data-pick]").forEach((b) =>
      b.addEventListener("click", () => pickMedicine(+b.dataset.med, b.dataset.pick)));

    $("transcript-text").textContent = v.transcript || "";
    $("confirm-box").classList.toggle("hidden", mode !== "confirm" || editing);
    $("fix-box").classList.toggle("hidden", !editing && !$("fix-box").dataset.open);
    $("btn-edit-done").classList.toggle("hidden", !editing);
    $("saved-actions").classList.toggle("hidden", mode !== "saved");
  }

  function pickMedicine(i, choice) {
    const m = current.medicines[i];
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

  async function askYesNo() {
    if (mode !== "confirm" || !SR) return;
    $("yesno-listening").classList.remove("hidden");
    const ans = await listenYesNo();
    $("yesno-listening").classList.add("hidden");
    if (mode !== "confirm" || $("screen-summary").classList.contains("hidden")) return;
    if (ans === "yes") onYes(); else if (ans === "no") onNo();
  }

  async function onYes() {
    stopListening();
    if (current.medicines.some((m) => m.needs_check)) { await speak(t("say_pick_med")); return; }
    current.confirmed = true; mode = "saved";
    persistCurrent(); renderSummary();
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
      res = await record({ vad: false, levelEl: $("rec-level"), timerEl: $("rec-timer") });
    } catch { showError(t("mic_denied")); return goHome(); }
    if (!res.heardSpeech || res.ms < 1500) { await speak(t("say_empty")); return goHome(); }
    show("screen-processing"); speak(t("say_processing"));
    const fd = new FormData(); fd.append("audio", res.blob, "visit.webm");
    try {
      const v = await api("/api/visit", fd);
      if (v.audio_quality === "empty" || (!v.medicines.length && !v.avoid_hi.length && !v.next_visit_hi && !v.tests_hi.length)) {
        await speak(t("say_empty")); return goHome();
      }
      visits.push(v); saveVisits();
      openVisit(v, "confirm");
    } catch (e) { handleApiError(e); goHome(); }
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
        levelEl: $("rec-level"), timerEl: $("rec-timer") });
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
    $("ask-result").classList.add("hidden");
    $("clarify-box").classList.add("hidden");
    $("ask-status").textContent = "";
    show("screen-ask");
  }

  async function askByVoice() {
    if (askBusy) { if (record.stop) record.stop(); return; }
    if (!visits.length) { await speak(t("say_no_visits")); return; }
    if (!(await needKey())) return;
    stopSpeaking();
    askBusy = true;
    $("btn-ask-mic").classList.add("on"); $("ask-mic-icon").textContent = "⏹️";
    $("ask-status").textContent = t("ask_listening");
    let res;
    try { res = await record({ vad: true, maxMs: 40000, levelEl: $("ask-level") }); }
    catch { showError(t("mic_denied")); }
    $("btn-ask-mic").classList.remove("on"); $("ask-mic-icon").textContent = "🎙️";
    $("ask-level").style.width = "0";
    askBusy = false;
    if (!res) { $("ask-status").textContent = ""; return; }
    if (!res.heardSpeech) { $("ask-status").textContent = ""; await speak(t("say_empty")); return; }
    await sendQuestion({ audio: res.blob });
  }

  async function sendQuestion({ audio = null, text = null }) {
    if (!visits.length) { await speak(t("say_no_visits")); return; }
    if (!(await needKey())) return;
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
    } catch (e) { $("ask-status").textContent = ""; handleApiError(e); }
  }

  async function showAnswer(r, typed) {
    const box = $("ask-result");
    $("ask-question").textContent = "“" + (r.question_heard || typed || "") + "”";
    $("clarify-box").classList.add("hidden");
    box.classList.remove("not-found");
    let say;
    if (r.status === "answered" && r.answer) say = r.answer;
    else if (r.status === "unclear") { say = t("say_unclear"); $("clarify-box").classList.remove("hidden"); box.classList.add("not-found"); }
    else { say = t("say_not_found"); box.classList.add("not-found"); }
    $("ask-answer").textContent = say;
    box.classList.remove("hidden");
    lastAnswer = say;
    await speak(say);
  }

  function handleApiError(e) {
    if (e.code === "key_not_set") { keySet = false; renderKeyBanner(); speak(t("say_key")); showError(t("key_banner")); }
    else { showError(t("server_error") + (e.message ? " (" + e.message.slice(0, 120) + ")" : "")); speak(t("server_error")); }
  }

  // ---------- share ----------
  function shareText(v) {
    const lines = [`${t("share_head")} – ${prettyDate(v.date)}`, "", `💊 ${t("medicines")}:`];
    v.medicines.forEach((m) => {
      const tm = (m.timing || []).map((x) => TIMING[lang][x]).join(", ");
      lines.push(`• ${m.name}${m.dose ? " " + m.dose : ""} – ${[tm, FOOD[lang][m.food], durationText(m)].filter(Boolean).join(", ")}`);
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
  });
  $("btn-record").addEventListener("click", startDoctorRecording);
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
  $("btn-replay").addEventListener("click", () => speak(lastAnswer));
  $("btn-clarify-med").addEventListener("click", () => sendQuestion({ text: t("clarify_med_q") }));
  $("btn-clarify-visit").addEventListener("click", () => sendQuestion({ text: t("clarify_visit_q") }));
  $("ask-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = $("ask-input").value.trim(); if (!q) return;
    $("ask-input").value = ""; sendQuestion({ text: q });
  });
  document.querySelectorAll(".examples .chip").forEach((b) =>
    b.addEventListener("click", () => sendQuestion({ text: b.dataset.q })));

  seedSample();
  applyLang();
  renderHome();
  checkHealth();
})();
