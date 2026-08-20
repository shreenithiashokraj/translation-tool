// ----- Config -----
const API_BASE = window.location.hostname === '' || window.location.protocol === 'file:'
  ? 'http://localhost:5000/api'
  : 'http://localhost:5000/api';

// ----- Element refs -----
const sourceLangEl = document.getElementById('sourceLang');
const targetLangEl = document.getElementById('targetLang');
const sourceTextEl = document.getElementById('sourceText');
const resultTextEl = document.getElementById('resultText');
const charCountEl = document.getElementById('charCount');
const translateBtn = document.getElementById('translateBtn');
const swapBtn = document.getElementById('swapBtn');
const clearBtn = document.getElementById('clearBtn');
const copyBtn = document.getElementById('copyBtn');
const speakBtn = document.getElementById('speakBtn');
const errorMsgEl = document.getElementById('errorMsg');
const providerTagEl = document.getElementById('providerTag');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');

let lastTranslatedText = '';
let lastTargetLang = 'en';

// ----- Init -----
init();

async function init() {
  await loadLanguages();
  await checkHealth();
  bindEvents();
}

async function loadLanguages() {
  const fallback = [
    { code: 'auto', name: 'Detect Language' },
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'Hindi' },
    { code: 'ta', name: 'Tamil' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' }
  ];

  let languages = fallback;
  try {
    const res = await fetch(`${API_BASE}/languages`);
    const data = await res.json();
    if (data.success && Array.isArray(data.languages)) {
      languages = data.languages;
    }
  } catch (err) {
    console.warn('Could not load language list from server, using fallback.', err.message);
  }

  populateSelect(sourceLangEl, languages, true);
  populateSelect(targetLangEl, languages.filter((l) => l.code !== 'auto'), false);

  sourceLangEl.value = 'auto';
  targetLangEl.value = languages.some((l) => l.code === 'hi') ? 'hi' : languages[1]?.code || 'en';
}

function populateSelect(selectEl, languages, includeAuto) {
  selectEl.innerHTML = '';
  languages.forEach((lang) => {
    if (!includeAuto && lang.code === 'auto') return;
    const opt = document.createElement('option');
    opt.value = lang.code;
    opt.textContent = lang.name;
    selectEl.appendChild(opt);
  });
}

async function checkHealth() {
  try {
    const res = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(4000) });
    const data = await res.json();
    if (data.success) {
      statusDot.classList.add('online');
      statusDot.classList.remove('offline');
      statusText.textContent = 'Server connected';
      return;
    }
    throw new Error('unhealthy');
  } catch (err) {
    statusDot.classList.add('offline');
    statusDot.classList.remove('online');
    statusText.textContent = 'Backend offline — start the server';
  }
}

function bindEvents() {
  sourceTextEl.addEventListener('input', () => {
    charCountEl.textContent = sourceTextEl.value.length;
  });

  translateBtn.addEventListener('click', handleTranslate);

  sourceTextEl.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      handleTranslate();
    }
  });

  swapBtn.addEventListener('click', () => {
    if (sourceLangEl.value === 'auto') return; // can't swap "auto" into target meaningfully
    const s = sourceLangEl.value;
    const t = targetLangEl.value;
    sourceLangEl.value = t;
    targetLangEl.value = s;

    if (lastTranslatedText) {
      sourceTextEl.value = lastTranslatedText;
      charCountEl.textContent = sourceTextEl.value.length;
      resultTextEl.textContent = '';
      resultTextEl.classList.add('result-placeholder');
      resultTextEl.textContent = 'Your translation will land here.';
    }
  });

  clearBtn.addEventListener('click', () => {
    sourceTextEl.value = '';
    charCountEl.textContent = '0';
    sourceTextEl.focus();
  });

  copyBtn.addEventListener('click', async () => {
    if (!lastTranslatedText) return;
    try {
      await navigator.clipboard.writeText(lastTranslatedText);
      flashButton(copyBtn, 'Copied!');
    } catch (err) {
      flashButton(copyBtn, 'Failed');
    }
  });

  speakBtn.addEventListener('click', () => {
    if (!lastTranslatedText) return;
    if (!('speechSynthesis' in window)) {
      flashButton(speakBtn, 'Unsupported');
      return;
    }
    const utterance = new SpeechSynthesisUtterance(lastTranslatedText);
    utterance.lang = lastTargetLang;
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  });
}

function flashButton(btn, label) {
  const original = btn.textContent;
  btn.textContent = label;
  setTimeout(() => { btn.textContent = original; }, 1400);
}

async function handleTranslate() {
  const text = sourceTextEl.value.trim();
  const source = sourceLangEl.value;
  const target = targetLangEl.value;

  errorMsgEl.textContent = '';

  if (!text) {
    errorMsgEl.textContent = 'Please enter some text to translate.';
    return;
  }
  if (source === target) {
    errorMsgEl.textContent = 'Source and target languages must be different.';
    return;
  }

  setLoading(true);

  try {
    const res = await fetch(`${API_BASE}/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, source, target })
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Translation failed.');
    }

    lastTranslatedText = data.translatedText;
    lastTargetLang = target;

    resultTextEl.classList.remove('result-placeholder');
    resultTextEl.textContent = data.translatedText;
    providerTagEl.textContent = data.provider === 'google' ? 'Google Translate' : 'MyMemory';
  } catch (err) {
    errorMsgEl.textContent = err.message || 'Something went wrong. Please try again.';
    statusDot.classList.remove('online');
    statusDot.classList.add('offline');
    statusText.textContent = 'Connection issue';
  } finally {
    setLoading(false);
  }
}

function setLoading(isLoading) {
  translateBtn.disabled = isLoading;
  translateBtn.classList.toggle('loading', isLoading);
  translateBtn.querySelector('span').textContent = isLoading ? 'Translating' : 'Translate';
}
