export const NAV_LINKS = [
  { label: "Pipeline", href: "#pipeline" },
  { label: "Languages", href: "#languages" },
  { label: "Models", href: "#models" },
  { label: "Results", href: "#results" },
  { label: "Roadmap", href: "#roadmap" },
];

export const HERO_LIVE_SUBTITLES = [
  {
    code: "HI → EN",
    source: "YouTube · Hindi",
    nativeText: "आज का मौसम बहुत सुहावना है।",
    englishText: "The weather is really pleasant today.",
    time: "04:12",
  },
  {
    code: "TA → EN",
    source: "News · Tamil",
    nativeText: "இந்த செய்தி இப்போது வந்தது.",
    englishText: "This news has just come in.",
    time: "04:16",
  },
  {
    code: "BN → EN",
    source: "Lecture · Bengali",
    nativeText: "আজ আমরা নতুন অধ্যায় শুরু করব।",
    englishText: "Today we will begin the new chapter.",
    time: "04:20",
  },
  {
    code: "TE → EN",
    source: "Call · Telugu",
    nativeText: "ఈ సమావేశం చాలా ముఖ్యమైనది.",
    englishText: "This meeting is very important.",
    time: "04:24",
  },
];

export const HERO_STATS = [
  { value: "10", label: "Indian languages" },
  { value: "~2 s", label: "lag on CPU" },
  { value: "0", label: "bytes to the cloud" },
];

export const LANGUAGE_SCRIPTS = [
  { native: "हिन्दी", label: "HINDI" },
  { native: "தமிழ்", label: "TAMIL" },
  { native: "తెలుగు", label: "TELUGU" },
  { native: "বাংলা", label: "BENGALI" },
  { native: "मराठी", label: "MARATHI" },
  { native: "ગુજરાતી", label: "GUJARATI" },
  { native: "ಕನ್ನಡ", label: "KANNADA" },
  { native: "മലയാളം", label: "MALAYALAM" },
  { native: "ਪੰਜਾਬੀ", label: "PUNJABI" },
  { native: "اردو", label: "URDU" },
];

export const PROBLEM_POINTS = [
  {
    num: "01",
    text: "Streaming platforms, video calls and online lectures rarely ship subtitles in regional Indian languages.",
  },
  {
    num: "02",
    text: "YouTube auto-captions and OBS plugins need per-app configuration — or an internet connection.",
  },
  {
    num: "03",
    text: "Deaf and hard-of-hearing users and language learners have very few real-time options.",
  },
];

export const RESEARCH_QUESTIONS = [
  {
    id: "Q1",
    question: "Can we capture system audio without virtual cables?",
    answer:
      "Yes — WASAPI loopback grabs the default output device directly.",
  },
  {
    id: "Q2",
    question: "Can transcription run fast enough on a CPU, no GPU?",
    answer:
      "Yes — faster-whisper with int8 delivers ~2 s lag on the small model.",
  },
  {
    id: "Q3",
    question: "Can small models handle Indian languages acceptably?",
    answer:
      "Yes — ~18% WER Hindi→English on small, ~12% on medium.",
  },
];

export const PIPELINE_STAGES = [
  {
    num: "01",
    thread: "MAIN THREAD",
    title: "SETUP WINDOW",
    desc: "Pick the source language and a quality profile. One click and the threads spin up.",
    pills: ["Language", "tiny / small / medium"],
    queueAfter: null,
    codeFile: null,
    code: null,
  },
  {
    num: "02",
    thread: "CAPTURE THREAD",
    title: "AUDIO CAPTURE",
    desc: "pyaudiowpatch opens a WASAPI loopback stream on the default output device, folds stereo to mono and resamples to Whisper's 16 kHz.",
    pills: ["WASAPI loopback", "NumPy", "→ 16 kHz mono"],
    queueAfter: "audio_queue",
    codeFile: "Resampling without SciPy · .PY",
    code: `indices = np.round(np.linspace(0, len(audio)-1,
          int(len(audio)*SAMPLE_RATE/rate))).astype(int)
audio = audio[indices]`,
  },
  {
    num: "03",
    thread: "ASR THREAD",
    title: "TRANSCRIPTION",
    desc: "4-second chunks with 0.5 s overlap. Silence and noise are dropped before Whisper translates to English, then a repeat guard kills hallucination loops.",
    pills: [
      "mean < 0.005 → skip",
      "FFT std/mean > 12 → skip",
      'task="translate"',
      "vad_filter=True",
    ],
    queueAfter: "subtitle_queue",
    codeFile: "Overlap buffer + hallucination guard · .PY",
    code: `buffer = buffer[chunk_samples - overlap_samples:]  # keep tail

if words and Counter(words).most_common(1)[0][1] > 4:
    continue  # skip repetitive loops`,
  },
  {
    num: "04",
    thread: "TKINTER UI",
    title: "OVERLAY WINDOW",
    desc: "Always-on-top, semi-transparent (alpha 0.92) and draggable anywhere on screen. The UI never freezes — it only consumes the queue.",
    pills: ["topmost", "alpha 0.92", "drag-to-move"],
    queueAfter: null,
    codeFile: null,
    code: null,
  },
];

