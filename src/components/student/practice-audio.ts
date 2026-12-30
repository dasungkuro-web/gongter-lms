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

export function speakEnglish(text: string) {
  if (!('speechSynthesis' in window)) return;
  const synth = window.speechSynthesis;
  // Kept outside the function: some browsers drop an utterance nothing refers to.
  speech = new SpeechSynthesisUtterance(text);
  speech.lang = 'en-US';
  speech.rate = 0.9;
  // Cancelling an idle queue can swallow the next sentence on Android.
  if (synth.speaking || synth.pending) synth.cancel();
  synth.resume();
  synth.speak(speech);
}
