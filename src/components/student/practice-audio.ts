let context: AudioContext | null = null;

const melodies = {
  correct: [[660, 0], [880, 0.09]],
  wrong: [[230, 0], [180, 0.13]],
  finish: [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36]],
} as const;

/** Sound is decoration: a browser that blocks audio must never interrupt the quiz. */
export function playEffect(name: keyof typeof melodies) {
  try {
    context ??= new AudioContext();
    void context.resume();
    for (const [frequency, delay] of melodies[name]) {
      const start = context.currentTime + delay;
      const tone = context.createOscillator();
      const volume = context.createGain();
      tone.type = name === 'wrong' ? 'triangle' : 'sine';
      tone.frequency.value = frequency;
      volume.gain.setValueAtTime(0.16, start);
      volume.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      tone.connect(volume).connect(context.destination);
      tone.start(start);
      tone.stop(start + 0.23);
    }
  } catch { /* no audio support */ }
}

export const isEnglish = (text: string) => /[a-z]/i.test(text) && !/[^\x20-\x7e‘’“”–—]/.test(text) && !text.includes('___');

export function speakEnglish(text: string) {
  if (!('speechSynthesis' in window)) return;
  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = 'en-US';
  speech.rate = 0.9;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(speech);
}