export const WHISPER_MODELS = {
  tiny: {
    id: "tiny",
    label: "TINY",
    badge: "Fastest",
    size: "39 MB",
    latency: "~0.8 s",
    latencyPct: 24,
    accuracy: "~70%",
    accuracyPct: 70,
    werNote: 'WER Hindi→En ≈ 30% · compute_type="int8"',
  },
  small: {
    id: "small",
    label: "SMALL",
    badge: "Balanced",
    size: "244 MB",
    latency: "~2 s",
    latencyPct: 48,
    accuracy: "~82%",
    accuracyPct: 82,
    werNote: 'WER Hindi→En ≈ 18% · compute_type="int8"',
  },
  medium: {
    id: "medium",
    label: "MEDIUM",
    badge: "Most accurate",
    size: "769 MB",
    latency: "~4.5 s",
    latencyPct: 84,
    accuracy: "~88%",
    accuracyPct: 88,
    werNote: 'WER Hindi→En ≈ 12% · compute_type="int8"',
  },
};

export const BENCHMARK_METRICS = [
  { value: "~600 MB", label: "RAM with the small model" },
  { value: "15–40%", label: "CPU on a mid-range i5" },
  { value: "~2 s", label: "subtitle lag, Hindi on small" },
];

export const TEST_CASES = [
  {
    scenario: "HINDI YOUTUBE VIDEO",
    model: "Model: small",
    outcome: "English subtitles",
    status: "✓ ~2 s lag",
  },
  {
    scenario: "TAMIL NEWS",
    model: "Model: medium",
    outcome: "Accurate translation",
    status: "✓ ~4 s lag",
  },
  {
    scenario: "SILENT SYSTEM",
    model: "Any model",
    outcome: "No output",
    status: "✓ Silent — no hallucinations",
  },
  {
    scenario: "MUSIC ONLY",
    model: "Any model",
    outcome: "Few / no subtitles",
    status: "✓ Filtered by FFT",
  },
  {
    scenario: "RAPID LANGUAGE SWITCH",
    model: "Any model",
    outcome: "Handles gracefully",
    status: "✓ Buffer resets",
  },
];

export const WHY_FASTER_WHISPER = [
  {
    name: "Google Speech API",
    reason: "Needs internet, costs money",
    chosen: false,
  },
  {
    name: "Vosk",
    reason: "Lower accuracy for Indian languages",
    chosen: false,
  },
  {
    name: "OpenAI Whisper (original)",
    reason: "Too slow on CPU",
    chosen: false,
  },
  {
    name: "faster-whisper",
    reason: "4× faster, CTranslate2 backend — best speed/accuracy balance",
    chosen: true,
  },
];

export const CHALLENGES_SOLVED = [
  {
    problem: 'Whisper hallucinated "Thank you" repeatedly',
    fix: "COUNTER-BASED REPEAT FILTER",
  },
  {
    problem: "No loopback device found",
    fix: "FALLBACK SCAN OF ALL LOOPBACK DEVICES",
  },
  {
    problem: "GUI froze during transcription",
    fix: "ASR MOVED TO A BACKGROUND THREAD",
  },
  {
    problem: "Loud music produced gibberish subtitles",
    fix: "FFT SPECTRAL-FLATNESS FILTER",
  },
  {
    problem: "Long setup process for users",
    fix: ".BAT ONE-CLICK INSTALLER",
  },
];

export const LIMITATIONS_TODAY = [
  "Windows-only — depends on WASAPI.",
  'CPU-only path (compute_type="int8"), no GPU acceleration yet.',
  "Translates into English only (task='translate').",
  "4-second chunks mean ~2 s minimum latency — not built for live calls.",
];

export const FUTURE_SCOPE_ITEMS = [
  { id: "cuda", label: "GPU support via CUDA", defaultChecked: false },
  {
    id: "cross",
    label: "Cross-platform: Linux PulseAudio monitor, macOS BlackHole",
    defaultChecked: true,
  },
  { id: "srt", label: "Subtitle history & export to .srt", defaultChecked: false },
  {
    id: "custom",
    label: "Custom fonts, colours, position memory",
    defaultChecked: false,
  },
  { id: "hotkey", label: "Wake-word or hotkey toggle", defaultChecked: false },
  { id: "diarize", label: "Speaker diarization", defaultChecked: false },
];
