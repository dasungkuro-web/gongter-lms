let context: AudioContext | null = null;
let speech: SpeechSynthesisUtterance | null = null;

// Phone speakers barely reproduce low tones, so every note stays above 300 Hz.
const melodies = {
  correct: [[660, 0], [880, 0.1]],
  wrong: [[392, 0], [311, 0.15]],
  finish: [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36]],
} as const;

/** Call from a tap: phones only allow sound that a tap has unlocked. */
export function unlockAudio() {
  try {
    // iPhones treat web audio as muted in silent mode unless the page asks for playback.
    const { audioSession } = navigator as Navigator & { audioSession?: { type: string } };
    if (audioSession) audioSession.type = 'playback';
    if (!context || context.state === 'closed') context = new AudioContext();
    return context.resume().catch(() => {});
  } catch { return Promise.resolve(); }
}

function scheduleEffect(audio: BaseAudioContext, name: keyof typeof melodies) {
  for (const [frequency, delay] of melodies[name]) {
    // A short lead keeps the first note from being cut off while the speaker wakes up.
    const start = audio.currentTime + 0.03 + delay;
    for (const [multiple, level] of [[1, 0.4], [2, 0.12]]) {
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      tone.type = 'triangle';
      tone.frequency.value = frequency * multiple;
      volume.gain.setValueAtTime(0.001, start);
      volume.gain.exponentialRampToValueAtTime(level, start + 0.01);
      volume.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      tone.connect(volume).connect(audio.destination);
      tone.start(start);
      tone.stop(start + 0.36);
    }
  }
}

/** Sound is decoration: a browser that blocks audio must never interrupt the quiz. */
export function playEffect(name: keyof typeof melodies) {
  void unlockAudio().then(() => {
    try {
      if (context?.state === 'running') scheduleEffect(context, name);
    } catch { /* no audio support */ }
  });
}

export const isEnglish = (text: string) => /[a-z]/i.test(text) && !/[^\x20-\x7e‘’“”–—]/.test(text) && !text.includes('___');

let speechTimer = 0;

export function stopSpeech() {
  speech = null;
  window.clearTimeout(speechTimer);
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

/**
 * Reads English aloud. `onBlocked` reports whether this browser stays silent,
 * which happens inside some chat apps and on phones without an English voice.
 */
export function speakEnglish(text: string, onBlocked: (blocked: boolean) => void, { queue = false, delay = 0 } = {}) {
  if (!('speechSynthesis' in window)) { onBlocked(true); return; }
  const synth = window.speechSynthesis;
  window.clearTimeout(speechTimer);
  // Cancelling an idle queue can swallow the next sentence on Android.
  if (!queue && (synth.speaking || synth.pending)) synth.cancel();
  const start = () => {
    // Kept outside the function: some browsers drop an utterance nothing refers to.
    const current = speech = new SpeechSynthesisUtterance(text);
    current.lang = 'en-US';
    current.rate = 0.9;
    const silent = window.setTimeout(() => { if (speech === current) onBlocked(true); }, 5000);
    current.onstart = () => { window.clearTimeout(silent); onBlocked(false); };
    // A muted tab ends at once without starting; that says nothing about the browser.
    current.onend = () => window.clearTimeout(silent);
    current.onerror = event => {
      window.clearTimeout(silent);
      if (event.error !== 'canceled' && event.error !== 'interrupted') onBlocked(true);
    };
    synth.resume();
    synth.speak(current);
  };
  // Without a delay this must stay inside the tap: iPhones only unlock speech there.
  if (delay) speechTimer = window.setTimeout(start, delay);
  else start();
}

/** What to read once a question is answered: the whole sentence when the answer fills its one blank. */
export function answerToRead(cueLines: string[], answer: string[]) {
  const words = answer.join(' ');
  const blank = cueLines.find(line => line.split(/_{2,}/).length === 2);
  return [blank?.replace(/_{2,}/, () => words) ?? '', words].find(isEnglish);
}
