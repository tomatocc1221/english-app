// js/speech.js - Web Speech API + MediaRecorder wrapper
// Version: 1.1.2

// TTS - Text to Speech
// Android Chrome loads voices asynchronously — must wait for voiceschanged event.
let voicesReady = false;
let voicesPromise = null;

function initVoices() {
  if (voicesPromise) return voicesPromise;
  voicesPromise = new Promise(resolve => {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      voicesReady = true;
      resolve(voices);
      return;
    }
    window.speechSynthesis.onvoiceschanged = () => {
      voicesReady = true;
      resolve(window.speechSynthesis.getVoices());
    };
  });
  return voicesPromise;
}

// Preload voices as soon as module loads
initVoices();

function isMaleVoice(name) {
  return /male|man|boy|guy/i.test(name);
}
function isFemaleVoice(name) {
  return /female|woman|girl|lady/i.test(name);
}

function getVoiceForAccent(accent, gender) {
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;
  const lang = accent === 'uk' ? 'en-GB' : 'en-US';

  // Score each voice: higher is better
  const scored = voices
    .filter(v => v.lang.startsWith('en'))
    .map(v => {
      let score = 0;
      // Prefer exact language match
      if (v.lang.startsWith(lang)) score += 10;
      // Prefer Google voices (most natural on Android)
      if (v.name.includes('Google')) score += 8;
      // Prefer higher quality indicators
      if (/enhanced|premium|high|wavenet|neural/i.test(v.name)) score += 6;
      // Gender matching
      if (gender === 'male' && isMaleVoice(v.name)) score += 5;
      if (gender === 'female' && isFemaleVoice(v.name)) score += 5;
      // Penalize opposite gender
      if (gender === 'male' && isFemaleVoice(v.name)) score -= 5;
      if (gender === 'female' && isMaleVoice(v.name)) score -= 5;
      // Slight preference for localService voices (offline, faster)
      if (v.localService) score += 1;
      return { voice: v, score };
    })
    .sort((a, b) => b.score - a.score);

  if (scored.length > 0) return scored[0].voice;
  return null;
}

function getPreferences() {
  try {
    const state = JSON.parse(localStorage.getItem('english_app_state') || '{}');
    return {
      accent: state.accent || 'us',
      voiceGender: state.voiceGender || 'male',
    };
  } catch { return { accent: 'us', voiceGender: 'male' }; }
}

export async function speak(text, rate = 1) {
  const { accent, voiceGender } = getPreferences();
  await initVoices();
  return new Promise(resolve => {
    window.speechSynthesis.cancel();
    const doSpeak = () => {
      const u = new SpeechSynthesisUtterance(text);
      const voice = getVoiceForAccent(accent, voiceGender);
      if (voice) u.voice = voice;
      u.lang = accent === 'uk' ? 'en-GB' : 'en-US';
      u.rate = rate;
      u.volume = 1;
      // Pitch: male=deeper (0.85), female=normal (1.0)
      u.pitch = voiceGender === 'male' ? 0.85 : 1.0;
      let settled = false;
      const finish = () => { if (!settled) { settled = true; clearTimeout(fallback); resolve(); } };
      const fallback = setTimeout(finish, 15000);
      u.onend = finish;
      u.onerror = finish;
      window.speechSynthesis.speak(u);
    };
    setTimeout(doSpeak, 60);
  });
}

// STT - Speech to Text
export function isRecognitionSupported() {
  return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function startRecognition(lang = 'en-US') {
  return new Promise((resolve, reject) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return reject(new Error('Speech recognition not supported'));
    const rec = new SpeechRecognition();
    rec.lang = lang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => resolve(e.results[0][0].transcript);
    rec.onerror = (e) => reject(e.error);
    rec.start();
  });
}

// MediaRecorder for recording user voice
export function startRecording() {
  return navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
    const mr = new MediaRecorder(stream);
    const chunks = [];
    mr.ondataavailable = (e) => chunks.push(e.data);
    const stop = () => new Promise(resolve => {
      mr.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        resolve(new Blob(chunks, { type: 'audio/webm' }));
      };
      mr.stop();
    });
    mr.start();
    return { recorder: mr, stop };
  });
}

export function playAudio(blob) {
  return new Promise(resolve => {
    const url = URL.createObjectURL(blob);
    const a = new Audio(url);
    a.onended = () => { URL.revokeObjectURL(url); resolve(); };
    a.play();
  });
}
