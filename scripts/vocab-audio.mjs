// Records the Power Voca English into public/vocab-audio/powervoca with an American voice.
//   node scripts/vocab-audio.mjs          lists texts that have no recording (exit 1 if any) and leftover files
//   node scripts/vocab-audio.mjs <dir>    records them; <dir> is a folder where `npm install kokoro-js` was run
// Every recording was then transcribed with whisper.cpp; short words that were misheard were recorded again with
// another American voice (mostly af_bella), so recording them from scratch needs that check too.
// Optional SHARD=0/6 splits the recording between processes (each uses one core), LIMIT=20 stops early. Needs ffmpeg.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import ts from 'typescript';

const nodeRequire = createRequire(import.meta.url);
function load(file) {
  const mod = { exports: {} };
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInThisContext(`(function(require,module,exports){${code}\n})`, { filename: file })(nodeRequire, mod, mod.exports);
  return mod.exports;
}
const { spokenTexts } = load('src/lib/vocab-sentences/logic.ts');
const { audioFile } = load('src/components/student/practice-audio.ts');
const ROOT = '/vocab-audio/powervoca';

// Words on their own that the voice would otherwise read with the other pronunciation, in American IPA.
const say = JSON.parse(fs.readFileSync('scripts/vocab-audio-ipa.json', 'utf8'));

// Korean names and foods, spelled so that the voice says them right ("Busan" came out as "byoo-san").
const respell = {
  Busan: 'Boosahn', Jeju: 'Jayjoo', Daegu: 'Daygoo', Gangneung: 'Gahngnoong', Chuseok: 'Choosuck', Joseon: 'Josun', Jisu: 'Jeesoo',
  Kimchi: 'Kimchee', kimchi: 'kimchee', tteokbokki: 'tuckbokey',
};

// Mina and the words use a woman's voice, Jun a man's.
const files = new Map();
for (const book of [3, 4, 5]) for (const lesson of JSON.parse(fs.readFileSync(`src/lib/vocab-sentences/powervoca/book${book}.json`, 'utf8')))
  for (const word of lesson.words) for (const { text, man } of spokenTexts(word)) {
    const file = path.join('public', audioFile(text, ROOT));
    const known = files.get(file);
    if (known && known.text !== text) throw new Error(`Same file name for "${text}" and "${known.text}"`);
    if (!known) files.set(file, { text, man });
  }
const missing = [...files].filter(([file]) => !fs.existsSync(file));
const toolDir = process.argv[2];
if (!toolDir) {
  const unused = fs.readdirSync(`public${ROOT}`).filter(name => !files.has(path.join('public', ROOT, name)));
  console.log(`${files.size} texts, ${missing.length} without a recording, ${unused.length} unused files`);
  for (const [, { text }] of missing.slice(0, 20)) console.log(' -', text);
  process.exit(missing.length ? 1 : 0);
}

const [shard, shards] = (process.env.SHARD || '0/1').split('/').map(Number);
const tool = createRequire(path.resolve(toolDir, 'package.json'));
const { KokoroTTS } = tool('kokoro-js');
const { AutoTokenizer, StyleTextToSpeech2Model, env } = tool('@huggingface/transformers');
env.cacheDir = path.resolve(toolDir, 'models');
const model = 'onnx-community/Kokoro-82M-v1.0-ONNX';
const voice = new KokoroTTS(
  await StyleTextToSpeech2Model.from_pretrained(model, { dtype: 'fp32', device: 'cpu', session_options: shards > 1 ? { intraOpNumThreads: 1 } : {} }),
  await AutoTokenizer.from_pretrained(model));
fs.mkdirSync(`public${ROOT}`, { recursive: true });
const silence = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05';
let done = 0;
for (const [file, { text, man }] of missing.filter((_, i) => i % shards === shard).slice(0, Number(process.env.LIMIT) || undefined)) {
  // A sentence ending makes a lone word sound finished.
  const line = (/[.!?]$/.test(text) ? text : `${text}.`).replace(/[A-Za-z]+/g, word => Object.hasOwn(respell, word) ? respell[word] : word);
  // Asked to speak slowly, the voice adds a stray sound in front ("a village"), so it speaks at its own pace
  // and ffmpeg stretches the result without changing the pitch: about 165 words a minute for both voices.
  const lone = line.split(' ').length < 3;
  const options = { voice: man ? 'am_michael' : 'af_heart', speed: lone ? 1 : 0.9 };
  const tempo = lone ? 0.85 : man ? 0.9 : 0.8;
  const audio = say[text]
    ? await voice.generate_from_ids(voice.tokenizer(`${say[text]}.`, { truncation: true }).input_ids, options)
    : await voice.generate(line, options);
  const convert = () => execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'wav', '-i', 'pipe:0', '-af',
    `atempo=${tempo},${silence},areverse,${silence},areverse,loudnorm=I=-16:TP=-1.5,aresample=24000`, '-ac', '1', '-b:a', '40k', '-f', 'mp3', `${file}.part`],
  { input: Buffer.from(audio.toWav()), timeout: 20_000, killSignal: 'SIGKILL' });
  // ffmpeg very occasionally hangs on its input; a second run gets through.
  try { convert(); } catch { convert(); }
  fs.renameSync(`${file}.part`, file);
  if (++done % 100 === 0) console.log(done);
}
console.log('recorded', done);
