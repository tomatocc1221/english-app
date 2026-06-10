// js/speech.js - Web Speech API + MediaRecorder wrapper
// Version: 1.1.0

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

function getVoiceForAccent(accent) {
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;
  const lang = accent === 'uk' ? 'en-GB' : 'en-US';
  let voice = voices.find(v => v.lang.startsWith(lang) && v.name.includes('Google'));
  if (!voice) voice = voices.find(v => v.lang.startsWith(lang));
  if (!voice) voice = voices.find(v => v.lang.startsWith('en'));
  if (!voice && voices.length > 0) voice = voices[0];
  return voice;
}

function getAccent() {
  try {
    const state = JSON.parse(localStorage.getItem('english_app_state') || '{}');
    return state.accent || 'us';
  } catch { return 'us'; }
}

export async function speak(text, rate = 1) {
  const accent = getAccent();
  await initVoices();
  return new Promise(resolve => {
    window.speechSynthesis.cancel();
    // Small delay lets Android Chrome reset the synthesizer after cancel
    const doSpeak = () => {
      const u = new SpeechSynthesisUtterance(text);
      const voice = getVoiceForAccent(accent);
      if (voice) u.voice = voice;
      u.lang = accent === 'uk' ? 'en-GB' : 'en-US';
      u.rate = rate;
      u.volume = 1;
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
