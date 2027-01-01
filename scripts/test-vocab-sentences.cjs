const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const mod = { exports: {} }; cache.set(file, mod);
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const req = name => name.startsWith('@/') ? load(path.join(__dirname, '../src', name.slice(2) + '.ts'))
    : name.startsWith('.') ? load(path.join(path.dirname(file), name + '.ts')) : require(name);
  vm.runInThisContext(`(function(require,module,exports){${code}\n})`, { filename: file })(req, mod, mod.exports);
  return mod.exports;
}
const dir = path.join(__dirname, '../src/lib/vocab-sentences');
const logic = load(path.join(dir, 'logic.ts'));
const { audioFile } = load(path.join(__dirname, '../src/components/student/practice-audio.ts'));

const tips = (text, word) => logic.checkWriting(text, [word]).tips.join(' ');
assert.match(tips('Weather is cold today.', 'cold'), /It's/);
assert.equal(tips('The weather is cold today.', 'cold'), '');
assert.match(tips('I cold today.', 'cold'), /am/);
assert.equal(tips('I’m cold today.', 'cold'), '');
assert.match(tips("It's fog today.", 'foggy'), /foggy/);
assert.match(tips("it's hot today", 'hot'), /대문자.*마침표/);

const power = [3, 4, 5].flatMap(book => JSON.parse(fs.readFileSync(path.join(dir, 'powervoca/book' + book + '.json'), 'utf8')));
assert.equal(power.length, 75, 'Power Voca lessons');
let powerWords = 0;
const practical = new Set();
const silent = new Set();
for (const lesson of power) {
  assert.equal(lesson.words.length, 20, lesson.book + '-' + lesson.lesson);
  for (const word of lesson.words) {
    powerWords++;
    const sentences = word.meet.dialog.map(turn => turn.english.replace(/\.+$/, '.'));
    assert.match(word.word, /^[^~…]+$/, word.word + ': blanks belong in textbook, not in the spoken word');
    if (word.textbook) assert.notEqual(word.textbook, word.word);
    for (const step of [word.understand, word.natural, word.expression, ...word.build, word.recall]) {
      assert.notDeepEqual(step.task, step.again, word.word + ': retry must differ');
      for (const task of [step.task, step.again]) {
        const name = lesson.book + '-' + lesson.lesson + ' ' + word.word + ': ' + (task.ask || task.korean);
        if (task.kind === 'order') {
          assert.equal(new Set(task.chunks).size, task.chunks.length, name);
          assert.match(task.chunks[0], /^[A-Z]/, name);
          for (let i = 0; i < 8; i++) {
            const mixed = logic.shuffleChunks(task, 'seed' + i);
            assert.notDeepEqual(mixed, task.chunks, name);
            assert.ok(!mixed.join('|').startsWith(task.chunks.join('|')), name);
          }
          assert.ok(!task.chunks.includes(task.extra), name);
          assert.ok(task.chunks.length >= 3, name);
          assert.ok(sentences.includes(logic.orderSentence(task)), name + ': cards must rebuild the example sentence');
        } else if (task.kind === 'type') {
          assert.equal(task.gap.split('___').length, 2, name);
          assert.equal(task.hint.length, task.answers[0].length, name);
          for (const answer of task.answers) {
            assert.ok(logic.checkTyped(answer.toUpperCase() + ' ', task), name);
            assert.ok(logic.checkTyped(logic.fillGap(task.gap, answer), task), name);
          }
          assert.ok(!logic.checkTyped('banana', task), name);
        } else {
          assert.equal(task.options.filter(option => option.ok).length, 1, name);
          assert.equal(new Set(task.options.map(option => option.text)).size, task.options.length, name);
          assert.ok(task.options.every(option => option.note), name);
          if (task.gap) assert.equal(task.gap.split('___').length, 2, name);
        }
      }
    }
    assert.equal(word.practical?.length, 2, word.word + ': practical sentences');
    for (const { english, korean } of word.practical) {
      assert.match(english, /^["A-Z][\x20-\x7e]*[.!?]"?$/, english);
      assert.match(korean, /[가-힣].*[.!?]$/, korean);
      assert.ok(!practical.has(english) && !sentences.includes(english), 'repeated: ' + english);
      practical.add(english);
    }
    for (const { text } of logic.spokenTexts(word)) {
      const file = path.join(__dirname, '../public', audioFile(text, '/vocab-audio/powervoca'));
      if (!fs.existsSync(file) || fs.statSync(file).size < 1500) silent.add(text);
    }
    for (const model of word.write.flatMap(item => item.models)) assert.deepEqual(logic.checkWriting(model, word.forms).tips, [], model);
  }
}
assert.equal(powerWords, 1500);
assert.deepEqual([...silent], [], 'texts without a recording; run scripts/vocab-audio.mjs');
const wordAt = (book, lesson, number) => power.find(item => item.book === book && item.lesson === lesson).words[number - 1];
assert.equal(wordAt(3, 7, 9).word, 'bill');
assert.equal(wordAt(3, 7, 12).word, 'P.E.');
assert.ok(logic.checkTyped('pe', wordAt(3, 7, 12).recall.task));
assert.deepEqual(logic.checkWriting('I like P.E. very much.', wordAt(3, 7, 12).forms).tips, []);
assert.equal(wordAt(4, 10, 16).textbook, 'prefer ~ to ...');
assert.equal(logic.shownWord(wordAt(3, 4, 19)), 'be proud of ~');
console.log('power voca: ' + power.length + ' lessons, ' + powerWords + ' words OK');
