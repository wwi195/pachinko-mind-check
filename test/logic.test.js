const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../logic.js');

// 全問を同じ色で答えた回答を作る
function answerAll(level) {
  const a = {};
  M.QUESTIONS.forEach((q) => {
    a[q.id] = q.options.find((o) => o.level === level).label;
  });
  return a;
}

test('質問は8問で、どれも🟢🟡🔴が1つずつ', () => {
  assert.equal(M.QUESTIONS.length, 8);
  M.QUESTIONS.forEach((q) => {
    assert.deepEqual(q.options.map((o) => o.level), ['green', 'yellow', 'red']);
  });
  const ids = M.QUESTIONS.map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('全部🟢なら「行ってOK」で、引っかかりなし', () => {
  const v = M.verdict(answerAll('green'));
  assert.equal(v.key, 'go');
  assert.equal(v.label, '行ってOK');
  assert.equal(v.flags.length, 0);
});

test('🟡が1つだけなら「行ってOK」（引っかかりには出す）', () => {
  const a = answerAll('green');
  a.mood = '疲れてる';
  const v = M.verdict(a);
  assert.equal(v.key, 'go');
  assert.deepEqual(v.flags.map((f) => f.id), ['mood']);
});

test('🟡が2つで「今日は様子見」', () => {
  const a = answerAll('green');
  a.time = '少しだけ';
  a.reason = '暇・なんとなく';
  const v = M.verdict(a);
  assert.equal(v.key, 'watch');
  assert.equal(v.flags.length, 2);
});

test('🔴が1つでもあれば「今日はやめとこ」（🟡が多くても）', () => {
  const a = answerAll('yellow');
  a.debt = '返済が苦しい';
  const v = M.verdict(a);
  assert.equal(v.key, 'stop');
  assert.equal(v.flags.find((f) => f.id === 'debt').level, 'red');
});

test('引っかかりには、質問と選んだ答えと色が入る', () => {
  const a = answerAll('green');
  a.secret = '隠す';
  const f = M.verdict(a).flags[0];
  assert.deepEqual(f, { id: 'secret', text: '行くこと、誰かに隠す？', answer: '隠す', level: 'red' });
});

test('levelOf：知らない答えは null', () => {
  assert.equal(M.levelOf(M.findQuestion('money'), '遊び用のお金'), 'green');
  assert.equal(M.levelOf(M.findQuestion('money'), 'なにそれ'), null);
});
